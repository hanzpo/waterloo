import type { SqlStorage } from "@cloudflare/workers-types";
import type {
  AccountProfile,
  AccountRequest,
  Payment,
} from "../src/account.ts";
import type { Env, State } from "./env.ts";
import { DurableObject } from "cloudflare:workers";
import { everything, receiveMoney, updateAccount } from "../src/account.ts";
import { findLot } from "./lots.ts";
import { cents } from "../src/economy.ts";

const requestId = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

type Entry = { kind: string; item: string | null; cents: number };
// Money that left this account and may not have arrived yet.
type Owed = { id: string; to: string; from: string; amount: number };

const retryTime = 15000;

// One per account, and the only writer of its balance.
export class Profile extends DurableObject {
  declare sql: SqlStorage;
  constructor(ctx: State, env: Env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS payments (
      id TEXT PRIMARY KEY, at INTEGER NOT NULL, kind TEXT NOT NULL,
      item TEXT, cents INTEGER NOT NULL, balance INTEGER NOT NULL)`);
  }
  load() {
    return this.ctx.storage.kv.get<AccountProfile>("profile") ?? null;
  }
  cheat() {
    const saved = this.load();
    if (!saved) return null;
    const profile = everything(saved);
    this.commit(
      crypto.randomUUID(),
      profile,
      {
        kind: "cheat",
        item: null,
        cents: cents(profile.money) - cents(saved.money),
      },
      Date.now(),
    );
    return profile;
  }
  paid(id: string) {
    const rows = this.sql.exec("SELECT 1 FROM payments WHERE id = ?", id);
    return rows.toArray().length > 0;
  }
  save(input: AccountRequest) {
    const saved = this.load();
    if (input?.action) {
      if (!input.id || !requestId.test(input.id))
        return { error: "Unknown transaction", profile: saved };
      if (this.paid(input.id)) return saved;
    }
    const now = Date.now();
    const { profile, entry, error } = updateAccount(saved, input, now, findLot);
    if (!profile) return { error, profile: saved };
    if (profile === saved) return saved;
    this.commit(input.id, profile, entry, now);
    return profile;
  }
  // The balance, its record and what is owed change together.
  commit(
    id: string | undefined,
    profile: AccountProfile,
    entry: Entry | undefined,
    now: number,
    owed?: Owed,
  ) {
    profile.at = now;
    const balance = cents(profile.money);
    this.ctx.storage.transactionSync(() => {
      this.ctx.storage.kv.put("profile", profile);
      if (owed) this.ctx.storage.kv.put("owed:" + owed.id, owed);
      const opening = balance - (entry?.cents ?? 0);
      this.sql.exec(
        `INSERT INTO payments SELECT 'opening', ?, 'opening', NULL, ?, ?
          WHERE NOT EXISTS (SELECT 1 FROM payments)`,
        now,
        opening,
        opening,
      );
      if (entry)
        this.sql.exec(
          "INSERT INTO payments VALUES (?, ?, ?, ?, ?, ?)",
          id,
          now,
          entry.kind,
          entry.item,
          entry.cents,
          balance,
        );
    });
  }
  payments() {
    return this.sql
      .exec<Payment & Record<string, string | number | null>>(
        `SELECT at, kind, item, cents, balance FROM payments
          WHERE cents != 0 ORDER BY at DESC, rowid DESC LIMIT 50`,
      )
      .toArray();
  }

  // Takes the money here first, then delivers it. A delivery that fails is
  // tried again until the other account has it.
  async send(input: AccountRequest, to: string) {
    const saved = this.load(),
      { id } = input;
    if (!id || !requestId.test(id))
      return { error: "Unknown transaction", profile: saved };
    if (this.paid(id)) return { profile: saved };
    const now = Date.now();
    const { profile, entry, error } = updateAccount(
      saved,
      { ...input, action: "send" },
      now,
    );
    if (!profile) return { error, profile: saved };
    const owed = { id, to, from: profile.name, amount: input.amount! };
    this.commit(id, profile, entry, now, owed);
    await this.ctx.storage.setAlarm(now + retryTime);
    await this.deliver();
    return { profile, sent: true };
  }
  async deliver() {
    const { kv } = this.ctx.storage;
    for (const [key, { id, to, from, amount }] of [
      ...kv.list<Owed>({ prefix: "owed:" }),
    ])
      try {
        await this.ctx.exports.Profile.getByName(to).receive(id, from, amount);
        kv.delete(key);
      } catch {
        await this.ctx.storage.setAlarm(Date.now() + retryTime);
      }
  }
  alarm() {
    return this.deliver();
  }
  receive(id: string, from: string, amount: number) {
    if (this.paid(id)) return;
    const now = Date.now();
    const { profile, entry } = receiveMoney(this.load(), from, amount, now);
    this.commit(id, profile, entry, now);
  }
}
