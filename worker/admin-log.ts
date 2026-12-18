import type { SqlStorage } from "@cloudflare/workers-types";
import type { Env, State } from "./env.ts";
import { DurableObject } from "cloudflare:workers";

const day = 86400000;

// Who joined, left and talked in every room, for the admin page.
export class Admin extends DurableObject {
  declare sql: SqlStorage;
  constructor(ctx: State, env: Env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    this.sql.exec(`CREATE TABLE IF NOT EXISTS events (
      at INTEGER, room TEXT, kind TEXT, player INTEGER, name TEXT, text TEXT)`);
    this.sql.exec("CREATE INDEX IF NOT EXISTS events_at ON events (at)");
    this.sql.exec(
      "CREATE TABLE IF NOT EXISTS rooms (key TEXT PRIMARY KEY, seen INTEGER)",
    );
  }
  record({
    at,
    room,
    kind,
    player,
    name,
    text = "",
  }: {
    at: number;
    room: string;
    kind: string;
    player: number;
    name: string;
    text?: string | undefined;
  }) {
    this.sql.exec(
      "INSERT INTO events VALUES (?, ?, ?, ?, ?, ?)",
      at,
      room,
      kind,
      player,
      name,
      text,
    );
    this.sql.exec(
      "INSERT INTO rooms VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET seen = excluded.seen",
      room,
      at,
    );
    if (Math.random() < 0.01)
      this.sql.exec("DELETE FROM events WHERE at < ?", at - 90 * day);
  }
  history(before: number) {
    return this.sql
      .exec(
        "SELECT * FROM events WHERE at < ? ORDER BY at DESC LIMIT 500",
        Number.isFinite(before) ? before : Number.MAX_SAFE_INTEGER,
      )
      .toArray();
  }
  rooms(since: number) {
    return this.sql
      .exec<{ key: string }>("SELECT key FROM rooms WHERE seen >= ?", since)
      .toArray()
      .map((row) => row.key);
  }
}
