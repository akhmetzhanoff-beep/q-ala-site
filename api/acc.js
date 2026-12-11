// Академия Bilim — доступ по номеру телефона, заявки на оплату Kaspi, лимит 2 устройства.
const { put, list, del } = require("@vercel/blob");

const ADMIN = process.env.BILIM_ADMIN_KEY || "";
const DBK = process.env.BILIM_DB_KEY || "dev";
const NTFY = process.env.BILIM_NTFY || "";
const ADMIN_URL = process.env.BILIM_ADMIN_URL || "";
const PREFIX = "bilim/" + DBK + "/v/";
const MAXDEV = 2;
const PLANS = { m1: { days: 31, sum: 4990, ru: "1 месяц" }, q3: { days: 93, sum: 9990, ru: "3 месяца" }, y1: { days: 365, sum: 16990, ru: "1 год" } };

// Каждая запись — новый файл с уникальным именем: так CDN никогда не отдаёт устаревшие данные.
async function versions() {
  let out = [], cursor;
  do { const r = await list({ prefix: PREFIX, cursor, limit: 1000 }); out = out.concat(r.blobs); cursor = r.hasMore ? r.cursor : null; } while (cursor);
  return out.sort((a, b) => a.pathname < b.pathname ? 1 : -1);
}
async function load() {
  const v = await versions();
  if (!v.length) return { users: {} };
  const res = await fetch(v[0].url, { cache: "no-store" });
  if (!res.ok) throw new Error("db read " + res.status);
  return await res.json();
}
async function save(db) {
  const name = PREFIX + String(Date.now()).padStart(15, "0") + "-" + Math.random().toString(36).slice(2, 8) + ".json";
  await put(name, JSON.stringify(db), { access: "public", addRandomSuffix: false, contentType: "application/json", cacheControlMaxAge: 31536000 });
  try { const v = await versions(); const old = v.slice(20).map(b => b.url); if (old.length) await del(old); } catch (e) {}
}
function phoneOf(x) {
  let d = String(x || "").replace(/\D/g, "");
  if (d.length === 11 && (d[0] === "8" || d[0] === "7")) d = "7" + d.slice(1);
  if (d.length === 10) d = "7" + d;
  return d.length === 11 && d[0] === "7" ? d : "";
}
function clean(s, n) { return String(s || "").replace(/[<>]/g, "").trim().slice(0, n || 80); }
function body(req) {
  if (req.body && typeof req.body === "object") return req.body;
  try { return JSON.parse(req.body || "{}"); } catch (e) { return {}; }
}
function state(u, dev) {
  if (!u) return { paid: false, known: false };
  const now = Date.now();
  const out = { known: true, status: u.status, plan: u.plan, until: u.until || "" };
  if (u.status === "blocked") return Object.assign(out, { paid: false, blocked: true });
  if (u.status === "pending") return Object.assign(out, { paid: false, pending: true });
  if (u.status === "active" && u.until && Date.parse(u.until) > now) {
    u.devices = u.devices || [];
    if (dev && u.devices.indexOf(dev) < 0) {
      if (u.devices.length >= MAXDEV) return Object.assign(out, { paid: false, limit: true });
      u.devices.push(dev);
      out._changed = true;
    }
    return Object.assign(out, { paid: true });
  }
  return Object.assign(out, { paid: false, expired: u.status === "active" });
}

module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "OPTIONS") return res.status(204).end();
  const q = Object.assign({}, req.query || {}, req.method === "POST" ? body(req) : {});
  const act = String(q.act || "");
  try {
    if (act === "check") {
      const p = phoneOf(q.phone), dev = clean(q.dev, 40).replace(/[^a-z0-9]/gi, "");
      if (!p) return res.status(400).json({ error: "phone" });
      const db = await load();
      const st = state(db.users[p], dev);
      if (st._changed) { delete st._changed; await save(db); }
      return res.json(st);
    }
    if (act === "order") {
      const p = phoneOf(q.phone);
      if (!p) return res.status(400).json({ error: "phone" });
      const plan = PLANS[q.plan] ? q.plan : "m1";
      const db = await load();
      const u = db.users[p] || { created: new Date().toISOString(), devices: [] };
      if (u.status === "active" && u.until && Date.parse(u.until) > Date.now()) {
        u.renew = { plan, at: new Date().toISOString() };
      } else {
        u.status = "pending";
        u.plan = plan;
      }
      u.child = clean(q.child, 60); u.payer = clean(q.payer, 60); u.grade = clean(q.grade, 4); u.lang = q.lang === "kk" ? "kk" : "ru";
      u.ordered = new Date().toISOString();
      db.users[p] = u;
      await save(db);
      if (NTFY) {
        const msg = "Bilim: оплата " + PLANS[plan].sum.toLocaleString("ru-RU") + " ₸ (" + PLANS[plan].ru + ")\nТел: +" + p + "\nПлательщик: " + (u.payer || "—") + "\nУченик: " + (u.child || "—") + ", " + (u.grade || "?") + " класс\nПроверьте Kaspi и включите доступ.";
        try { await fetch("https://ntfy.sh/", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ topic: NTFY, title: "Академия Bilim: новая оплата", message: msg, tags: ["moneybag"], click: ADMIN_URL || undefined, priority: 4 }) }); } catch (e) {}
      }
      return res.json({ ok: true, pending: u.status === "pending" });
    }
    // ----- админка -----
    if (!ADMIN || q.key !== ADMIN) return res.status(403).json({ error: "forbidden" });
    const db = await load();
    if (act === "list") return res.json({ users: db.users, plans: PLANS });
    const p = phoneOf(q.phone);
    const u = db.users[p];
    if (!u) return res.status(404).json({ error: "not_found" });
    if (act === "activate") {
      const plan = PLANS[q.plan] ? q.plan : (u.renew && u.renew.plan) || u.plan || "m1";
      const base = u.status === "active" && u.until && Date.parse(u.until) > Date.now() ? Date.parse(u.until) : Date.now();
      u.until = new Date(base + PLANS[plan].days * 864e5).toISOString();
      u.status = "active"; u.plan = plan; u.activated = new Date().toISOString(); delete u.renew;
    } else if (act === "block") { u.status = "blocked"; }
    else if (act === "reset") { u.devices = []; }
    else if (act === "delete") { delete db.users[p]; }
    else return res.status(400).json({ error: "act" });
    await save(db);
    return res.json({ ok: true, user: db.users[p] || null });
  } catch (e) {
    return res.status(500).json({ error: "server", detail: String(e && e.message || e).slice(0, 200) });
  }
};
