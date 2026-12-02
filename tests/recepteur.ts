import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { gunzipSync } from "node:zlib";

/**
 * Faux serveur d'ingestion GlitchTip : garde chaque enveloppe reçue, brute
 * (pour y chercher une chaîne interdite) et découpée en éléments JSON.
 */
export type Enveloppe = { brut: string; elements: Record<string, unknown>[] };

export async function demarrerRecepteur() {
  const recues: Enveloppe[] = [];
  const serveur = createServer((req, res) => {
    const morceaux: Buffer[] = [];
    req.on("data", (m: Buffer) => morceaux.push(m));
    req.on("end", () => {
      let corps = Buffer.concat(morceaux);
      if (req.headers["content-encoding"] === "gzip") corps = gunzipSync(corps);
      const brut = corps.toString("utf8");
      const elements = brut
        .split("\n")
        .filter(Boolean)
        .map((ligne) => {
          try {
            return JSON.parse(ligne) as Record<string, unknown>;
          } catch {
            return { illisible: ligne };
          }
        });
      recues.push({ brut, elements });
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end("{}");
    });
  });
  await new Promise<void>((ok) => serveur.listen(0, "127.0.0.1", ok));
  const { port } = serveur.address() as AddressInfo;
  return {
    port,
    recues,
    /** Les événements (erreurs et messages), sans les en-têtes d'enveloppe. */
    evenements: () =>
      recues.flatMap((e) =>
        e.elements.filter((x) => "event_id" in x && ("exception" in x || "message" in x || "logentry" in x)),
      ),
    fermer: () => new Promise<void>((ok) => serveur.close(() => ok())),
  };
}
