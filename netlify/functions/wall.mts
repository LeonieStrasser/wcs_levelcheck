// Wall of Westie: Sticker speichern, lesen, ersetzen, entfernen (Netlify Blobs)
import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";

const WALL = "wall-of-westie";      // Sticker; alle Daten stecken im Schlüssel, damit list() reicht
const TOK = "wall-of-westie-tokens"; // Geheimnis pro Sticker (nur als SHA-256)
const RL = "wall-of-westie-rl";      // einfache Bremse gegen Massen-Posts
const MAX_LIST = 600;
const POSTS_PER_HOUR = 6;

// Grober Wortfilter (Deutsch/Englisch). Vergleich auf vereinfachter Schreibweise.
const BAD = ["arsch","fick","fotze","hure","nutte","wichs","schlampe","spast","spasti","missgeburt","hurensohn","schwuchtel","kanake","neger","nigger","nigga","nazi","hitler","siegheil","fuck","shit","bitch","cunt","pussy","whore","slut","fag","retard","penis","vagina","porn","sex","titten","muschi","schwanz","kacke","scheiss","scheis","idiot","wixer","wixxer","pimmel"];
function simplify(s: string) {
  return s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "")
    .replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/5/g, "s").replace(/7/g, "t").replace(/\$/g, "s").replace(/@/g, "a")
    .replace(/ß/g, "ss").replace(/[^a-z]/g, "");
}
function badName(name: string) { const s = simplify(name); return BAD.some(w => s.includes(w)); }

const NAME_RE = /^[\p{L}\p{N}][\p{L}\p{N} .'_-]{0,11}$/u;
function clean(b: any) {
  const name = String(b?.name ?? "").trim().replace(/\s+/g, " ");
  const idx = Number(b?.idx), lvl = Number(b?.lvl), role = String(b?.role ?? "").toUpperCase();
  if (!NAME_RE.test(name)) return { err: "Name: 1–12 Zeichen, nur Buchstaben, Zahlen, Leerzeichen, . ' _ -" };
  if (/https?|www\.|\.(de|com|net|org)\b/i.test(name)) return { err: "Bitte keine Links im Namen." };
  if (badName(name)) return { err: "Bitte wähle einen anderen Namen." };
  if (!Number.isInteger(idx) || idx < 0 || idx > 7) return { err: "Ungültiger Sticker." };
  if (!Number.isInteger(lvl) || lvl < 1 || lvl > 4) return { err: "Ungültiges Level." };
  if (role !== "LEADER" && role !== "FOLLOWER") return { err: "Ungültige Rolle." };
  return { name, idx, lvl, role };
}
// Schlüssel: id~ts~design~L/F~level~s<platz>~name  (ältere Schlüssel ohne Platz werden beim Lesen umgestellt)
const keyOf = (id: string, ts: number, s: any, slot: number) => `${id}~${ts}~${s.idx}~${s.role[0]}~${s.lvl}~s${slot}~${encodeURIComponent(s.name)}`;
function parse(key: string) {
  const p = key.split("~"); if (p.length < 6) return null;
  const hasSlot = p.length >= 7 && /^s\d+$/.test(p[5]);
  try { return { key, id: p[0], ts: +p[1], idx: +p[2], role: p[3] === "L" ? "LEADER" : "FOLLOWER", lvl: +p[4], slot: hasSlot ? +p[5].slice(1) : null, name: decodeURIComponent(p.slice(hasSlot ? 6 : 5).join("~")) }; } catch { return null; }
}
// Alle Sticker lesen; Sticker ohne festen Platz bekommen einmalig den nächsten freien
async function allStickers(store: any) {
  const { blobs } = await store.list();
  const list: any[] = blobs.map((b: any) => parse(b.key)).filter(Boolean).sort((a: any, b: any) => a.ts - b.ts);
  const used = new Set(list.filter(x => x.slot !== null).map(x => x.slot));
  for (const x of list) if (x.slot === null) {
    let k = 0; while (used.has(k)) k++; used.add(k); x.slot = k;
    const nk = keyOf(x.id, x.ts, x, k); await store.set(nk, "1"); await store.delete(x.key); x.key = nk;
  }
  return list;
}
function freeSlot(list: any[]) { const used = new Set(list.map(x => x.slot)); let k = 0; while (used.has(k)) k++; return k; }
const pub = (x: any) => ({ id: x.id, ts: x.ts, idx: x.idx, role: x.role, lvl: x.lvl, slot: x.slot, name: x.name });
async function sha(s: string) {
  const d = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return [...new Uint8Array(d)].map(b => b.toString(16).padStart(2, "0")).join("");
}
const json = (o: any, status = 200) => Response.json(o, { status, headers: { "cache-control": "no-store" } });
async function findKey(store: any, id: string) {
  const { blobs } = await store.list({ prefix: id + "~" });
  return blobs.map((b: any) => b.key);
}
const norm = (n: string) => n.toLowerCase().replace(/\s+/g, " ").trim();
function nameTaken(list: any[], s: any, ownId: string) {
  return list.some((p: any) => p.id !== ownId && p.idx === s.idx && norm(p.name) === norm(s.name));
}
const TAKEN = "Diesen Namen gibt es schon mit diesem Design. Bitte wähle ein anderes.";
async function checkToken(id: string, token: string) {
  if (!/^[a-z0-9]{8,20}$/.test(id) || typeof token !== "string" || token.length < 20) return false;
  const saved = await getStore({ name: TOK, consistency: "strong" }).get(id);
  return saved !== null && saved === await sha(token);
}

export default async (req: Request, context: Context) => {
  const wall = getStore({ name: WALL, consistency: "strong" });
  try {
    if (req.method === "GET") {
      const list = (await allStickers(wall)).slice(-MAX_LIST);
      return json({ stickers: list.map(pub) });
    }
    const body = await req.json().catch(() => ({}));

    if (req.method === "POST") {
      const s: any = clean(body); if (s.err) return json({ error: s.err }, 400);
      const list = await allStickers(wall);
      if (nameTaken(list, s, "")) return json({ error: TAKEN, taken: true }, 409);
      // Bremse: höchstens POSTS_PER_HOUR neue Sticker pro IP und Stunde
      const rl = getStore({ name: RL, consistency: "strong" });
      const ipH = (await sha("wow:" + (context.ip || "?"))).slice(0, 16), now = Date.now();
      const { blobs } = await rl.list({ prefix: ipH + "/" });
      const recent = blobs.filter((b: any) => now - parseInt(b.key.split("/")[1]) < 3600e3);
      if (recent.length >= POSTS_PER_HOUR) return json({ error: "Zu viele Sticker in kurzer Zeit. Bitte später nochmal." }, 429);
      await Promise.all(blobs.filter((b: any) => now - parseInt(b.key.split("/")[1]) >= 3600e3).map((b: any) => rl.delete(b.key)));
      await rl.set(`${ipH}/${now}-${Math.random().toString(36).slice(2, 8)}`, "1");
      const id = crypto.randomUUID().replace(/-/g, "").slice(0, 12), token = crypto.randomUUID() + crypto.randomUUID();
      await getStore({ name: TOK, consistency: "strong" }).set(id, await sha(token));
      const slot = freeSlot(list);
      await wall.set(keyOf(id, now, s, slot), "1");
      return json({ id, token, ts: now, slot });
    }

    if (req.method === "PUT") {
      const id = String(body?.id ?? ""); if (!(await checkToken(id, body?.token))) return json({ error: "Nicht erlaubt." }, 403);
      const s: any = clean(body); if (s.err) return json({ error: s.err }, 400);
      const list = await allStickers(wall);
      if (nameTaken(list, s, id)) return json({ error: TAKEN, taken: true }, 409);
      const mine = list.find(x => x.id === id);
      const ts = mine ? mine.ts : Date.now(), slot = mine ? mine.slot : freeSlot(list), nk = keyOf(id, ts, s, slot);
      await wall.set(nk, "1");
      await Promise.all(list.filter(x => x.id === id && x.key !== nk).map(x => wall.delete(x.key)));
      return json({ ok: true, ts, slot });
    }

    if (req.method === "DELETE") {
      const id = String(body?.id ?? "");
      const admin = Netlify.env.get("WALL_ADMIN_KEY");
      const isAdmin = !!admin && req.headers.get("x-admin-key") === admin;
      if (!isAdmin && !(await checkToken(id, body?.token))) return json({ error: "Nicht erlaubt." }, 403);
      const old = await findKey(wall, id);
      await Promise.all(old.map((k: string) => wall.delete(k)));
      await getStore({ name: TOK, consistency: "strong" }).delete(id);
      return json({ ok: true, deleted: old.length });
    }
    return json({ error: "Methode nicht erlaubt." }, 405);
  } catch (e) {
    console.error("wall error", e);
    return json({ error: "Serverfehler." }, 500);
  }
};

export const config: Config = { path: "/api/wall" };
