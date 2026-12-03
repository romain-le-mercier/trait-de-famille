// T-025 — Convertit le mot du filigrane en tracés SVG, une fois pour toutes.
//
//   node scripts/generer-trace-filigrane.mjs
//
// Lit la police versionnée (assets/polices/DejaVuSans-Bold.ttf, licence à côté)
// et réécrit src/lib/server/filigrane-trace.ts : le contour de la chaîne
// « APERÇU · TRAIT DE FAMILLE · » ×3, en unités de la police, ligne de base à
// y = 0, prêt à être posé par un <path> que librsvg dessine sans aucune police
// installée. À relancer seulement si MOT change dans filigrane.ts.
//
// Lecteur TrueType minimal (cmap 4, hmtx, glyf simples et composés, kern 0) :
// la chaîne est fixe, pas besoin d'une bibliothèque de mise en page.
// Aucun réseau. Une seule écriture : le fichier .ts généré.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const racine = join(dirname(fileURLToPath(import.meta.url)), "..");
const POLICE = join(racine, "assets/polices/DejaVuSans-Bold.ttf");
const SORTIE = join(racine, "src/lib/server/filigrane-trace.ts");

// Doit rester identique à MOT dans src/lib/server/filigrane.ts : sinon filigrane.ts
// lève une erreur au chargement plutôt que de servir un ancien mot.
const MOT = "APERÇU · TRAIT DE FAMILLE";
const CHAINE = `${MOT} · `.repeat(3);

const b = readFileSync(POLICE);
const tables = {};
for (let i = 0, n = b.readUInt16BE(4); i < n; i += 1) {
  const o = 12 + 16 * i;
  tables[b.toString("latin1", o, o + 4)] = b.readUInt32BE(o + 8);
}

const unitesParEm = b.readUInt16BE(tables.head + 18);
const formatLoca = b.readInt16BE(tables.head + 50);
const nbMetriques = b.readUInt16BE(tables.hhea + 34);

function avance(g) {
  const i = Math.min(g, nbMetriques - 1);
  return b.readUInt16BE(tables.hmtx + 4 * i);
}

// cmap : sous-table format 4 (Unicode BMP).
function sousTableCmap() {
  const t = tables.cmap;
  for (let i = 0, n = b.readUInt16BE(t + 2); i < n; i += 1) {
    const plateforme = b.readUInt16BE(t + 4 + 8 * i);
    const encodage = b.readUInt16BE(t + 6 + 8 * i);
    const o = t + b.readUInt32BE(t + 8 + 8 * i);
    if (b.readUInt16BE(o) === 4 && ((plateforme === 3 && encodage === 1) || plateforme === 0)) return o;
  }
  throw new Error("Pas de cmap format 4 dans la police.");
}
const cmap = sousTableCmap();
function glyphe(car) {
  const code = car.codePointAt(0);
  const segX2 = b.readUInt16BE(cmap + 6);
  const fins = cmap + 14;
  const debuts = fins + segX2 + 2;
  const deltas = debuts + segX2;
  const decalages = deltas + segX2;
  for (let s = 0; s < segX2; s += 2) {
    if (code > b.readUInt16BE(fins + s)) continue;
    if (code < b.readUInt16BE(debuts + s)) break;
    const delta = b.readInt16BE(deltas + s);
    const dec = b.readUInt16BE(decalages + s);
    if (dec === 0) return (code + delta) & 0xffff;
    const g = b.readUInt16BE(decalages + s + dec + 2 * (code - b.readUInt16BE(debuts + s)));
    return g === 0 ? 0 : (g + delta) & 0xffff;
  }
  return 0;
}

function plage(g) {
  if (formatLoca === 0) {
    return [2 * b.readUInt16BE(tables.loca + 2 * g), 2 * b.readUInt16BE(tables.loca + 2 * g + 2)];
  }
  return [b.readUInt32BE(tables.loca + 4 * g), b.readUInt32BE(tables.loca + 4 * g + 4)];
}

/** Contours d'un glyphe : listes de points {x, y, sur}, en unités de la police. */
function contours(g) {
  const [debut, fin] = plage(g);
  if (debut === fin) return [];
  const o = tables.glyf + debut;
  const nb = b.readInt16BE(o);
  if (nb < 0) return composes(o + 10);

  const finsContours = [];
  for (let i = 0; i < nb; i += 1) finsContours.push(b.readUInt16BE(o + 10 + 2 * i));
  const nbPoints = finsContours[nb - 1] + 1;
  let p = o + 10 + 2 * nb;
  p += 2 + b.readUInt16BE(p); // instructions
  const drapeaux = [];
  while (drapeaux.length < nbPoints) {
    const d = b[p++];
    drapeaux.push(d);
    if (d & 8) for (let r = b[p++]; r > 0; r -= 1) drapeaux.push(d);
  }
  const lire = (court, meme) => {
    const xs = [];
    let v = 0;
    for (const d of drapeaux) {
      if (d & court) v += d & meme ? b[p++] : -b[p++];
      else if (!(d & meme)) { v += b.readInt16BE(p); p += 2; }
      xs.push(v);
    }
    return xs;
  };
  const xs = lire(2, 16);
  const ys = lire(4, 32);
  const res = [];
  let i0 = 0;
  for (const f of finsContours) {
    const c = [];
    for (let i = i0; i <= f; i += 1) c.push({ x: xs[i], y: ys[i], sur: (drapeaux[i] & 1) === 1 });
    res.push(c);
    i0 = f + 1;
  }
  return res;
}

function composes(p) {
  const res = [];
  for (;;) {
    const d = b.readUInt16BE(p);
    const g = b.readUInt16BE(p + 2);
    p += 4;
    let dx, dy;
    if (d & 1) { dx = b.readInt16BE(p); dy = b.readInt16BE(p + 2); p += 4; }
    else { dx = b.readInt8(p); dy = b.readInt8(p + 1); p += 2; }
    if (!(d & 2)) throw new Error("Glyphe composé par points d'ancrage : non géré.");
    let [a, bb, c, dd] = [1, 0, 0, 1];
    const f214 = (q) => b.readInt16BE(q) / 16384;
    if (d & 8) { a = dd = f214(p); p += 2; }
    else if (d & 0x40) { a = f214(p); dd = f214(p + 2); p += 4; }
    else if (d & 0x80) { a = f214(p); bb = f214(p + 2); c = f214(p + 4); dd = f214(p + 6); p += 8; }
    for (const cont of contours(g)) {
      res.push(cont.map((pt) => ({ x: a * pt.x + c * pt.y + dx, y: bb * pt.x + dd * pt.y + dy, sur: pt.sur })));
    }
    if (!(d & 0x20)) return res;
  }
}

// kern version 0, sous-table format 0 (paires horizontales).
const paires = new Map();
if (tables.kern !== undefined && b.readUInt16BE(tables.kern) === 0) {
  let o = tables.kern + 4;
  for (let t = 0, n = b.readUInt16BE(tables.kern + 2); t < n; t += 1) {
    const longueur = b.readUInt16BE(o + 2);
    const couverture = b.readUInt16BE(o + 4);
    if (couverture >> 8 === 0 && (couverture & 1) === 1) {
      for (let i = 0, np = b.readUInt16BE(o + 6); i < np; i += 1) {
        const q = o + 14 + 6 * i;
        paires.set(`${b.readUInt16BE(q)},${b.readUInt16BE(q + 2)}`, b.readInt16BE(q + 4));
      }
    }
    o += longueur;
  }
}

// Contour TrueType (B-splines quadratiques) → commandes SVG, y retourné (SVG descend).
const n = (v) => String(Math.round(v * 10) / 10);
function traceContour(c, dx) {
  const pt = (q) => `${n(q.x + dx)} ${n(-q.y)}`;
  const milieu = (p, q) => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, sur: true });
  let depart = c.findIndex((q) => q.sur);
  let pts;
  if (depart < 0) {
    pts = [milieu(c[c.length - 1], c[0]), ...c];
  } else {
    pts = [...c.slice(depart), ...c.slice(0, depart)];
  }
  let d = `M${pt(pts[0])}`;
  let controle = null;
  for (let i = 1; i <= pts.length; i += 1) {
    const q = pts[i % pts.length];
    if (q.sur) {
      d += controle ? `Q${pt(controle)} ${pt(q)}` : `L${pt(q)}`;
      controle = null;
    } else if (controle) {
      const m = milieu(controle, q);
      d += `Q${pt(controle)} ${pt(m)}`;
      controle = q;
    } else {
      controle = q;
    }
  }
  return `${d}Z`;
}

let x = 0;
let largeur = 0;
let d = "";
let precedent = null;
for (const car of CHAINE) {
  const g = glyphe(car);
  if (g === 0) throw new Error(`Caractère absent de la police : ${car}`);
  if (precedent !== null) x += paires.get(`${precedent},${g}`) ?? 0;
  for (const c of contours(g)) if (c.length) d += traceContour(c, x);
  x += avance(g);
  // Comme <text> sans xml:space, l'espace final ne compte pas dans le centrage.
  if (car.trim()) largeur = x;
  precedent = g;
}

writeFileSync(
  SORTIE,
  `// Généré par scripts/generer-trace-filigrane.mjs (T-025) — ne pas éditer à la main.\n` +
    `// Police : assets/polices/DejaVuSans-Bold.ttf (licence : assets/polices/LICENCE-DejaVu.txt).\n` +
    `\n` +
    `/** La chaîne tracée : \`\${MOT} · \` répété trois fois. */\n` +
    `export const CHAINE_TRACEE = ${JSON.stringify(CHAINE)};\n` +
    `\n` +
    `/** Unités de la police par em : la taille de police SVG vaut UNITES_PAR_EM unités. */\n` +
    `export const UNITES_PAR_EM = ${unitesParEm};\n` +
    `\n` +
    `/** Avance de la chaîne sans l'espace final, en unités de la police (sert au centrage). */\n` +
    `export const LARGEUR_TRACE = ${largeur};\n` +
    `\n` +
    `/** Contour de la chaîne, ligne de base à y = 0, début à x = 0, en unités de la police. */\n` +
    `export const TRACE_MOT =\n  ${JSON.stringify(d)};\n`,
);
console.log(JSON.stringify({ glyphes: [...CHAINE].length, paires: paires.size, largeur, octets: d.length }));
