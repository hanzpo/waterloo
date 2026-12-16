import type { SqlStorage } from "@cloudflare/workers-types";
import type { AccountProfile, AccountRequest } from "../src/account.ts";
import type { Env, State } from "./env.ts";
import { DurableObject } from "cloudflare:workers";
import { updateAccount } from "../src/account.ts";
import { cents } from "../src/economy.ts";

const requestId = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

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
    const { profile, entry, error } = updateAccount(saved, input, now);
    if (!profile) return { error, profile: saved };
    if (profile === saved) return saved;
    profile.at = now;
    const balance = cents(profile.money);
    this.ctx.storage.transactionSync(() => {
      this.ctx.storage.kv.put("profile", profile);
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
          input.id,
          now,
          entry.kind,
          entry.item,
          entry.cents,
          balance,
        );
    });
    return profile;
  }
}
