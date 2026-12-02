import { describe, expect, it } from "vitest";
import {
  nettoyerChaine,
  nettoyerEvenement,
  nettoyerFil,
  nettoyerUrl,
  sansIntegrationsDeVisite,
} from "@/lib/observability";

const PHOTO = "data:image/jpeg;base64," + "A".repeat(500);

describe("nettoyerChaine", () => {
  it("retire une photo encodée, une URL signée, une adresse e-mail", () => {
    const texte = `échec ${PHOTO} sur https://cdn.exemple.fr/o/abc.png?X-Amz-Signature=deadbeef pour jean@exemple.fr`;
    const propre = nettoyerChaine(texte);
    expect(propre).not.toContain("base64");
    expect(propre).not.toContain("Signature");
    expect(propre).not.toContain("jean@");
    expect(propre).toContain("https://cdn.exemple.fr/o/abc.png");
  });

  it("laisse lisibles un chemin de pile et une version de paquet", () => {
    const pile = "at x (/app/node_modules/.pnpm/@sentry+nextjs@10.78.0/node_modules/a.js:1:2)";
    expect(nettoyerChaine(pile)).toBe(pile);
  });
});

describe("nettoyerUrl", () => {
  it("garde le chemin, retire requête, fragment et identifiants", () => {
    expect(nettoyerUrl("https://u:p@trait-de-famille.fr/merci?session_id=cs_123#x")).toBe(
      "https://trait-de-famille.fr/merci",
    );
    expect(nettoyerUrl("/apercu?photo=1")).toBe("/apercu");
    expect(nettoyerUrl("blob:https://trait-de-famille.fr/1234")).toBe("[filtré]");
  });
});

describe("nettoyerEvenement", () => {
  it("ne laisse ni cookie, ni en-tête, ni corps, ni requête, ni utilisateur, ni variable locale", () => {
    const evenement = nettoyerEvenement({
      request: {
        url: "https://trait-de-famille.fr/api/generate?sig=abc",
        query_string: "sig=abc",
        cookies: { tdf_visiteur: "xyz" },
        headers: { cookie: "tdf_visiteur=xyz", referer: "https://trait-de-famille.fr/creer?a=1" },
        data: { photo: PHOTO },
        method: "POST",
      },
      user: { ip_address: "203.0.113.9" },
      breadcrumbs: [
        { category: "console", message: `[litellm] 400 ${PHOTO}` },
        { category: "fetch", data: { url: "/api/checkout/verify?session_id=cs_1" } },
        { category: "navigation", data: { from: "/merci?session_id=cs_1", to: "/mes-coloriages?x=1" } },
      ],
      exception: {
        values: [{ value: `boom ${PHOTO}`, stacktrace: { frames: [{ vars: { bytes: PHOTO } }] } }],
      },
    });
    const brut = JSON.stringify(evenement);
    for (const interdit of ["cookie", "tdf_visiteur", "referer", "203.0.113.9", "ip_address", "base64", "?", "session_id", "vars", "headers"]) {
      expect(brut, interdit).not.toContain(interdit);
    }
    expect(evenement.request?.url).toBe("https://trait-de-famille.fr/api/generate");
    expect(evenement.request?.method).toBe("POST");
    expect(evenement.breadcrumbs).toHaveLength(2);
  });

  it("refuse les fils d'Ariane de console au moment où ils sont pris", () => {
    expect(nettoyerFil({ category: "console", message: "x" })).toBeNull();
    expect(nettoyerFil({ category: "fetch", data: { url: "/a?b=c" } })?.data?.url).toBe("/a");
  });
});

describe("fils HTTP du SDK et e-mails accentués", () => {
  it("retire http.query et http.fragment d'un fil au format du SDK", () => {
    const fil = nettoyerFil({
      category: "http",
      data: {
        url: "https://cdn.exemple.fr/o/abc.png",
        "http.method": "GET",
        "http.query": "X-Amz-Signature=deadbeef",
        "http.fragment": "access_token=zz",
      },
    });
    const brut = JSON.stringify(fil);
    expect(brut).not.toContain("Signature");
    expect(brut).not.toContain("access_token");
    expect(fil?.data?.["http.method"]).toBe("GET");

    const evenement = nettoyerEvenement({
      breadcrumbs: [{ category: "fetch", data: { url: "/x", "http.query": "sig=abc" } }],
    });
    expect(JSON.stringify(evenement)).not.toContain("sig=abc");
  });

  it("retire une adresse e-mail accentuée en entier", () => {
    expect(nettoyerChaine("refusé pour élodie.martin@orange.fr")).toBe("refusé pour [filtré]");
    expect(nettoyerChaine("contact@société.fr".normalize("NFD"))).toBe("[filtré]");
  });
});

describe("chaînes très longues", () => {
  it("coupe avant les expressions régulières, sans figer le serveur", () => {
    const debut = Date.now();
    const propre = nettoyerChaine("/".repeat(64_000) + "a.".repeat(32_000));
    expect(Date.now() - debut).toBeLessThan(200);
    expect(propre.length).toBeLessThan(2100);
    expect(propre.endsWith("…[tronqué]")).toBe(true);
  });
});

describe("intégrations du navigateur", () => {
  it("retire la session par page vue et la mesure de navigation, garde le reste", () => {
    const noms = ["InboundFilters", "BrowserSession", "GlobalHandlers", "BrowserTracing", "Dedupe"];
    const gardees = sansIntegrationsDeVisite(noms.map((name) => ({ name }))).map((i) => i.name);
    expect(gardees).toEqual(["InboundFilters", "GlobalHandlers", "Dedupe"]);
  });
});
