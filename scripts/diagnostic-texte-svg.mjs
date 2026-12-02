// T-003 — cas isolé : un SVG <text> seul, composité par sharp comme le filigrane
// (src/lib/server/filigrane.ts), sur un fond blanc. Imprime la part de pixels
// que le texte a colorés, et le nombre de fichiers de police présents.
//
//   node scripts/diagnostic-texte-svg.mjs
//
// 0,00 % ⇒ le texte ne s'est pas dessiné, sans erreur. Aucun réseau, aucune écriture.
import sharp from "sharp";
import { existsSync, readdirSync, realpathSync, statSync } from "node:fs";
import { join } from "node:path";

const L = 800;
const H = 400;
const svg = Buffer.from(
  `<svg xmlns="http://www.w3.org/2000/svg" width="${L}" height="${H}">` +
    `<text x="20" y="220" font-family="system-ui, sans-serif" font-weight="700" ` +
    `font-size="72" fill="#7b61ff">APERÇU · TRAIT</text></svg>`,
);

const { data, info } = await sharp({
  create: { width: L, height: H, channels: 3, background: "#ffffff" },
})
  .composite([{ input: svg, top: 0, left: 0 }])
  .raw()
  .toBuffer({ resolveWithObject: true });

let colores = 0;
for (let i = 0; i < data.length; i += info.channels) {
  if (data[i] < 250 || data[i + 1] < 250 || data[i + 2] < 250) colores += 1;
}

// Fichiers de police réels (liens résolus et dédoublonnés) dans les dossiers par
// défaut de fontconfig. Indicatif : c'est la mesure en pixels qui fait foi.
const fichiers = new Set();
for (const dir of ["/usr/share/fonts", "/usr/local/share/fonts"]) {
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir, { recursive: true })) {
    if (!/\.(ttf|otf|ttc|pfb)$/i.test(String(f))) continue;
    try {
      const reel = realpathSync(join(dir, String(f)));
      if (statSync(reel).isFile()) fichiers.add(reel);
    } catch {}
  }
}
const polices = fichiers.size;

console.log(
  JSON.stringify({
    sharp: sharp.versions.sharp,
    libvips: sharp.versions.vips,
    rsvg: sharp.versions.rsvg ?? null,
    etcFonts: existsSync("/etc/fonts/fonts.conf"),
    usrShareFonts: existsSync("/usr/share/fonts"),
    polices,
    pixelsTexte: `${((100 * colores) / (L * H)).toFixed(2)} %`,
  }),
);
