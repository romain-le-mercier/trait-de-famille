import sharp from "sharp";
import { expect, it } from "vitest";
import { construireApercu } from "@/lib/server/filigrane";

// T-025 : le mot du filigrane est un tracé, il ne dépend plus des polices du
// système. Sur une page blanche au format du plan, bandes + mot couvrent
// ≈ 41,7 % ; bandes seules ≈ 30,4 %. Sous 40 %, le mot a disparu.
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
