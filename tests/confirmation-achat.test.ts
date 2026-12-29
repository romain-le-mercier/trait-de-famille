/**
 * T-056 — l'acheteur reçoit une confirmation de son achat, une seule fois, et
 * une panne d'envoi ne touche ni aux crédits ni à la livraison.
 *
 * Les vraies routes et le vrai envoi ; Stripe, la session et le réseau vers
 * Brevo sont simulés. La partie « après un paiement » exige une base jetable
 * (voir credits-remboursement.test.ts) désignée par TEST_DATABASE_URL.
 */
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { ACCORD_RETRACTATION } from "@/lib/retractation";

const URL_BASE = process.env.TEST_DATABASE_URL;
if (URL_BASE) process.env.DATABASE_URL = URL_BASE;

const COMPTE = "t056-compte";
const EMAIL = "acheteuse@exemple.test";
const SESSION = "cs_test_t056";
const ACCORD = "2026-12-29T13:03:00.000Z";

const stripe = vi.hoisted(() => ({ retrieve: vi.fn(), constructEventAsync: vi.fn() }));
vi.mock("stripe", () => ({
  default: class {
    checkout = { sessions: { retrieve: stripe.retrieve } };
    webhooks = { constructEventAsync: stripe.constructEventAsync };
  },
}));
vi.mock("@/auth", () => ({
  auth: async () => ({ user: { id: COMPTE, email: EMAIL } }),
}));
const captureException = vi.hoisted(() => vi.fn());
vi.mock("@sentry/nextjs", () => ({ captureException }));

const brevo = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();
const accepte = async () => Response.json({ messageId: "<1@test>" }, { status: 201 });
const refuse = (status: number, code: string) => async () =>
  Response.json({ code, message: `refus pour ${EMAIL}` }, { status });
const corps = (appel = 0) => JSON.parse(String(brevo.mock.calls[appel][1].body));

let journal: string[] = [];
beforeEach(() => {
  vi.clearAllMocks();
  brevo.mockReset().mockImplementation(accepte);
  vi.stubGlobal("fetch", brevo);
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_factice");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_factice");
  vi.stubEnv("BREVO_API_KEY", "cle-factice");
  vi.stubEnv("EMAIL_EXPEDITEUR", "Trait de Famille <bonjour@exemple.test>");
  journal = [];
  for (const niveau of ["log", "warn", "error"] as const) {
    vi.spyOn(console, niveau).mockImplementation((...args) => {
      journal.push(args.map(String).join(" "));
    });
  }
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("T-056 contenu du message", () => {
  const achat = {
    packId: "pack3",
    credits: 3,
    amount: 699,
    acheteLe: new Date("2026-12-29T13:05:00.000Z"),
    accordRetractationLe: new Date(ACCORD),
  };
  const rendre = async (partiel = {}) =>
    (await import("@/lib/server/confirmation")).messageDeConfirmation({ ...achat, ...partiel });

  it("porte l'achat, le prix, la date, le vendeur, l'accord daté et les CGV", async () => {
    const texte = (await rendre()).texte.replace(/[\u00a0\u202f]/g, " ");
    expect(texte).toContain("Achat : Pack 3 (3 coloriages)");
    expect(texte).toContain("Prix payé : 6,99 €");
    expect(texte).toContain("Date : 29 décembre 2026 à 14:05 (heure de Paris)");
    expect(texte).toContain("LM Phoenix, SAS au capital de 1 000 €, SIREN 892 345 604");
    expect(texte).toContain("contact@trait-de-famille.fr");
    expect(texte).toContain(ACCORD_RETRACTATION);
    expect(texte).toContain("donné le 29 décembre 2026 à 14:03 (heure de Paris)");
    expect(texte).toMatch(/https?:\/\/\S+\/cgv\n/);
  });

  it("sans date d'accord, ne parle pas de rétractation", async () => {
    const { texte } = await rendre({ accordRetractationLe: null });
    expect(texte).not.toMatch(/rétractation|accord/i);
    expect(texte).toContain("Pack 3");
  });
});

describe("T-056 appel à Brevo", () => {
  const envoyer = async () =>
    (await import("@/lib/server/courriel")).envoyerCourriel({ a: EMAIL, objet: "o", texte: "t" });

  it("sans réponse, redemande avec la même clé et comprend que le premier était parti", async () => {
    brevo
      .mockRejectedValueOnce(new DOMException("délai", "TimeoutError"))
      .mockImplementationOnce(refuse(400, "duplicate_parameter"));
    await expect(envoyer()).resolves.toBeUndefined();
    expect(brevo).toHaveBeenCalledTimes(2);
    expect(corps(1).headers.idempotencyKey).toBe(corps(0).headers.idempotencyKey);
  });

  it("un refus net n'est pas redemandé, et l'erreur ne cite pas l'adresse", async () => {
    brevo.mockImplementation(refuse(400, "invalid_parameter"));
    await expect(envoyer()).rejects.toThrow("Brevo a refusé l'envoi : HTTP 400 (invalid_parameter).");
    expect(brevo).toHaveBeenCalledTimes(1);
  });
});

describe.skipIf(!URL_BASE)("T-056 après un paiement", () => {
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

  function payee(accord: string | null = ACCORD) {
    return {
      id: SESSION,
      payment_status: "paid",
      amount_total: 699,
      customer_details: { email: EMAIL, name: "Acheteuse" },
      metadata: {
        packId: "pack3",
        credits: "3",
        userId: COMPTE,
        ...(accord ? { accordRetractationLe: accord } : {}),
      },
    };
  }
  const requete = (contenu: unknown) =>
    new Request("http://local/api", {
      method: "POST",
      headers: { "Content-Type": "application/json", "stripe-signature": "s" },
      body: JSON.stringify(contenu),
    });
  async function webhook(session = payee()) {
    stripe.constructEventAsync.mockResolvedValue({
      type: "checkout.session.completed",
      data: { object: session },
    });
    const { POST } = await import("@/app/api/stripe/webhook/route");
    return POST(requete({}));
  }
  async function retour() {
    stripe.retrieve.mockResolvedValue(payee());
    const { POST } = await import("@/app/api/checkout/verify/route");
    return POST(requete({ sessionId: SESSION }));
  }
  async function achat() {
    const r = await pool.query<{ credits: number; envoyee: Date | null; reservee: Date | null }>(
      `SELECT a.credits, p.confirmation_envoyee_le AS envoyee, p.confirmation_reservee_le AS reservee
         FROM purchases p JOIN accounts a ON a.id = p.account_id
        WHERE p.stripe_session_id = $1`,
      [SESSION],
    );
    return r.rows[0];
  }
  const envoyee = () => vi.waitFor(async () => expect((await achat()).envoyee).not.toBeNull());
  const enEchec = (fois: number) =>
    vi.waitFor(() => expect(captureException).toHaveBeenCalledTimes(fois));
  const rejouer = async () =>
    (await import("@/lib/server/confirmation")).rejouerConfirmations();

  it("un paiement confirmé, un message, à l'adresse du compte", async () => {
    expect((await webhook()).status).toBe(200);
    await envoyee();
    expect(brevo).toHaveBeenCalledTimes(1);
    expect(brevo.mock.calls[0][0]).toBe("https://api.brevo.com/v3/smtp/email");
    expect(corps().to).toEqual([{ email: EMAIL }]);
    expect(corps().sender).toEqual({ name: "Trait de Famille", email: "bonjour@exemple.test" });
    expect(corps().textContent).toContain(ACCORD_RETRACTATION);
  });

  it("webhook rappelé après coup : toujours un seul message", async () => {
    await webhook();
    await envoyee();
    await webhook();
    await retour();
    await rejouer();
    expect(brevo).toHaveBeenCalledTimes(1);
  });

  it("webhooks et retour simultanés, envoi lent : un seul message", async () => {
    let repondre = () => {};
    brevo.mockImplementation(
      () => new Promise((ok) => (repondre = () => ok(Response.json({}, { status: 201 })))),
    );
    await Promise.all([webhook(), webhook(), retour()]);
    await vi.waitFor(() => expect(brevo).toHaveBeenCalled());
    // Ces deux appels arrivent pendant l'envoi : ils doivent le voir réservé.
    await rejouer();
    await rejouer();
    repondre();
    await envoyee();
    expect(brevo).toHaveBeenCalledTimes(1);
    expect((await achat()).credits).toBe(3);
  });

  it.each([
    ["Brevo refuse", () => brevo.mockImplementation(refuse(401, "unauthorized"))],
    ["Brevo ne répond pas", () => brevo.mockRejectedValue(new TypeError(`fetch ${EMAIL}`))],
    ["la clé manque", () => vi.stubEnv("BREVO_API_KEY", "")],
  ])("%s : crédits accordés, échec journalisé sans l'adresse, puis rejoué", async (_, casser) => {
    casser();
    expect((await webhook()).status).toBe(200);
    const reponse = await retour();
    expect(reponse.status).toBe(200);
    expect((await reponse.json()).paid).toBe(true);
    await vi.waitFor(async () => {
      expect(captureException).toHaveBeenCalled();
      expect(await achat()).toEqual({ credits: 3, envoyee: null, reservee: null });
    });

    const signalee = captureException.mock.calls[0];
    expect(signalee[1]).toEqual({ tags: { zone: "confirmation" } });
    expect(journal.join("\n")).toContain(`[confirmation] échec, à rejouer ${SESSION}`);
    expect(`${journal.join("\n")} ${signalee[0].stack}`).not.toContain(EMAIL);

    vi.stubEnv("BREVO_API_KEY", "cle-factice");
    brevo.mockReset().mockImplementation(accepte);
    await rejouer();
    await envoyee();
    expect(brevo).toHaveBeenCalledTimes(1);
    expect((await achat()).credits).toBe(3);
  });

  it("après un échec, un rappel du webhook suffit à renvoyer", async () => {
    brevo.mockImplementationOnce(refuse(503, "indisponible"));
    await webhook();
    await enEchec(1);
    await webhook();
    await envoyee();
    expect(brevo).toHaveBeenCalledTimes(2);
  });

  it("achat ouvert avant la case : message envoyé sans phrase d'accord", async () => {
    await webhook(payee(null));
    await envoyee();
    expect(corps().textContent).toContain("Pack 3");
    expect(corps().textContent).not.toMatch(/rétractation|accord/i);
  });

  it("le rejeu n'écrit pas aux acheteurs d'il y a plus de 14 jours", async () => {
    brevo.mockImplementation(refuse(503, "indisponible"));
    await webhook();
    await enEchec(1);
    await pool.query(
      "UPDATE purchases SET created_at = now() - interval '15 days' WHERE stripe_session_id = $1",
      [SESSION],
    );
    await rejouer();
    expect(brevo).toHaveBeenCalledTimes(1);
  });

  it("une réservation abandonnée par un processus mort est reprise", async () => {
    vi.stubEnv("BREVO_API_KEY", "");
    await webhook();
    await enEchec(1);
    vi.stubEnv("BREVO_API_KEY", "cle-factice");
    const dater = (age: string) =>
      pool.query(
        "UPDATE purchases SET confirmation_reservee_le = now() - $2::interval WHERE stripe_session_id = $1",
        [SESSION, age],
      );
    await dater("1 minute");
    await rejouer();
    expect(brevo).not.toHaveBeenCalled();
    await dater("11 minutes");
    await rejouer();
    expect(brevo).toHaveBeenCalledTimes(1);
  });
});
