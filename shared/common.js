// Utilidades compartidas: texto seguro, dinero, avisos, login, WhatsApp.
import { EVENTO } from "./config.js";

export const $ = (s, el = document) => el.querySelector(s);
export const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const money = (n) => "$" + Math.round(n || 0).toLocaleString("es-CO");
export const hhmm = (ms) => new Date(ms).toLocaleTimeString("es-CO", { hour: "numeric", minute: "2-digit" });

export function toast(m, ms = 3000) {
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
  t.textContent = m; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => (t.hidden = true), ms);
}

export function genCode(used) {
  const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let c;
  do { c = ""; for (let i = 0; i < 6; i++) c += A[Math.floor(Math.random() * A.length)]; } while (used.has(c));
  return c;
}

export function phoneDigits(p) {
  let d = String(p || "").replace(/\D/g, "");
  if (!d) return "";
  if (d.length === 10 && d[0] === "3") d = EVENTO.indicativo + d;
  return d;
}
export const isMobile = () => /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// Abre el chat de WhatsApp con el mensaje escrito.
export function openWhatsApp(phone, text) {
  const p = phoneDigits(phone), t = encodeURIComponent(text);
  if (isMobile()) { location.href = `whatsapp://send?${p ? "phone=" + p + "&" : ""}text=${t}`; }
  else { window.open(`https://web.whatsapp.com/send?${p ? "phone=" + p + "&" : ""}text=${t}`, "whatsapp"); }
}

// Pantalla de inicio de sesión (solo con Firebase).
export function loginGate(store, onReady) {
  const box = $("#login");
  let started = false;
  store.onUser((u) => {
    if (u) { box.hidden = true; if (!started) { started = true; onReady(u); } $("#who") && ($("#who").textContent = u.email); }
    else { box.hidden = false; }
  });
  $("#loginForm")?.addEventListener("submit", async (e) => {
    e.preventDefault(); const btn = $("#loginBtn"); btn.disabled = true; $("#loginErr").textContent = "";
    try { await store.login($("#lEmail").value.trim(), $("#lPass").value); }
    catch (err) { $("#loginErr").textContent = "Correo o contraseña incorrectos."; }
    finally { btn.disabled = false; }
  });
}
