#!/usr/bin/env node
// T-031 — lecture de l'A/B de l'encart « Créer » (plan 2×2 : accroche A/B × prix P/S).
//
//   node scripts/ab-encart.mjs --config <umami.json> [--domaine traitdefamille.fr] [--depuis 2026-12-06] [--json]
//   UMAMI_URL=… UMAMI_API_KEY=… UMAMI_WEBSITE_ID=… node scripts/ab-encart.mjs [--depuis …] [--json]
//
// <umami.json> a la forme de _pilotage/secrets/umami.json (url, api_key, auth, website_ids). La clé n'est
// jamais imprimée. Pour chaque événement de l'entonnoir, on demande à Umami la répartition de la
// propriété `variante` (API event-data/values), puis on somme par cellule et par facteur.
//
// Umami ne prouve pas que le trafic est humain : comparer les cellules entre elles, jamais en audience.
//
// Lecture : `taux` = creer-clique / encart-vu, les deux comptés sur l'encart seul. La cellule voyage ensuite
// dans l'URL (`?v=`) : photo-deposee, generation-reussie et paiement-reussi ne la portent que pour un parcours
// parti d'un clic sur l'encart. Chaque colonne se lit donc comme une étape après ce clic. Rien n'est stocké
// chez le visiteur : un parcours interrompu puis repris par une autre entrée perd sa cellule. À l'inverse, une
// URL `?v=` rouverte depuis l'historique ou partagée compte une étape sans clic dans la visite : bruit faible,
// a priori égal entre cellules, mais une colonne aval peut dépasser creer-clique.
import fs from "node:fs";
import { pathToFileURL } from "node:url";

export const VARIANTES = ["A-P", "A-S", "B-P", "B-S"];
export const EVENEMENTS = ["encart-vu", "creer-clique", "photo-deposee", "generation-reussie", "paiement-reussi"];
export const LECTURE =
  "photo-deposee, generation-reussie et paiement-reussi ne sont comptés que pour un parcours parti d'un clic sur " +
  "l'encart (cellule passée dans l'URL) : une étape après le clic. Un parcours repris par une autre entrée n'est pas compté ; " +
  "une URL ?v= rouverte ou partagée compte sans clic (bruit faible, égal entre cellules).";
export const FACTEURS = {
  "accroche A": ["A-P", "A-S"],
  "accroche B": ["B-P", "B-S"],
  "prix P": ["A-P", "B-P"],
  "prix S": ["A-S", "B-S"],
};

/**
 * `brut` : { evenement: [{ value, total }] } tel que rendu par Umami.
 * Rend { cellules: { "A-P": { "encart-vu": n, … , taux }, … }, facteurs: { "accroche A": { … } } }.
 * Les valeurs inconnues (cookie trafiqué, absence) sont ignorées.
 */
export function agreger(brut) {
  const cellules = Object.fromEntries(
    VARIANTES.map((v) => [v, Object.fromEntries(EVENEMENTS.map((e) => [e, 0]))]),
  );
  for (const e of EVENEMENTS) {
    for (const ligne of brut[e] ?? []) {
      if (cellules[ligne.value]) cellules[ligne.value][e] += Number(ligne.total) || 0;
    }
  }
  const avecTaux = (c) => ({ ...c, taux: c["encart-vu"] ? c["creer-clique"] / c["encart-vu"] : null });
  const facteurs = Object.fromEntries(
    Object.entries(FACTEURS).map(([nom, vs]) => [
      nom,
      avecTaux(Object.fromEntries(EVENEMENTS.map((e) => [e, vs.reduce((s, v) => s + cellules[v][e], 0)]))),
    ]),
  );
  return {
    cellules: Object.fromEntries(Object.entries(cellules).map(([v, c]) => [v, avecTaux(c)])),
    facteurs,
  };
}

export function tableau({ cellules, facteurs }) {
  const pct = (t) => (t === null ? "—" : `${(t * 100).toFixed(2)} %`);
  const ligne = (nom, c) => `| ${nom} | ${EVENEMENTS.map((e) => c[e]).join(" | ")} | ${pct(c.taux)} |`;
  const tete = `| | ${EVENEMENTS.join(" | ")} | clic / vu |\n|---|${EVENEMENTS.map(() => "---:").join("|")}|---:|`;
  return [
    "## Par facteur (chacun sur la moitié du trafic)",
    tete,
    ...Object.entries(facteurs).map(([n, c]) => ligne(n, c)),
    "",
    "## Par cellule",
    tete,
    ...Object.entries(cellules).map(([n, c]) => ligne(n, c)),
  ].join("\n");
}

function config(args) {
  const val = (nom) => {
    const i = args.indexOf(nom);
    return i >= 0 ? args[i + 1] : undefined;
  };
  const fichier = val("--config");
  if (fichier) {
    const c = JSON.parse(fs.readFileSync(fichier, "utf8"));
    const domaine = val("--domaine") ?? "traitdefamille.fr";
    const id = c.website_ids?.[domaine];
    if (!id) throw new Error(`Pas d'identifiant Umami pour ${domaine} dans ${fichier}.`);
    return { url: c.url, cle: c.api_key, auth: c.auth, id };
  }
  const { UMAMI_URL, UMAMI_API_KEY, UMAMI_WEBSITE_ID, UMAMI_AUTH } = process.env;
  if (!UMAMI_URL || !UMAMI_API_KEY || !UMAMI_WEBSITE_ID) {
    throw new Error("Donner --config <umami.json>, ou UMAMI_URL, UMAMI_API_KEY et UMAMI_WEBSITE_ID.");
  }
  return { url: UMAMI_URL, cle: UMAMI_API_KEY, auth: UMAMI_AUTH, id: UMAMI_WEBSITE_ID };
}

async function principal() {
  const args = process.argv.slice(2);
  const c = config(args);
  const i = args.indexOf("--depuis");
  const startAt = i >= 0 ? Date.parse(args[i + 1]) : Date.now() - 28 * 86400000;
  if (Number.isNaN(startAt)) throw new Error("--depuis : date ISO attendue.");
  const endAt = Date.now();
  const headers = c.auth === "bearer" ? { Authorization: `Bearer ${c.cle}` } : { "x-umami-api-key": c.cle };
  const base = c.url.replace(/\/$/, "");
  const brut = {};
  for (const e of EVENEMENTS) {
    const q = new URLSearchParams({ startAt: String(startAt), endAt: String(endAt), eventName: e, propertyName: "variante" });
    const r = await fetch(`${base}/api/websites/${c.id}/event-data/values?${q}`, { headers });
    if (!r.ok) throw new Error(`${e} → HTTP ${r.status} ${(await r.text()).slice(0, 120)}`);
    const lignes = await r.json();
    // Une réponse d'une autre forme (autre version d'Umami) doit casser, pas donner des zéros.
    if (!Array.isArray(lignes) || lignes.some((l) => !l || typeof l.value !== "string" || !Number.isFinite(Number(l.total)))) {
      throw new Error(`${e} → réponse inattendue d'Umami (attendu [{ value, total }]) : ${JSON.stringify(lignes).slice(0, 160)}`);
    }
    brut[e] = lignes;
  }
  const resultat = agreger(brut);
  if (args.includes("--json")) {
    console.log(JSON.stringify({ depuis: new Date(startAt).toISOString(), jusqua: new Date(endAt).toISOString(), ...resultat }, null, 2));
  } else {
    console.log(`# A/B encart « Créer » — ${new Date(startAt).toISOString().slice(0, 10)} → ${new Date(endAt).toISOString().slice(0, 10)}\n`);
    console.log(tableau(resultat));
    console.log("\nUmami ne prouve pas que le trafic est humain : comparer les cellules entre elles, jamais en audience.");
    console.log(LECTURE);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  principal().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
}
