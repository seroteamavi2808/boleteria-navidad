import { SECS } from "./sala.js";
// Dibuja la boleta (tu diseño + ubicación + QR único). Requiere lib/qrcode.js cargado antes.
const GOLD = "#ebd4b2";
const img = new Image();
const imgReady = new Promise((r) => { img.onload = r; img.onerror = r; });
img.src = new URL("../assets/boleta.jpg", import.meta.url).href;

// Contenido del QR: corto y fácil de leer rápido.
export const qrText = (t) => `HN|${t.code}|${t.seat}`;

// Lee el código desde cualquier formato de QR (también los de la versión anterior).
export function codeFromQR(s) {
  s = String(s || "").trim();
  const m = s.match(/^HN\|([A-Z0-9]{6})\|/i) || s.match(/#t-([A-Z0-9]{6})/i) ||
            s.match(/\|\s*([A-Z0-9]{6})\s*\|/) || s.match(/Codigo:\s*([A-Z0-9]{6})/i);
  return m ? m[1].toUpperCase() : s.toUpperCase();
}

export async function preloadTicket() {
  await imgReady;
  try { await Promise.all(["700 36px Montserrat", "600 17px Montserrat", "500 21px Montserrat", "700 24px Montserrat"].map((f) => document.fonts.load(f))); } catch (e) {}
}

function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
function fit(x, s, w) { if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + "…").width > w) s = s.slice(0, -1); return s + "…"; }

// Síncrono (llama antes a preloadTicket): así se puede copiar la imagen dentro del mismo toque.
export function drawTicket(t) {
  const c = document.createElement("canvas"); c.width = 1143; c.height = 1600;
  const x = c.getContext("2d");
  if (img.naturalWidth) x.drawImage(img, 0, 0, 1143, 1600); else { x.fillStyle = "#2c3554"; x.fillRect(0, 0, 1143, 1600); }
  x.fillStyle = "#000"; x.fillRect(900, 1295, 215, 215);
  x.fillStyle = "#fff"; rr(x, 898, 1288, 206, 206, 14); x.fill();
  const q = qrcode(0, "M"); q.addData(qrText(t), "Byte"); q.make();
  const n = q.getModuleCount(), cell = Math.floor(186 / n), ox = 898 + (206 - cell * n) / 2, oy = 1288 + (206 - cell * n) / 2;
  x.fillStyle = "#000";
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(ox + k * cell, oy + r * cell, cell, cell);
  x.fillStyle = GOLD; x.textAlign = "center"; x.font = "700 24px Montserrat, sans-serif";
  try { x.letterSpacing = "4px"; } catch (e) {}
  x.fillText(t.code, 1001, 1532);
  try { x.letterSpacing = "0px"; } catch (e) {}
  x.strokeStyle = t.color || (SECS[t.sec] || {}).color || GOLD; x.lineWidth = 2.5; rr(x, 72, 1500, 800, 82, 12); x.stroke();
  x.textAlign = "left"; x.font = "600 17px Montserrat, sans-serif";
  if (t.secName) {
    const col = t.color || (SECS[t.sec] || {}).color || GOLD;
    x.fillStyle = col; x.beginPath(); x.arc(104, 1521, 9, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#fff"; x.lineWidth = 2; x.stroke();
    x.fillStyle = col; x.font = "700 18px Montserrat, sans-serif";
    x.fillText(fit(x, t.secName.toUpperCase() + " · NIVEL " + t.level, 560), 122, 1527);
  } else { x.fillStyle = GOLD; x.fillText("UBICACIÓN", 96, 1527); }
  x.fillStyle = "#fff"; x.font = "700 36px Montserrat, sans-serif";
  const main = `Fila ${t.row}  ·  Silla ${t.num}`; x.fillText(main, 96, 1567);
  const used = 96 + x.measureText(main).width + 24;
  x.textAlign = "right"; x.fillStyle = GOLD; x.font = "600 15px Montserrat, sans-serif"; x.fillText("A NOMBRE DE", 848, 1527);
  x.fillStyle = "#f3eee6"; x.font = "500 21px Montserrat, sans-serif"; x.fillText(fit(x, t.name, 848 - used), 848, 1566);
  return c;
}

// Blob PNG creado de forma síncrona (necesario para que el portapapeles funcione en iPhone).
export function canvasToBlobSync(c) {
  const d = c.toDataURL("image/png"), b = atob(d.split(",")[1]), u = new Uint8Array(b.length);
  for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
  return new Blob([u], { type: "image/png" });
}

export async function copyImage(blob) {
  if (!navigator.clipboard || !window.ClipboardItem) throw new Error("sin portapapeles");
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
}
