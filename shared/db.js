// Capa de datos: Firebase (real, sincronizado) o modo demo (local).
import { FIREBASE } from "./config.js";

export const DEMO = !FIREBASE.apiKey || FIREBASE.apiKey === "PEGAR_AQUI";
const HOLD_MS = 3 * 60 * 1000; // una silla queda apartada 3 minutos mientras llenas los datos
const V = "10.12.2";

export async function createStore() {
  return DEMO ? demoStore() : firebaseStore();
}

/* ---------------- Firebase ---------------- */
async function firebaseStore() {
  const base = `https://www.gstatic.com/firebasejs/${V}/`;
  const { initializeApp } = await import(base + "firebase-app.js");
  const fs = await import(base + "firebase-firestore.js");
  const au = await import(base + "firebase-auth.js");
  const app = initializeApp(FIREBASE);
  let db;
  try {
    db = fs.initializeFirestore(app, { localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }) });
  } catch (e) { db = fs.getFirestore(app); }
  const auth = au.getAuth(app);
  const col = fs.collection(db, "tickets");
  const ref = (seat) => fs.doc(db, "tickets", seat);
  let user = null;

  return {
    demo: false,
    onUser(cb) { return au.onAuthStateChanged(auth, (u) => { user = u; cb(u ? { email: u.email, uid: u.uid } : null); }); },
    login(email, pass) { return au.signInWithEmailAndPassword(auth, email, pass); },
    logout() { return au.signOut(auth); },
    onTickets(cb, err) {
      return fs.onSnapshot(col, { includeMetadataChanges: false }, (snap) => {
        const m = {};
        snap.forEach((d) => { m[d.id] = d.data(); });
        cb(m, snap.metadata.fromCache);
      }, err);
    },
    async hold(seat) {
      return fs.runTransaction(db, async (tx) => {
        const s = await tx.get(ref(seat));
        const now = Date.now();
        if (s.exists()) {
          const d = s.data();
          if (d.status === "sold") return false;
          if (d.status === "hold" && d.holdUntil > now && d.holder !== user.uid) return false;
        }
        tx.set(ref(seat), { seat, status: "hold", holder: user.uid, holdUntil: now + HOLD_MS });
        return true;
      });
    },
    release(seat) { return fs.deleteDoc(ref(seat)); },
    sell(seat, data) { return fs.setDoc(ref(seat), { ...data, status: "sold", holder: null, holdUntil: null, createdBy: user?.email || "" }); },
    update(seat, patch) { return fs.updateDoc(ref(seat), patch); },
    remove(seat) { return fs.deleteDoc(ref(seat)); }
  };
}

/* ---------------- Modo demo (solo este navegador) ---------------- */
function demoStore() {
  const KEY = "hn_demo_tickets";
  const bc = "BroadcastChannel" in window ? new BroadcastChannel("hn_demo") : null;
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "{}"); } catch (e) { return {}; } };
  let listeners = [];
  const emit = () => { const m = read(); listeners.forEach((f) => f(m, false)); };
  const write = (m) => { try { localStorage.setItem(KEY, JSON.stringify(m)); } catch (e) {} emit(); bc && bc.postMessage(1); };
  if (bc) bc.onmessage = emit;
  window.addEventListener("storage", (e) => { if (e.key === KEY) emit(); });
  const me = "demo";
  return {
    demo: true,
    onUser(cb) { setTimeout(() => cb({ email: "modo demo", uid: me }), 0); return () => {}; },
    login() { return Promise.resolve(); },
    logout() { return Promise.resolve(); },
    onTickets(cb) { listeners.push(cb); setTimeout(() => cb(read(), false), 0); return () => { listeners = listeners.filter((f) => f !== cb); }; },
    async hold(seat) {
      const m = read(), d = m[seat], now = Date.now();
      if (d && (d.status === "sold" || (d.status === "hold" && d.holdUntil > now && d.holder !== me))) return false;
      m[seat] = { seat, status: "hold", holder: me, holdUntil: now + HOLD_MS }; write(m); return true;
    },
    async release(seat) { const m = read(); delete m[seat]; write(m); },
    async sell(seat, data) { const m = read(); m[seat] = { ...data, status: "sold", holder: null, holdUntil: null, createdBy: "demo" }; write(m); },
    async update(seat, patch) { const m = read(); if (m[seat]) { m[seat] = { ...m[seat], ...patch }; write(m); } },
    async remove(seat) { const m = read(); delete m[seat]; write(m); }
  };
}
