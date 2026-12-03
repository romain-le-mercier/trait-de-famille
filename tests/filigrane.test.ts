import sharp from "sharp";
import { expect, it } from "vitest";
import { construireApercu, motif } from "@/lib/server/filigrane";

// T-025 : le mot du filigrane est un tracé, il ne dépend plus des polices du
// système. Sur une page blanche au format du plan, bandes + mot couvrent
// ≈ 41,7 % ; bandes seules ≈ 30,4 %. Sous 40 %, le mot a disparu.
//
// La couverture seule ne suffit pas : sur une machine qui a des polices, un
// <text> se dessine aussi (41,72 %) et passerait, alors qu'il est vide en
// production. D'où la garde sur le SVG lui-même, vraie partout.
it("le mot est un tracé, jamais du texte qui dépend des polices", () => {
  const svg = motif(1400, 933).toString("utf8");
  expect(svg).not.toMatch(/<text\b/);
  expect(svg).not.toMatch(/font-family|@font-face/);
  expect(svg).toContain('<path id="mot" d="M');
  expect(svg).toContain('href="#mot"');
});

it("le filigrane couvre au moins 40 % d'une page blanche", async () => {
  const page = await sharp({
    create: { width: 3508, height: 2337, channels: 3, background: "#ffffff" },
  })
    .png()
    .toBuffer();

  const apercu = await construireApercu(page);
  expect(apercu.mimeType).toBe("image/webp");

  const { data, info } = await sharp(apercu.data)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  expect([info.width, info.height]).toEqual([1400, 933]);

  let colores = 0;
  for (let i = 0; i < data.length; i += info.channels) {
    if (data[i] < 250 || data[i + 1] < 250 || data[i + 2] < 250) colores += 1;
  }
  expect(colores / (info.width * info.height)).toBeGreaterThanOrEqual(0.4);
});
