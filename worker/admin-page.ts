export const adminPage = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Admin</title>
<style>
  :root { color-scheme: light dark; --line: #8883; --dim: #888; }
  * { box-sizing: border-box; }
  body { margin: 0; font: 14px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
  main { max-width: 1100px; margin: 0 auto; padding: 28px 20px 60px; }
  h1 { font-size: 22px; margin: 0 0 20px; }
  h2 { font-size: 16px; margin: 32px 0 10px; display: flex; gap: 10px; align-items: baseline; }
  h2 span { color: var(--dim); font-weight: 400; }
  table { width: 100%; border-collapse: collapse; }
  th { text-align: left; font-weight: 600; color: var(--dim); }
  th, td { padding: 6px 10px 6px 0; border-bottom: 1px solid var(--line); vertical-align: top; }
  td.num, th.num { text-align: right; font-variant-numeric: tabular-nums; }
  td.when { white-space: nowrap; color: var(--dim); font-variant-numeric: tabular-nums; width: 1%; }
  td.text { width: 60%; word-break: break-word; }
  tr.quiet td { color: var(--dim); }
  .bar { display: flex; gap: 8px; margin-bottom: 10px; flex-wrap: wrap; }
  input, select, button { font: inherit; padding: 5px 9px; border: 1px solid var(--line); border-radius: 6px; background: transparent; color: inherit; }
  input { flex: 1; min-width: 180px; }
  button { cursor: pointer; }
  button:hover { background: #8882; }
  .empty { color: var(--dim); padding: 10px 0; }
</style>
</head>
<body>
<main>
  <h1>Admin</h1>
  <h2>Players <span id="count"></span></h2>
  <table>
    <thead><tr><th>Name</th><th>Room</th><th>Doing</th><th>Where</th><th class="num">Online</th><th class="num">Idle</th><th></th></tr></thead>
    <tbody id="players"></tbody>
  </table>
  <h2>History</h2>
  <div class="bar">
    <input id="search" type="search" placeholder="Search names and messages">
    <select id="kind">
      <option value="chat">Chat</option>
      <option value="">Everything</option>
      <option value="join leave kick">Joins and leaves</option>
      <option value="command">Admin commands</option>
    </select>
    <select id="order">
      <option value="new">Newest first</option>
      <option value="old">Oldest first</option>
    </select>
  </div>
  <table id="history">
    <thead><tr><th>Time</th><th>Room</th><th>Name</th><th>Message</th></tr></thead>
    <tbody id="events"></tbody>
  </table>
  <p id="older"><button id="more" hidden>Load older</button></p>
</main>
<script>
const $ = (id) => document.getElementById(id);
let events = [], players = [], now = Date.now(), done = false;
const span = (ms) => {
  const m = Math.floor(ms / 60000);
  return m < 1 ? "now" : m < 60 ? m + " min" : Math.floor(m / 60) + " h " + (m % 60) + " min";
};
const room = (key) => key.startsWith("public-") ? "Public " + key.slice(7) : "Private " + key.slice(0, 6);
const when = (at) => {
  const d = new Date(at), today = new Date().toDateString() === d.toDateString();
  return (today ? "" : d.toLocaleDateString([], { month: "short", day: "numeric" }) + " ") +
    d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
};
const said = { join: "Joined", leave: "Left", kick: "Kicked" };
function row(cells, cls) {
  const tr = document.createElement("tr");
  if (cls) tr.className = cls;
  for (const [text, c] of cells) {
    const td = document.createElement("td");
    if (c) td.className = c;
    if (cells.length === 1) td.colSpan = 7;
    if (text instanceof Node) td.append(text); else td.textContent = text;
    tr.append(td);
  }
  return tr;
}
function drawPlayers() {
  $("count").textContent = players.length;
  const body = $("players");
  body.replaceChildren();
  if (!players.length) body.append(row([["Nobody is online", "empty"]]));
  for (const p of players.sort((a, b) => a.room.localeCompare(b.room) || a.id - b.id)) {
    const kick = document.createElement("button");
    kick.textContent = "Kick";
    kick.onclick = async () => {
      if (!confirm("Kick " + p.name + "?")) return;
      await fetch("/admin/kick", { method: "POST", body: JSON.stringify({ room: p.room, id: p.id }) });
      load();
    };
    const where = p.zone == null ? "" : p.zone === "world" ? p.x + ", " + p.z : p.zone;
    body.append(row([
      [p.name + (p.admin ? " (you)" : "")],
      [room(p.room)],
      [p.doing ?? "loading"],
      [where],
      [span(now - p.joined), "num"],
      [span(p.idle), "num"],
      [p.admin ? "" : kick],
    ], p.idle > 300000 ? "quiet" : ""));
  }
}
function drawEvents() {
  const q = $("search").value.trim().toLowerCase();
  const kinds = $("kind").value.split(" ").filter(Boolean);
  const body = $("events");
  body.replaceChildren();
  const shown = events.filter((e) =>
    (!kinds.length || kinds.includes(e.kind)) &&
    (!q || (e.name + " " + e.text).toLowerCase().includes(q)));
  const old = $("order").value === "old";
  if (old) shown.reverse();
  $("history")[old ? "before" : "after"]($("older"));
  if (!shown.length) body.append(row([["Nothing here yet", "empty"]]));
  for (const e of shown)
    body.append(row([
      [when(e.at), "when"],
      [room(e.room)],
      [e.name],
      [said[e.kind] ?? e.text, "text"],
    ], e.kind === "chat" || e.kind === "command" ? "" : "quiet"));
  $("more").hidden = done;
}
async function load() {
  const r = await fetch("/admin/data");
  if (!r.ok) return;
  const data = await r.json();
  now = data.now;
  players = data.players;
  if (!events.length) done = data.events.length < 500;
  const seen = new Set(events.map((e) => e.at + e.room + e.player + e.kind));
  events = [...data.events.filter((e) => !seen.has(e.at + e.room + e.player + e.kind)), ...events];
  drawPlayers();
  drawEvents();
}
$("more").onclick = async () => {
  const r = await fetch("/admin/data?before=" + events[events.length - 1].at);
  const data = await r.json();
  events.push(...data.events);
  done = data.events.length < 500;
  drawEvents();
};
$("search").oninput = drawEvents;
$("kind").onchange = drawEvents;
$("order").value = localStorage.adminOrder ?? "new";
$("order").onchange = () => {
  localStorage.adminOrder = $("order").value;
  drawEvents();
};
load();
setInterval(load, 5000);
</script>
</body>
</html>`;
