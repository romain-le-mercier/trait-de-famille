import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

/**
 * Tests unitaires et d'intégration locaux : rien ne sort de la machine (le
 * « GlitchTip » des tests est un faux serveur sur 127.0.0.1). Chaque fichier
 * tourne dans son propre processus, parce que le SDK Sentry ne s'initialise
 * qu'une fois par processus.
 */
export default defineConfig({
  // Le tsconfig de Next garde le JSX (`preserve`) : les tests de composant
  // (T-031) le compilent eux-mêmes, en runtime automatique.
  oxc: { jsx: { runtime: "automatic" } },
  test: {
    include: ["tests/**/*.test.ts"],
    environment: "node",
    pool: "forks",
  },
  resolve: {
    alias: { "@": path.resolve(path.dirname(fileURLToPath(import.meta.url)), "src") },
  },
});
