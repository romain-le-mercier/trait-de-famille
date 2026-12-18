import { describe, expect, it } from "vitest";
import { THEMES } from "@/lib/coloriages/themes";

/**
 * T-042 : chaque fiche d'un hub rangé par familles apparaît une fois et une
 * seule. Un sujet ajouté au thème sans famille, ou un slug de famille qui ne
 * correspond plus à aucun sujet, casse ce test plutôt que la page.
 */
describe("familles des hubs", () => {
  for (const theme of THEMES.filter((t) => t.guide?.familles)) {
    it(`${theme.slug} : chaque sujet est dans une famille et une seule`, () => {
      const slugs = theme.sujets.map((sujet) => sujet.slug).sort();
      const ranges = theme.guide!.familles!.flatMap((famille) => famille.sujets);
      expect([...ranges].sort()).toEqual(slugs);
      expect(new Set(ranges).size).toBe(ranges.length);
    });

    it(`${theme.slug} : 4 à 6 familles, chacune avec un texte`, () => {
      const familles = theme.guide!.familles!;
      expect(familles.length).toBeGreaterThanOrEqual(4);
      expect(familles.length).toBeLessThanOrEqual(6);
      for (const famille of familles) {
        expect(famille.titre.trim()).not.toBe("");
        expect(famille.texte.trim()).not.toBe("");
      }
    });
  }
});
