/**
 * T-055 — pas de paiement sans l'accord exprès sur la rétractation, et la date
 * de cet accord se retrouve avec l'achat.
 *
 * Les vraies routes ; Stripe et la session sont simulés. La partie « avec
 * l'achat » exige une base jetable (voir credits-remboursement.test.ts pour la
 * monter) désignée par TEST_DATABASE_URL ; sans elle, elle est sautée.
 */
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ACCORD_RETRACTATION } from "@/lib/retractation";

const URL_BASE = process.env.TEST_DATABASE_URL;
if (URL_BASE) process.env.DATABASE_URL = URL_BASE;

const COMPTE = "t055-compte";
const SESSION = "cs_test_t055";

const stripe = vi.hoisted(() => ({
  create: vi.fn(),
  retrieve: vi.fn(),
  constructEventAsync: vi.fn(),
}));
vi.mock("stripe", () => ({
  default: class {
    checkout = { sessions: { create: stripe.create, retrieve: stripe.retrieve } };
    webhooks = { constructEventAsync: stripe.constructEventAsync };
  },
}));
vi.mock("@/auth", () => ({
  authConfigured: true,
  auth: async () => ({ user: { id: COMPTE } }),
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));
vi.mock("@/lib/store", () => ({
  useAccount: () => ({ loaded: true, signedIn: true, credits: 0 }),
  useAppStore: () => false,
  dessinEnAttente: () => false,
}));

function poster(corps: unknown) {
  return new Request("http://local/api", {
    method: "POST",
    headers: { "Content-Type": "application/json", "stripe-signature": "s" },
    body: JSON.stringify(corps),
  });
}

async function ouvrir(corps: unknown) {
  const { POST } = await import("@/app/api/checkout/route");
  return POST(poster(corps));
}

beforeEach(() => {
  vi.clearAllMocks();
  process.env.STRIPE_SECRET_KEY = "sk_test_factice";
  process.env.STRIPE_WEBHOOK_SECRET = "whsec_factice";
  stripe.create.mockResolvedValue({ url: "https://stripe.test/payer" });
});

describe("T-055 ouverture du paiement", () => {
  it.each([undefined, false, null, "true", 1, "on", {}])(
    "sans accord exprès (%j) : 400 et Stripe n'est jamais appelé",
    async (accordRetractation) => {
      const res = await ouvrir({ packId: "solo", accordRetractation });
      expect(res.status).toBe(400);
      expect((await res.json()).url).toBeUndefined();
      expect(stripe.create).not.toHaveBeenCalled();
    },
  );

  it("avec accord : le paiement s'ouvre, daté par le serveur", async () => {
    const avant = Date.now();
    const res = await ouvrir({
      packId: "solo",
      accordRetractation: true,
      accordRetractationLe: "2001-01-01T00:00:00.000Z",
    });
    expect(res.status).toBe(200);
    expect((await res.json()).url).toBe("https://stripe.test/payer");
    const date = Date.parse(stripe.create.mock.calls[0][0].metadata.accordRetractationLe);
    expect(date).toBeGreaterThanOrEqual(avant);
    expect(date).toBeLessThanOrEqual(Date.now());
  });

  it("la case s'affiche décochée et le bouton de paiement est inactif", async () => {
    const { PaywallFlow } = await import("@/app/debloquer/PaywallFlow");
    const html = renderToStaticMarkup(createElement(PaywallFlow));
    expect(html).toContain(ACCORD_RETRACTATION);
    const caseAccord = html.match(/<input[^>]*type="checkbox"[^>]*>/)?.[0];
    expect(caseAccord).toBeDefined();
    expect(caseAccord).not.toMatch(/checked/);
    expect(html).toMatch(/<button[^>]*disabled=""[^>]*aria-describedby="accord-requis"/);
  });
});

describe.skipIf(!URL_BASE)("T-055 accord gardé avec l'achat", () => {
  let pool: import("pg").Pool;

  beforeAll(async () => {
    pool = (await import("@/lib/server/pool")).getPool();
  });
  beforeEach(async () => {
    await pool.query("DELETE FROM accounts WHERE id = $1", [COMPTE]);
  });
  afterAll(async () => {
    await pool.query("DELETE FROM accounts WHERE id = $1", [COMPTE]);
    await pool.end();
  });

  /** Ouvre un paiement accepté, puis rend la session payée telle que Stripe la renvoie. */
  async function sessionPayee() {
    await ouvrir({ packId: "pack3", accordRetractation: true });
    return {
      id: SESSION,
      payment_status: "paid",
      amount_total: 699,
      metadata: stripe.create.mock.calls[0][0].metadata as Record<string, string>,
    };
  }

  async function verifier() {
    const { POST } = await import("@/app/api/checkout/verify/route");
    return POST(poster({ sessionId: SESSION }));
  }

  async function webhook(checkout: unknown) {
    stripe.constructEventAsync.mockResolvedValue({
      type: "checkout.session.completed",
      data: { object: checkout },
    });
    const { POST } = await import("@/app/api/stripe/webhook/route");
    return POST(poster({}));
  }

  async function achats() {
    const r = await pool.query<{ accord: Date | null; credits: number }>(
      `SELECT p.accord_retractation_le AS accord, a.credits
         FROM purchases p JOIN accounts a ON a.id = p.account_id
        WHERE p.stripe_session_id = $1`,
      [SESSION],
    );
    return r.rows;
  }

  it.each(["retour", "webhook"])("arrivée par le %s d'abord : la date est en base", async (premier) => {
    const payee = await sessionPayee();
    stripe.retrieve.mockResolvedValue(payee);
    const etapes = [verifier, () => webhook(payee)];
    if (premier === "webhook") etapes.reverse();
    for (const etape of etapes) expect((await etape()).status).toBe(200);

    const lignes = await achats();
    expect(lignes).toHaveLength(1);
    expect(lignes[0].accord?.toISOString()).toBe(payee.metadata.accordRetractationLe);
    expect(lignes[0].credits).toBe(3);
  });

  it.each([undefined, "illisible"])(
    "session ouverte avant la case (%j) : créditée quand même, sans date",
    async (valeur) => {
      const payee = await sessionPayee();
      const { accordRetractationLe: _retiree, ...reste } = payee.metadata;
      void _retiree;
      const metadata = valeur ? { ...reste, accordRetractationLe: valeur } : reste;
      expect((await webhook({ ...payee, metadata })).status).toBe(200);
      expect(await achats()).toEqual([{ accord: null, credits: 3 }]);
    },
  );
});
