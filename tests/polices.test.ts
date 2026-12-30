import { readFileSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

// Next remplace cet appel au build ; ici, la classe rendue porte le nom de la
// variable qu'elle déclare.
vi.mock("next/font/local", () => ({
  default: ({ variable }: { variable: string }) => ({ variable: `pose${variable}` }),
}));

// T-058 : `@theme` déclare ses polices sur `:root`. Une variable posée plus bas
// (sur <body>) y est invalide, et tout le site sort en police système sans la
// moindre erreur.
it("chaque police lue par @theme est posée sur <html>", async () => {
  const css = readFileSync(path.resolve("src/app/globals.css"), "utf8");
  const lues = [...css.matchAll(/--font-[\w-]+:\s*var\((--font-[\w-]+)\)/g)].map((m) => m[1]);
  expect(lues).toHaveLength(3);

  const { default: RootLayout } = await import("@/app/layout");
  const html = renderToStaticMarkup(createElement(RootLayout, null, "page"));
  const classes = html.match(/^<html[^>]*\sclass="([^"]*)"/)?.[1].split(" ") ?? [];
  for (const variable of lues) expect(classes).toContain(`pose${variable}`);
});
