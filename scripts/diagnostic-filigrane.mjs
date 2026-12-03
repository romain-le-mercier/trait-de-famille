// T-025 — contrôle du FILIGRANE réel, pas du système.
//
// À ne pas confondre avec scripts/diagnostic-texte-svg.mjs (T-003), qui décrit le
// système : un <text> seul, rendu ou non selon les polices installées. Celui-ci
// passe une page blanche 3508×2337 (format du plan) dans le vrai
// construireApercu (src/lib/server/filigrane.ts) et imprime la part de pixels
// que le filigrane a colorés, avec le nombre de polices système vues.
//
//   node scripts/diagnostic-filigrane.mjs
//
// Attendu depuis T-025 : ≈ 41 % partout, avec ou sans police (le mot est un
// tracé). ≈ 30 % ⇒ seules les bandes se dessinent, le mot a disparu.
// « polices » = fichiers de police sur le disque (même comptage que
// diagnostic-texte-svg.mjs, comparable à la mesure T-003), pas ce que fontconfig voit.
// Le script lit src/lib/server/filigrane.ts, le source du commit déployé, pas le bundle .next.
// Aucun réseau, aucune écriture, aucun appel payant. Node ≥ 22.13 (lit le .ts).
import { register, stripTypeScriptTypes } from "node:module";
import { existsSync, readdirSync, realpathSync, statSync } from "node:fs";

if (typeof stripTypeScriptTypes !== "function") {
  console.error("Node ≥ 22.13 requis (module.stripTypeScriptTypes).");
  process.exit(2);
}

// Lire src/lib/server/*.ts tel quel : imports relatifs sans extension → .ts,
// types retirés au chargement. Rien n'est compilé ni écrit sur le disque.
register(
  "data:text/javascript," +
    encodeURIComponent(`
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { stripTypeScriptTypes } from "node:module";
export async function resolve(spec, ctx, next) {
  if (spec.startsWith(".") && ctx.parentURL?.endsWith(".ts") && !/\\.[cm]?[jt]s$/.test(spec)) {
    const url = new URL(spec + ".ts", ctx.parentURL);
    if (existsSync(fileURLToPath(url))) return { url: url.href, shortCircuit: true };
  }
  return next(spec, ctx);
}
export async function load(url, ctx, next) {
  if (url.endsWith(".ts")) {
    const source = stripTypeScriptTypes(readFileSync(fileURLToPath(url), "utf8"));
    return { format: "module", source, shortCircuit: true };
  }
  return next(url, ctx);
}`),
);

const { default: sharp } = await import("sharp");
const { construireApercu } = await import(
  new URL("../src/lib/server/filigrane.ts", import.meta.url).href
);

const page = await sharp({
  create: { width: 3508, height: 2337, channels: 3, background: "#ffffff" },
})
  .png()
  .toBuffer();

const apercu = await construireApercu(page);
const { data, info } = await sharp(apercu.data)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

let colores = 0;
for (let i = 0; i < data.length; i += info.channels) {
  if (data[i] < 250 || data[i + 1] < 250 || data[i + 2] < 250) colores += 1;
}

// Même comptage que diagnostic-texte-svg.mjs : fichiers réels, liens résolus.
const fichiers = new Set();
for (const dir of ["/usr/share/fonts", "/usr/local/share/fonts"]) {
  if (!existsSync(dir)) continue;
  for (const f of readdirSync(dir, { recursive: true })) {
    if (!/\.(ttf|otf|ttc|pfb)$/i.test(String(f))) continue;
    try {
      const reel = realpathSync(`${dir}/${f}`);
      if (statSync(reel).isFile()) fichiers.add(reel);
    } catch {}
  }
}

console.log(
  JSON.stringify({
    node: process.versions.node,
    rsvg: sharp.versions.rsvg ?? null,
    polices: fichiers.size,
    apercu: `${info.width}×${info.height}`,
    couverture: `${((100 * colores) / (info.width * info.height)).toFixed(2)} %`,
  }),
);
