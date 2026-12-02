import http from "node:http";
import https from "node:https";
import * as Sentry from "@sentry/nextjs";
import { afterAll, expect, it, vi } from "vitest";
import { demarrerServeur } from "@/lib/observability";
import { demarrerRecepteur } from "./recepteur";

it("sans DSN : SDK non initialisé, aucune requête sortante", async () => {
  delete process.env.NEXT_PUBLIC_GLITCHTIP_DSN;
  const recepteur = await demarrerRecepteur();
  afterAll(() => recepteur.fermer());
  const httpSpy = vi.spyOn(http, "request");
  const httpsSpy = vi.spyOn(https, "request");
  const fetchSpy = vi.spyOn(globalThis, "fetch");

  expect(demarrerServeur(Sentry)).toBe("inactif");
  expect(Sentry.getClient()).toBeUndefined();

  Sentry.captureException(new Error("boom"));
  Sentry.captureMessage("démarrage");
  await Sentry.flush(500);

  expect(httpSpy).not.toHaveBeenCalled();
  expect(httpsSpy).not.toHaveBeenCalled();
  expect(fetchSpy).not.toHaveBeenCalled();
  expect(recepteur.recues).toHaveLength(0);
});

it("DSN mal formé : traité comme absent, et sa valeur n'est pas imprimée", () => {
  process.env.NEXT_PUBLIC_GLITCHTIP_DSN = "pas-un-dsn-clesecrete";
  const log = vi.spyOn(console, "log").mockImplementation(() => {});
  expect(demarrerServeur(Sentry)).toBe("inactif");
  expect(Sentry.getClient()).toBeUndefined();
  expect(JSON.stringify(log.mock.calls)).not.toContain("clesecrete");
  expect(JSON.stringify(log.mock.calls)).toContain("mal formé");
});
