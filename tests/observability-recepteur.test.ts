import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import * as Sentry from "@sentry/nextjs";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { MESSAGE_DEMARRAGE, demarrerServeur } from "@/lib/observability";
import { demarrerRecepteur } from "./recepteur";

/**
 * Le SDK réel, pointé sur un faux GlitchTip local : ce qui est vérifié ici est
 * l'enveloppe telle qu'elle partirait sur le réseau, pas un objet en mémoire.
 */
const CLE = "clepublique0123456789abcdef";
const PHOTO_B64 = "Zm9yZXZlcnBob3Rv".repeat(40);
const PHOTO = `data:image/jpeg;base64,${PHOTO_B64}`;
const URL_SIGNEE = "https://stockage.exemple.fr/oeuvres/abc.png?X-Amz-Signature=signaturesecrete";

let recepteur: Awaited<ReturnType<typeof demarrerRecepteur>>;
const sorties: string[] = [];

beforeAll(async () => {
  recepteur = await demarrerRecepteur();
  process.env.NEXT_PUBLIC_GLITCHTIP_DSN = `http://${CLE}@127.0.0.1:${recepteur.port}/1`;
  // Sans release, le SDK jette les sessions de lui-même : le test des
  // sessions ne prouverait rien. Coolify pose SOURCE_COMMIT en production.
  process.env.SOURCE_COMMIT = "commit-de-test";
  // Tout ce que le processus imprime pendant le test, pour y chercher le DSN.
  for (const nom of ["log", "info", "warn", "error", "debug"] as const) {
    vi.spyOn(console, nom).mockImplementation((...args: unknown[]) => {
      sorties.push(args.map(String).join(" "));
    });
  }
  const ecrire = (flux: NodeJS.WriteStream) => {
    const original = flux.write.bind(flux);
    vi.spyOn(flux, "write").mockImplementation(((morceau: unknown, ...reste: unknown[]) => {
      sorties.push(String(morceau));
      return (original as (...a: unknown[]) => boolean)(morceau, ...reste);
    }) as typeof flux.write);
  };
  ecrire(process.stdout);
  ecrire(process.stderr);
});

afterAll(() => recepteur.fermer());

describe("avec un récepteur local", () => {
  it("la sonde « démarrage » arrive une fois, même si register est rappelé", async () => {
    expect(demarrerServeur(Sentry)).toBe("actif");
    expect(demarrerServeur(Sentry)).toBe("déjà actif");
    await Sentry.flush(5000);
    const sondes = recepteur
      .evenements()
      .filter((e) => JSON.stringify(e.message ?? e.logentry ?? "").includes(MESSAGE_DEMARRAGE));
    expect(sondes).toHaveLength(1);
    expect(sondes[0].level).toBe("info");
  });

  it("une erreur de génération arrive, sans photo, URL signée, cookie, en-tête, requête ni IP", async () => {
    const avant = recepteur.evenements().length;

    // Ce que le serveur aurait journalisé, et ce qu'un appel sortant aurait laissé.
    console.error("[litellm] 400", PHOTO);
    Sentry.addBreadcrumb({ category: "http", data: { url: URL_SIGNEE, method: "GET" } });

    // Deux objets distincts : le SDK n'envoie pas deux fois la même erreur.
    const erreur = () => new Error(`Le moteur a refusé ${PHOTO} (source ${URL_SIGNEE})`);

    // 1. Erreur non rattrapée d'une route : ce que Next passe à onRequestError.
    Sentry.captureRequestError(
      erreur(),
      {
        path: "/api/generate?photoKey=empreinte&sig=abc",
        method: "POST",
        headers: {
          cookie: "tdf_visiteur=jetonvisiteur; authjs.session-token=jetonsession",
          referer: "https://trait-de-famille.fr/creer?utm_source=x",
          "x-forwarded-for": "203.0.113.9",
          "x-real-ip": "203.0.113.9",
          "user-agent": "Mozilla/5.0 test",
        },
      },
      { routerKind: "App Router", routePath: "/api/generate", routeType: "route" },
    );

    // 2. Erreur rattrapée par la route de génération (signaler, src/lib/server/signaler.ts).
    const { signaler } = await import("@/lib/server/signaler");
    signaler(erreur(), "generate");

    await Sentry.flush(5000);
    const erreurs = recepteur.evenements().slice(avant).filter((e) => "exception" in e);
    expect(erreurs.length).toBeGreaterThanOrEqual(2);

    /**
     * Les lignes de source citées autour de chaque cadre de pile sont celles
     * de ce fichier de test, qui écrit les valeurs interdites en clair : on
     * les retire avant de chercher. En production, ce sont des lignes de notre
     * code, jamais une donnée de requête.
     */
    const brut = recepteur.recues
      .map((r) => r.brut)
      .join("\n")
      .replace(/"(?:pre_context|post_context)":\[(?:"(?:[^"\\]|\\.)*",?)*\]/g, "")
      .replace(/"context_line":"(?:[^"\\]|\\.)*"/g, "");
    const interdits = [
      PHOTO_B64.slice(0, 40),
      "base64",
      "signaturesecrete",
      "X-Amz-Signature",
      "jetonvisiteur",
      "jetonsession",
      "tdf_visiteur",
      "cookie",
      "referer",
      "x-forwarded-for",
      "x-real-ip",
      "user-agent",
      "203.0.113.9",
      "ip_address",
      "photoKey",
      "sig=abc",
      "utm_source",
      '"headers"',
      '"query_string"',
    ];
    for (const interdit of interdits) {
      expect(brut.toLowerCase(), interdit).not.toContain(interdit.toLowerCase());
    }
    // L'erreur reste lisible : on corrige ce qu'on peut lire.
    expect(brut).toContain("Le moteur a refusé");
    expect(brut).toContain('"zone":"generate"');
  });

  it("des requêtes servies sans erreur n'envoient ni session ni client report", async () => {
    const site = createServer((_req, res) => res.end("ok"));
    await new Promise<void>((ok) => site.listen(0, "127.0.0.1", ok));
    const { port } = site.address() as AddressInfo;
    for (let i = 0; i < 3; i++) await (await fetch(`http://127.0.0.1:${port}/`)).text();
    await new Promise<void>((ok) => site.close(() => ok()));
    // Le décompte des sessions part au flush (sinon toutes les 60 s).
    await Sentry.flush(5000);
    const sessions = recepteur.recues.flatMap((e) =>
      e.elements.filter((x) => ["sessions", "session", "client_report"].includes(String(x.type))),
    );
    expect(JSON.stringify(sessions)).toBe("[]");
  });

  it("le DSN ne s'imprime nulle part (journaux, stdout, stderr)", () => {
    const tout = sorties.join("\n");
    expect(tout).toContain("GlitchTip actif");
    expect(tout).not.toContain(CLE);
    expect(tout).not.toContain(`127.0.0.1:${recepteur.port}`);
  });
});
