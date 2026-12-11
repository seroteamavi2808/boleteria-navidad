// Capa de datos.
//  - "sillas/{silla}":  ocupación pública (libre / apartada / vendida). Sin datos personales: cualquiera la puede leer.
//  - "tickets/{silla}": datos del comprador (nombre, celular, código). Solo el equipo con sesión los puede leer.
// Firebase (real, sincronizado) o modo demo (local, para probar).
import { FIREBASE } from "./config.js";

export const DEMO = !FIREBASE.apiKey || FIREBASE.apiKey === "PEGAR_AQUI";
const HOLD_MS = 3 * 60 * 1000; // el equipo aparta una silla 3 minutos mientras llena los datos
const V = "10.12.2";
const activeHold = (d) => d && d.status === "hold" && d.holdUntil > Date.now();

// Campos que puede tener una boleta creada desde la página pública (deben coincidir con firestore.rules).
export const WEB_FIELDS = ["seat", "sec", "secName", "color", "level", "cat", "row", "num", "name", "phone", "email", "pay", "paid", "price", "code", "createdAt", "checkedIn", "checkedAt", "status", "source"];

const money = (n) => "$" + Math.round(n || 0).toLocaleString("es-CO");
function saleAudit(seat, t) {
  return { seat, name: t.name, action: t.vip ? "Silla reservada" : "Venta", detail: `${t.vip ? "Reservado" : t.pay} · ${money(t.price)} · ${t.paid ? "pagado" : "pago pendiente"}${t.phone ? " · " + t.phone : ""}` };
}
function webAudit(list) {
  const tot = list.reduce((a, t) => a + (t.price || 0), 0);
  return { at: Date.now(), by: "web", action: "Reserva web", seat: list.map((t) => t.seat).join(", ").slice(0, 200), name: String(list[0].name || "").slice(0, 60), detail: `${list.length} boleta(s) · ${list[0].pay} · ${money(tot)} · ${String(list[0].phone || "").slice(0, 20)}`.slice(0, 300) };
}

let fbCache = null;
async function fb() {
  if (fbCache) return fbCache;
  const base = `https://www.gstatic.com/firebasejs/${V}/`;
  const { initializeApp } = await import(base + "firebase-app.js");
  const fs = await import(base + "firebase-firestore.js");
  const app = initializeApp(FIREBASE);
  let db;
  try { db = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) }); }
  catch (e) { db = fs.getFirestore(app); }
  fbCache = { app, fs, db, base };
  return fbCache;
}
function merge(sillas, tickets) {
  const T = {};
  for (const [id, d] of Object.entries(sillas)) if (activeHold(d)) T[id] = { seat: id, status: "hold", holder: d.holder, holdUntil: d.holdUntil };
  for (const [id, d] of Object.entries(tickets)) T[id] = { ...d, status: "sold" };
  return T;
}

/* ================= Equipo (Ventas y Puerta) ================= */
export async function createStore() { return DEMO ? demoStaff() : firebaseStaff(); }

async function firebaseStaff() {
  const { app, fs, db, base } = await fb();
  const au = await import(base + "firebase-auth.js");
  const auth = au.getAuth(app);
  const S = (id) => fs.doc(db, "sillas", id), K = (id) => fs.doc(db, "tickets", id), A = () => fs.doc(fs.collection(db, "auditoria"));
  let user = null;
  const entry = (e) => ({ at: Date.now(), by: user?.email || "", action: e.action || "", seat: e.seat || "", name: e.name || "", detail: e.detail || "" });
  return {
    demo: false,
    onUser(cb) { return au.onAuthStateChanged(auth, (u) => { user = u; cb(u ? { email: u.email, uid: u.uid } : null); }); },
    login(email, pass) { return au.signInWithEmailAndPassword(auth, email, pass); },
    logout() { return au.signOut(auth); },
    onTickets(cb, err) {
      let sil = {}, tic = {}, a = false, b = false;
      const emit = () => { if (a && b) cb(merge(sil, tic)); };
      const u1 = fs.onSnapshot(fs.collection(db, "sillas"), (s) => { sil = {}; s.forEach((d) => (sil[d.id] = d.data())); a = true; emit(); }, err);
      const u2 = fs.onSnapshot(fs.collection(db, "tickets"), (s) => { tic = {}; s.forEach((d) => (tic[d.id] = d.data())); b = true; emit(); }, err);
      return () => { u1(); u2(); };
    },
    async hold(seat) {
      return fs.runTransaction(db, async (tx) => {
        const s = await tx.get(S(seat)), k = await tx.get(K(seat));
        if (k.exists()) return false;
        if (s.exists()) { const d = s.data(); if (d.status === "sold" || (activeHold(d) && d.holder !== user.uid)) return false; }
        tx.set(S(seat), { status: "hold", holder: user.uid, holdUntil: Date.now() + HOLD_MS, by: "staff" });
        return true;
      });
    },
    release(seat) { return fs.deleteDoc(S(seat)); },
    sell(seat, data, audit) {
      const b = fs.writeBatch(db);
      b.set(K(seat), { ...data, status: "sold", source: "staff", createdBy: user?.email || "" });
      b.set(S(seat), { status: "sold", by: "staff" });
      b.set(A(), entry(audit || saleAudit(seat, data)));
      return b.commit();
    },
    update(seat, patch, audit) { const b = fs.writeBatch(db); b.update(K(seat), patch); b.set(A(), entry({ seat, ...(audit || { action: "Modificación", detail: JSON.stringify(patch) }) })); return b.commit(); },
    remove(seat, audit) { const b = fs.writeBatch(db); b.delete(K(seat)); b.delete(S(seat)); b.set(A(), entry({ seat, action: "Silla liberada (venta anulada)", ...(audit || {}) })); return b.commit(); },
    onAudit(cb, err) {
      return fs.onSnapshot(fs.query(fs.collection(db, "auditoria"), fs.orderBy("at", "desc"), fs.limit(2000)), (s) => { const a = []; s.forEach((d) => a.push({ id: d.id, ...d.data() })); cb(a); }, err);
    },
    async sellMany(list, onProgress) {
      await fs.setDoc(A(), entry({ seat: `${list.length} sillas`, action: "Reserva en bloque", name: "", detail: list.map((t) => t.seat).join(", ").slice(0, 280) }));
      for (let i = 0; i < list.length; i += 200) {
        const b = fs.writeBatch(db);
        for (const t of list.slice(i, i + 200)) {
          b.set(K(t.seat), { ...t, status: "sold", source: "staff", createdBy: user?.email || "" });
          b.set(S(t.seat), { status: "sold", by: "staff" });
        }
        await b.commit(); onProgress && onProgress(Math.min(list.length, i + 200));
      }
    }
  };
}

/* ================= Público (página de inscripción) ================= */
export async function createPublicStore() { return DEMO ? demoPublic() : firebasePublic(); }

async function firebasePublic() {
  const { fs, db } = await fb();
  const S = (id) => fs.doc(db, "sillas", id), K = (id) => fs.doc(db, "tickets", id), A = () => fs.doc(fs.collection(db, "auditoria"));
  return {
    demo: false,
    onSeats(cb, err) {
      return fs.onSnapshot(fs.collection(db, "sillas"), (s) => { const m = {}; s.forEach((d) => { if (d.data().status === "sold" || activeHold(d.data())) m[d.id] = 1; }); cb(m); }, err);
    },
    // Compra todas las sillas o ninguna. Si alguna se ocupó, lanza { taken: [...] }.
    async buy(list) {
      await fs.runTransaction(db, async (tx) => {
        const snaps = [];
        for (const t of list) snaps.push(await tx.get(S(t.seat)));
        const taken = list.filter((t, i) => snaps[i].exists() && (snaps[i].data().status === "sold" || activeHold(snaps[i].data()))).map((t) => t.seat);
        if (taken.length) throw { taken };
        for (const t of list) {
          const clean = Object.fromEntries(WEB_FIELDS.map((f) => [f, t[f] ?? null]));
          tx.set(K(t.seat), clean);
          tx.set(S(t.seat), { status: "sold", by: "web" });
        }
        return true;
      });
      // La auditoría va aparte: si fallara, la venta igual queda guardada.
      try { await fs.setDoc(A(), webAudit(list)); } catch (e) { console.warn("auditoría web no guardada", e); }
      return true;
    }
  };
}

/* ================= Modo demo (solo este navegador) ================= */
const KEY = "hn_demo_v2";
const bc = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("hn_demo") : null;
const readD = () => { let d; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {} d = d || {}; d.sillas = d.sillas || {}; d.tickets = d.tickets || {}; d.audit = d.audit || []; return d; };
let demoListeners = [];
const emitD = () => { const d = readD(); demoListeners.forEach((f) => f(d)); };
const writeD = (d) => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) {} emitD(); bc && bc.postMessage(1); };
if (bc) bc.onmessage = emitD;
if (typeof window !== "undefined") window.addEventListener("storage", (e) => { if (e.key === KEY) emitD(); });
function onD(f) { demoListeners.push(f); setTimeout(() => f(readD()), 0); return () => { demoListeners = demoListeners.filter((x) => x !== f); }; }

function demoStaff() {
  const me = "demo";
  const log = (d, e) => d.audit.unshift({ id: String(Date.now()) + Math.random(), at: Date.now(), by: "modo demo", action: e.action || "", seat: e.seat || "", name: e.name || "", detail: e.detail || "" });
  return {
    demo: true,
    onUser(cb) { setTimeout(() => cb({ email: "modo demo", uid: me }), 0); return () => {}; },
    login() { return Promise.resolve(); }, logout() { return Promise.resolve(); },
    onTickets(cb) { return onD((d) => cb(merge(d.sillas, d.tickets))); },
    async hold(seat) {
      const d = readD(), s = d.sillas[seat];
      if (d.tickets[seat] || (s && (s.status === "sold" || (activeHold(s) && s.holder !== me)))) return false;
      d.sillas[seat] = { status: "hold", holder: me, holdUntil: Date.now() + HOLD_MS, by: "staff" }; writeD(d); return true;
    },
    async release(seat) { const d = readD(); delete d.sillas[seat]; writeD(d); },
    async sell(seat, data, audit) { const d = readD(); d.tickets[seat] = { ...data, status: "sold", source: "staff", createdBy: "demo" }; d.sillas[seat] = { status: "sold", by: "staff" }; log(d, audit || saleAudit(seat, data)); writeD(d); },
    async update(seat, patch, audit) { const d = readD(); if (d.tickets[seat]) { d.tickets[seat] = { ...d.tickets[seat], ...patch }; log(d, { seat, ...(audit || { action: "Modificación", detail: JSON.stringify(patch) }) }); writeD(d); } },
    async remove(seat, audit) { const d = readD(); delete d.tickets[seat]; delete d.sillas[seat]; log(d, { seat, action: "Silla liberada (venta anulada)", ...(audit || {}) }); writeD(d); },
    onAudit(cb) { return onD((d) => cb(d.audit)); },
    async sellMany(list, onProgress) { const d = readD(); log(d, { seat: `${list.length} sillas`, action: "Reserva en bloque", detail: list.map((t) => t.seat).join(", ").slice(0, 280) }); for (const t of list) { d.tickets[t.seat] = { ...t, status: "sold", source: "staff", createdBy: "demo" }; d.sillas[t.seat] = { status: "sold", by: "staff" }; } writeD(d); onProgress && onProgress(list.length); }
  };
}
function demoPublic() {
  return {
    demo: true,
    onSeats(cb) { return onD((d) => { const m = {}; for (const [id, s] of Object.entries(d.sillas)) if (s.status === "sold" || activeHold(s)) m[id] = 1; cb(m); }); },
    async buy(list) {
      const d = readD();
      const taken = list.filter((t) => { const s = d.sillas[t.seat]; return d.tickets[t.seat] || (s && (s.status === "sold" || activeHold(s))); }).map((t) => t.seat);
      if (taken.length) throw { taken };
      for (const t of list) { d.tickets[t.seat] = Object.fromEntries(WEB_FIELDS.map((f) => [f, t[f] ?? null])); d.sillas[t.seat] = { status: "sold", by: "web" }; }
      d.audit.unshift({ id: String(Date.now()), ...webAudit(list) });
      writeD(d); return true;
    }
  };
}
