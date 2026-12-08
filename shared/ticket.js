import { SECS } from "./sala.js";
// Dibuja la boleta (tu diseño + ubicación + QR único). Requiere lib/qrcode.js cargado antes.
const GOLD = "#ecc482", CREAM = "#f6e4c8";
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
  try { await Promise.all(["700 30px Cinzel", "700 54px Montserrat", "600 27px Montserrat", "700 21px Montserrat", "600 15px Montserrat"].map((f) => document.fonts.load(f))); } catch (e) {}
}

function rr(x, X, Y, W, H, R) { x.beginPath(); x.moveTo(X + R, Y); x.arcTo(X + W, Y, X + W, Y + H, R); x.arcTo(X + W, Y + H, X, Y + H, R); x.arcTo(X, Y + H, X, Y, R); x.arcTo(X, Y, X + W, Y, R); x.closePath(); }
function fit(x, s, w) { if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + "…").width > w) s = s.slice(0, -1); return s + "…"; }

// Síncrono (llama antes a preloadTicket): así se puede copiar la imagen dentro del mismo toque.
// Boleta de 1060 x 1638 px (proporción media carta): arte rojo arriba y tarjeta con QR y ubicación abajo.
export const TW = 1060, TH = 1638;
export function drawTicket(t) {
  const c = document.createElement("canvas"); c.width = TW; c.height = TH;
  const x = c.getContext("2d");
  if (img.naturalWidth) x.drawImage(img, 0, 0, TW, TH); else { x.fillStyle = "#3a0a10"; x.fillRect(0, 0, TW, TH); }
  const col = t.color || (SECS[t.sec] || {}).color || GOLD;
  // tarjeta
  const X0 = 70, Y0 = 1326, X1 = 990, Y1 = 1560;
  x.fillStyle = "rgba(42,5,9,.9)"; rr(x, X0, Y0, X1 - X0, Y1 - Y0, 22); x.fill();
  x.strokeStyle = col; x.lineWidth = 3; x.stroke();
  // QR
  const qs = 198, qx = X0 + 20, qy = Y0 + 18;
  x.fillStyle = "#fffaf0"; rr(x, qx, qy, qs, qs, 14); x.fill();
  const q = qrcode(0, "M"); q.addData(qrText(t), "Byte"); q.make();
  const n = q.getModuleCount(), cell = Math.floor((qs - 20) / n), ox = qx + (qs - cell * n) / 2, oy = qy + (qs - cell * n) / 2;
  x.fillStyle = "#2a0509";
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) x.fillRect(ox + k * cell, oy + r * cell, cell, cell);
  // textos
  const tx = qx + qs + 30, right = X1 - 26;
  x.textAlign = "left";
  if (t.secName) {
    x.fillStyle = col; x.beginPath(); x.arc(tx + 10, Y0 + 40, 10, 0, Math.PI * 2); x.fill();
    x.strokeStyle = "#fff"; x.lineWidth = 2; x.stroke();
    x.font = "700 21px Montserrat, sans-serif";
    x.fillText(fit(x, `${t.secName.toUpperCase()} · NIVEL ${t.level}`, right - tx - 30), tx + 30, Y0 + 48);
  }
  x.fillStyle = "#fff"; x.font = "700 54px Montserrat, sans-serif";
  x.fillText(fit(x, `Fila ${t.row} · Silla ${t.num}`, right - tx), tx, Y0 + 118);
  x.fillStyle = GOLD; x.font = "600 15px Montserrat, sans-serif";
  x.fillText("A NOMBRE DE", tx, Y0 + 160);
  x.textAlign = "right"; x.fillText("CÓDIGO", right, Y0 + 160);
  x.font = "700 27px Montserrat, sans-serif";
  try { x.letterSpacing = "3px"; } catch (e) {}
  const cw = x.measureText(t.code).width; x.fillText(t.code, right, Y0 + 196);
  try { x.letterSpacing = "0px"; } catch (e) {}
  x.textAlign = "left"; x.fillStyle = CREAM; x.font = "600 27px Montserrat, sans-serif";
  x.fillText(fit(x, t.name, right - tx - cw - 30), tx, Y0 + 196);
  if (t.vip) drawVip(x, X1 - 150, Y0 - 30);
  return c;
}

// Sello VIP: medallón dorado sobre el borde de la tarjeta.
function drawVip(x, bx, by) {
  const w = 132, h = 56;
  const g = x.createLinearGradient(0, by, 0, by + h);
  g.addColorStop(0, "#fbe7b5"); g.addColorStop(.55, "#e2b468"); g.addColorStop(1, "#b98236");
  x.save();
  x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 12; x.shadowOffsetY = 3;
  x.fillStyle = g; rr(x, bx, by, w, h, 28); x.fill();
  x.restore();
  x.strokeStyle = "#fff7e0"; x.lineWidth = 2; rr(x, bx + 4, by + 4, w - 8, h - 8, 24); x.stroke();
  x.fillStyle = "#3a0a10"; x.textAlign = "center";
  x.font = "700 30px Cinzel, Montserrat, serif"; try { x.letterSpacing = "4px"; } catch (e) {}
  x.fillText("VIP", bx + w / 2 + 2, by + 34); try { x.letterSpacing = "0px"; } catch (e) {}
  x.font = "700 10px Montserrat, sans-serif"; x.fillText("CORTESÍA", bx + w / 2, by + 48);
  // estrellitas
  const star = (cx, cy, r) => { x.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr2 = i % 2 ? r * .35 : r; x.lineTo(cx + Math.cos(a) * rr2, cy + Math.sin(a) * rr2); } x.closePath(); x.fill(); };
  star(bx + 22, by + h / 2, 9); star(bx + w - 22, by + h / 2, 9);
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
