// Distribución real del Teatro Colegio Bethlemitas (copiada del plano oficial).
// Nivel 1: plateas izquierda, central y derecha, filas 1–31 (fila 1 junto al escenario).
// Nivel 2: balcones izquierdo, central y derecho, filas A–Q, con el ingreso en el centro.
import { SALA, PRECIOS } from "./config.js";

// Color de cada zona: se ve en las sillas, en los títulos del mapa y en la boleta.
export const SECS = {
  PI: { name: "Platea Izquierda", level: 1, color: "#f5a77c" },  // durazno
  PC: { name: "Platea Central",   level: 1, color: "#f2cd6b" },  // dorado
  PD: { name: "Platea Derecha",   level: 1, color: "#7fd3a0" },  // verde pino
  BI: { name: "Balcón Izquierdo", level: 2, color: "#f5b6c8" },  // rosa
  BC: { name: "Balcón Central",   level: 2, color: "#9fd0f2" },  // azul hielo
  BD: { name: "Balcón Derecho",   level: 2, color: "#c8b6f5" }   // lila
};
const ORDER = ["PI", "PC", "PD", "BI", "BC", "BD"];

// Sillas por fila, tal como aparecen en el plano.
const N1 = {
  PI: [7, 8, 8, 7, 7, 8, 8, 7, 7, 7, 7, 7, 7, 7, 7, 7, 5, 6, 7, 7, 7, 7, 6, 5, 6, 7, 7, 7, 7, 6, 3],
  PD: [4, 7, 8, 8, 7, 7, 8, 8, 8, 8, 7, 7, 7, 7, 7, 7, 7, 5, 6, 7, 7, 7, 7, 6, 5, 6, 7, 7, 7, 7, 6]
};
const L2ROWS = "ABCDEFGHIJKLMNOPQ".split("");
const N2 = {
  BI: [7, 7, 7, 7, 7, 6, 6, 8, 10, 10, 10, 9, 10, 10, 10, 10, 10],
  BC: [11, 12, 11, 12, 11, 12],
  BD: [6, 6, 7, 6, 7, 6, 6, 8, 10, 10, 10, 10, 9, 10, 10, 10, 11]
};

// x en "unidades de silla"; y = índice de fila. Mismo eje para ambos niveles.
function build() {
  const out = [];
  for (let i = 0; i < 31; i++) {
    const row = String(i + 1);
    for (let k = 1; k <= N1.PI[i]; k++) out.push({ sec: "PI", row, num: k, x: 8 - k, y: i });
    for (let k = 1; k <= 12; k++) out.push({ sec: "PC", row, num: k, x: 10.5 + (k - 1), y: i });
    for (let k = 1; k <= N1.PD[i]; k++) out.push({ sec: "PD", row, num: k, x: 25 + (k - 1), y: i });
  }
  L2ROWS.forEach((row, i) => {
    const nl = N2.BI[i]; for (let k = 1; k <= nl; k++) out.push({ sec: "BI", row, num: k, x: nl - k, y: i });
    if (i < 6) { const nc = N2.BC[i]; for (let k = 1; k <= nc; k++) out.push({ sec: "BC", row, num: k, x: 10.5 + (nc === 11 ? .5 : 0) + (k - 1), y: i }); }
    const nr = N2.BD[i]; for (let k = 1; k <= nr; k++) out.push({ sec: "BD", row, num: k, x: 32 - (nr - k), y: i });
  });
  out.forEach((s) => {
    s.id = `${s.sec}-${s.row}-${s.num}`; s.level = SECS[s.sec].level; s.secName = SECS[s.sec].name; s.color = SECS[s.sec].color;
    s.cat = s.level === 2 ? "balcon" : "platea";
    s.price = PRECIOS[s.cat];
  });
  return out;
}
export const SEATS = build();
export const SEAT = Object.fromEntries(SEATS.map((s) => [s.id, s]));
// Mejores sillas: de adelante hacia atrás y, en cada fila, del centro hacia los lados (Nivel 1).
export function bestSeats(n, exclude = {}) {
  return SEATS.filter((o) => o.level === 1 && !exclude[o.id] && !(SALA.bloqueadas || []).includes(o.id))
    .sort((a, b) => a.y - b.y || Math.abs(a.x + .4 - 16) - Math.abs(b.x + .4 - 16)).slice(0, n);
}
export const isBlocked = (id) => (SALA.bloqueadas || []).includes(id);
export const levelSeats = (lv) => SEATS.filter((s) => s.level === lv);
export const seatLabel = (s) => `${s.secName} · Fila ${s.row} · Silla ${s.num}`;
export const rowLabels = (lv) => lv === 1 ? Array.from({ length: 31 }, (_, i) => String(i + 1)) : L2ROWS;
export function sortSeats(a, b) {
  const A = SEAT[a], B = SEAT[b]; if (!A || !B) return String(a).localeCompare(String(b));
  return ORDER.indexOf(A.sec) - ORDER.indexOf(B.sec) || A.y - B.y || A.num - B.num;
}
// Zonas especiales para dibujar
export const LEVEL = {
  1: { rows: 31, w: 33, sections: [["PI", 3.5], ["PC", 16], ["PD", 28.5]],
       doors: [{ id: "front", x: -1.4, y: -1.25, name: "Entrada junto al escenario", kind: "entrada" },
               { id: "backL", x: 8.75, y: 31.35, name: "Salida (pasillo izquierdo)", kind: "salida" },
               { id: "backR", x: 23.25, y: 31.35, name: "Salida (pasillo derecho)", kind: "salida" }] },
  2: { rows: 17, w: 33, sections: [["BI", 4], ["BC", 16], ["BD", 28]], ingreso: { x0: 12.3, x1: 19.7, y0: 6, y1: 16.6 } }
};

/* ---------------- Mini mapa con la ruta ---------------- */
const U = 12, PADX = 3.2, PADTOP = 4.2;
const X = (x) => (x + PADX) * U, Y = (y) => (PADTOP + y * 1.15) * U;

function routeFor(s) {
  const cx = s.x + .4, cy = s.y + .35;
  if (s.level === 1) {
    // Todos entran por la puerta junto al escenario: cruzan por el frente hasta el pasillo
    // más cercano a la silla, bajan hasta la fila y entran a la silla.
    const d = LEVEL[1].doors[0], yIn = -0.75;
    const lane = s.sec === "PI" || (s.sec === "PC" && s.num <= 6) ? 8.75 : 23.25;
    return { pts: [[d.x + .6, d.y + .5], [d.x + .6, yIn], [lane, yIn], [lane, cy], [cx, cy]], door: d };
  }
  const yS = 5.75, left = cx < 16;
  const corr = left ? (s.y <= 7 ? 8.6 : 10.6) : (s.y <= 7 ? 23.3 : 20.9);
  return { pts: [[16, yS], [corr, yS], [corr, cy], [cx, cy]], door: null };
}

// Ícono de salida/entrada (puerta con flecha)
export function exitIcon(x, y, size, on, kind = "entrada") {
  const k = size / 24;
  return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k})" class="exit ${kind}${on ? " on" : ""}"><rect width="24" height="24" rx="6"/>
<path d="M7 5h7v14H7z" fill="none" stroke="#fff" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="12.5" r="1" fill="#fff"/>
<path d="M15.5 12h5m-2-2.5L21 12l-2.5 2.5" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>`;
}
export const doorName = (id) => { const s = SEAT[id]; return s && s.level === 1 ? "Entrada junto al escenario" : "Ingreso del Nivel 2"; };

export function miniMap(id, taken = {}) {
  const s = SEAT[id]; if (!s) return "";
  const lv = LEVEL[s.level], W = (lv.w + PADX * 2) * U, H = Y(lv.rows) + (s.level === 1 ? 3.4 : 1.2) * U;
  let g = "";
  for (const o of levelSeats(s.level)) {
    if (o.id === id) continue;
    g += `<rect x="${X(o.x).toFixed(1)}" y="${Y(o.y).toFixed(1)}" width="${U * .8}" height="${U * .72}" rx="3" fill="${o.color}" fill-opacity="${o.sec === s.sec ? (taken[o.id] ? .45 : .28) : (taken[o.id] ? .22 : .12)}"/>`;
  }
  const r = routeFor(s);
  const d = r.pts.map((p, i) => (i ? "L" : "M") + X(p[0]).toFixed(1) + " " + Y(p[1]).toFixed(1)).join(" ");
  let extra = "";
  if (s.level === 1) {
    extra += `<path d="M${X(1.5)} ${2.4 * U} Q ${W / 2} ${.4 * U} ${X(lv.w - 1.5)} ${2.4 * U}" class="stg"/><text x="${W / 2}" y="${2.3 * U}" class="stt">ESCENARIO</text>`;
    lv.doors.forEach((d) => { extra += exitIcon(X(d.x) - 9, Y(d.y) - 9 + (d.kind === "entrada" ? 0 : 8), 18, d === r.door, d.kind);
      if (d.kind === "salida") extra += `<text x="${X(d.x)}" y="${Y(d.y) + 26}" class="drs">SALIDA</text>`; });
  } else {
    const ig = lv.ingreso;
    extra += `<text x="${W / 2}" y="${2.2 * U}" class="hint">↑ hacia el escenario</text>`;
    extra += `<rect x="${X(ig.x0)}" y="${Y(ig.y0)}" width="${(ig.x1 - ig.x0) * U}" height="${(ig.y1 - ig.y0) * 1.15 * U}" rx="10" class="ing"/>
      <text x="${X((ig.x0 + ig.x1) / 2)}" y="${Y((ig.y0 + ig.y1) / 2)}" class="drt">INGRESO</text><text x="${X((ig.x0 + ig.x1) / 2)}" y="${Y((ig.y0 + ig.y1) / 2) + 13}" class="drs">NIVEL 2</text>`;
  }
  return `<svg viewBox="0 0 ${W} ${H}" class="minimap" role="img" aria-label="Ruta hasta ${seatLabel(s)}">
<defs><radialGradient id="mmglow"><stop offset="0" stop-color="#ffe9b8" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9b8" stop-opacity="0"/></radialGradient></defs>
<style>.minimap .s{fill:#ecc482;fill-opacity:.10}.minimap .tk{fill-opacity:.28}
.minimap .stg{fill:none;stroke:#ecc482;stroke-width:3;stroke-linecap:round}.minimap .stt{fill:#ecc482;font:700 10px Cinzel,serif;text-anchor:middle;letter-spacing:3px}
.minimap .hint{fill:#d6b8a6;font:600 10px Montserrat,sans-serif;text-anchor:middle}
.minimap .rt{fill:none;stroke:#7fd6a5;stroke-width:3.5;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:7 6}
.minimap .me{fill:#7fd6a5;stroke:#fff;stroke-width:2}.minimap .dr{fill:#ecc482;fill-opacity:.35}.minimap .dr.on{fill:#7fd6a5;fill-opacity:1}
.minimap .exit rect{fill:#3f9d6b}.minimap .exit.salida rect{fill:#8a8fa6;opacity:.55}
.minimap .ing{fill:#7fd6a5;fill-opacity:.12;stroke:#7fd6a5;stroke-width:1.5}
.minimap .drt{fill:#f8ecdc;font:700 10px Montserrat,sans-serif;text-anchor:middle}.minimap .drs{fill:#d6b8a6;font:600 9px Montserrat,sans-serif;text-anchor:middle}
@media (prefers-reduced-motion:no-preference){.minimap .rt{animation:mmdash 1.2s linear infinite}@keyframes mmdash{to{stroke-dashoffset:-13}}}</style>
<text x="${W - U}" y="${1.3 * U}" class="hint" style="text-anchor:end;fill:#ecc482;font-weight:700">NIVEL ${s.level}</text>
${extra}${g}
<path d="${d}" class="rt"/>
<circle cx="${X(s.x) + U * .4}" cy="${Y(s.y) + U * .36}" r="${U * 1.6}" fill="url(#mmglow)"/>
<rect x="${X(s.x) - 2}" y="${Y(s.y) - 2}" width="${U * .8 + 4}" height="${U * .72 + 4}" rx="4" class="me"/>
</svg>`;
}
