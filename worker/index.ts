import type { AccountRequest } from "../src/account.ts";
import type { Context, Env, ServerRequest } from "./env.ts";
import { publicKey, roomKey } from "../src/session.ts";
import { adminPage } from "./admin-page.ts";
import { findUser, getUser, handleAuth } from "./hanzpo-auth.ts";
export { Admin } from "./admin-log.ts";
export { Profile } from "./profile.ts";
export { CampusRoom } from "./room.ts";

const validRoom = (key: unknown): key is string =>
  typeof key === "string" && (roomKey.test(key) || publicKey.test(key));
const json = (data: object | null, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json",
      "cache-control": "no-store",
    },
  });

// Pays another player in the room. The request names them by slot and name.
async function sendMoney(input: AccountRequest, sender: string, ctx: Context) {
  const { room, to, payee, amount, id } = input;
  if (!validRoom(room) || typeof to !== "number" || typeof payee !== "string")
    return new Response(null, { status: 400 });
  const purse = ctx.exports.Profile.getByName(sender);
  if (typeof id === "string" && (await purse.paid(id)))
    return json(await purse.load());
  const campus = ctx.exports.CampusRoom.getByName(room);
  const account = await campus.accountOf(to, payee);
  if (account === undefined)
    return json({ error: "That player is not in the game" }, 409);
  if (account === null)
    return json(
      { error: payee + " plays as a guest and cannot get money" },
      409,
    );
  if (account === sender)
    return json({ error: "You cannot send money to yourself" }, 409);
  const { profile, sent, error } = await purse.send(input, account);
  if (error) return json({ error, profile }, 409);
  if (sent) await campus.paid(account, profile!.name, amount!).catch(() => {});
  return json(profile);
}

async function payments(request: ServerRequest, env: Env, ctx: Context) {
  if (request.method !== "GET") return new Response(null, { status: 405 });
  const user = await getUser(request, env.DEV_EMAIL);
  if (!user) return json({ error: "Sign in first" }, 401);
  return json(await ctx.exports.Profile.getByName(user.sub).payments());
}

async function account(request: ServerRequest, env: Env, ctx: Context) {
  let user: Awaited<ReturnType<typeof findUser>>;
  try {
    user = await findUser(request, env.DEV_EMAIL);
  } catch {
    return json({ error: "Could not check your sign-in" }, 503);
  }
  if (request.method === "GET") {
    if (!user) return json({ signedIn: false });
    const purse = ctx.exports.Profile.getByName(user.sub),
      cheat = !!env.CHEAT && isLocal(request);
    const profile = cheat ? await purse.cheat() : await purse.load();
    return json({
      signedIn: true,
      email: user.email,
      admin: cheat || isAdmin(user),
      profile,
    });
  }
  if (request.method !== "POST") return new Response(null, { status: 405 });
  if (!user) return json({ error: "Sign in first" }, 401);
  if (request.headers.get("Origin") !== new URL(request.url).origin)
    return new Response(null, { status: 403 });
  const text = await request.text();
  if (text.length > 4096) return new Response(null, { status: 413 });
  let input: AccountRequest;
  try {
    input = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (input?.action === "send") return sendMoney(input, user.sub, ctx);
  const result = await ctx.exports.Profile.getByName(user.sub).save(input);
  return json(result, result && "error" in result ? 409 : 200);
}

async function telemetry(request: ServerRequest) {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const text = await request.text();
  if (text.length > 16384) return new Response(null, { status: 413 });
  let event: Record<string, unknown>;
  try {
    event = JSON.parse(text);
  } catch {
    return new Response(null, { status: 400 });
  }
  if (!event || typeof event !== "object" || Array.isArray(event))
    return new Response(null, { status: 400 });
  console.log(
    JSON.stringify({
      telemetry: event.type,
      ...event,
      browser: request.headers.get("User-Agent")?.slice(0, 200),
      colo: request.cf?.colo,
    }),
  );
  return new Response(null, { status: 204 });
}

const isLocal = (request: Request) =>
  ["localhost", "127.0.0.1"].includes(new URL(request.url).hostname);
const isAdmin = (user: { email: string } | null) =>
  user?.email?.toLowerCase() === "hanznathanpo@gmail.com";

async function admin(request: ServerRequest, env: Env, ctx: Context) {
  const url = new URL(request.url);
  const user = await getUser(request, env.DEV_EMAIL);
  if (!user && url.pathname === "/admin")
    return Response.redirect(
      "https://auth.hanzpo.com/login?" +
        new URLSearchParams({ return: url.origin + "/admin" }),
      302,
    );
  if (!isAdmin(user)) return new Response("Not found", { status: 404 });
  const log = ctx.exports.Admin.getByName("admin");
  if (url.pathname === "/admin")
    return new Response(adminPage, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "no-store",
      },
    });
  if (url.pathname === "/admin/data") {
    const before = Number(url.searchParams.get("before")) || Infinity;
    const [events, rooms] = await Promise.all([
      log.history(before),
      log.rooms(Date.now() - 86400000),
    ]);
    const players = (
      await Promise.all(
        rooms.map((key) =>
          ctx.exports.CampusRoom.getByName(key)
            .players()
            .catch(() => []),
        ),
      )
    ).flat();
    return json({ now: Date.now(), players, events });
  }
  if (url.pathname === "/admin/kick" && request.method === "POST") {
    if (request.headers.get("Origin") !== url.origin)
      return new Response(null, { status: 403 });
    const body: { room?: unknown; id?: unknown } | null = await request
      .json()
      .catch(() => null);
    const room = body?.room,
      id = body?.id;
    if (!validRoom(room) || typeof id !== "number" || !Number.isInteger(id))
      return new Response(null, { status: 400 });
    return json({
      kicked: await ctx.exports.CampusRoom.getByName(room).kick(id),
    });
  }
  return new Response("Not found", { status: 404 });
}

export default {
  async fetch(request: ServerRequest, env: Env, ctx: Context) {
    const url = new URL(request.url);
    const auth = await handleAuth(request);
    if (auth) return auth;
    if (url.pathname === "/account") return account(request, env, ctx);
    if (url.pathname === "/account/payments")
      return payments(request, env, ctx);
    if (url.pathname === "/telemetry") return telemetry(request);
    if (url.pathname === "/admin" || url.pathname.startsWith("/admin/"))
      return admin(request, env, ctx);
    if (url.pathname !== "/session")
      return new Response("Not found", { status: 404 });
    if (request.headers.get("Upgrade")?.toLowerCase() !== "websocket")
      return new Response(null, { status: 426 });
    if (request.headers.get("Origin") !== url.origin)
      return new Response(null, { status: 403 });
    const key = url.searchParams.get("room");
    if (!validRoom(key)) return new Response(null, { status: 400 });
    const headers = new Headers(request.headers);
    headers.delete("x-admin");
    headers.delete("x-account");
    const user = await getUser(request, env.DEV_EMAIL);
    if (user) headers.set("x-account", user.sub);
    if (isAdmin(user)) headers.set("x-admin", "1");
    return ctx.exports.CampusRoom.getByName(key).fetch(
      new Request(request, { headers }),
    );
  },
};
