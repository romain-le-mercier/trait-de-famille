/**
 * T-029 — un crédit ne se rend que s'il vient d'être débité.
 *
 * Test d'intégration : les vraies routes, la vraie base Postgres locale, seule
 * la session est simulée. Il faut une base jetable (schéma appliqué par
 * `scripts/migrate.mjs`), désignée par TEST_DATABASE_URL ; sans elle le
 * fichier est sauté, pour ne jamais toucher la base de dev par accident.
 *
 *   docker run -d --rm --name tdf-test-pg -e POSTGRES_PASSWORD=t -p 55499:5432 postgres:16-alpine
 *   DATABASE_URL=postgres://postgres:t@localhost:55499/postgres node scripts/migrate.mjs
 *   TEST_DATABASE_URL=postgres://postgres:t@localhost:55499/postgres pnpm test
 */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

const URL_BASE = process.env.TEST_DATABASE_URL;
if (URL_BASE) process.env.DATABASE_URL = URL_BASE;

let compteConnecte: string | null = null;
vi.mock("@/auth", () => ({
  auth: async () => (compteConnecte ? { user: { id: compteConnecte } } : null),
}));

const A = "t029-compte-a";
const B = "t029-compte-b";

describe.skipIf(!URL_BASE)("T-029 remboursement de crédit", () => {
  let route: typeof import("@/app/api/credits/consume/route");
  let pool: import("pg").Pool;

  async function solde(id: string): Promise<number> {
    const r = await pool.query<{ credits: number }>(
      "SELECT credits FROM accounts WHERE id = $1",
      [id],
    );
    return r.rows[0].credits;
  }

  function rendre(debitId?: unknown) {
    return route.DELETE(
      new Request("http://local/api/credits/consume", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: debitId === undefined ? undefined : JSON.stringify({ debitId }),
      }),
    );
  }

  async function debiter(): Promise<string> {
    const res = await route.POST();
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(typeof data.debitId).toBe("string");
    return data.debitId;
  }

  beforeAll(async () => {
    route = await import("@/app/api/credits/consume/route");
    pool = (await import("@/lib/server/pool")).getPool();
  });

  beforeEach(async () => {
    await pool.query("DELETE FROM accounts WHERE id = ANY($1)", [[A, B]]);
    await pool.query(
      "INSERT INTO accounts (id, credits) VALUES ($1, 0), ($2, 0)",
      [A, B],
    );
    compteConnecte = A;
  });

  afterAll(async () => {
    await pool.query("DELETE FROM accounts WHERE id = ANY($1)", [[A, B]]);
    await pool.end();
  });

  it("sans débit préalable : 4xx et le solde reste à 0", async () => {
    for (const corps of [undefined, {}, "pas-un-uuid", "00000000-0000-4000-8000-000000000000"]) {
      const res = await rendre(corps);
      expect(res.status).toBeGreaterThanOrEqual(400);
      expect(res.status).toBeLessThan(500);
    }
    expect(await solde(A)).toBe(0);
  });

  it("deux remboursements pour un débit rendent 1 crédit, pas 2", async () => {
    await pool.query("UPDATE accounts SET credits = 1 WHERE id = $1", [A]);
    const debitId = await debiter();
    expect(await solde(A)).toBe(0);

    const [r1, r2] = await Promise.all([rendre(debitId), rendre(debitId)]);
    expect([r1.status, r2.status].sort()).toEqual([200, 409]);
    expect((await rendre(debitId)).status).toBe(409);
    expect(await solde(A)).toBe(1);
  });

  it("un débit présenté par un autre compte est refusé", async () => {
    await pool.query("UPDATE accounts SET credits = 1 WHERE id = $1", [A]);
    const debitId = await debiter();

    compteConnecte = B;
    expect((await rendre(debitId)).status).toBe(409);
    expect(await solde(B)).toBe(0);
    expect(await solde(A)).toBe(0);
  });

  it("filet légitime : débit réussi puis échec de préparation → solde rendu une fois", async () => {
    await pool.query("UPDATE accounts SET credits = 2 WHERE id = $1", [A]);
    const debitId = await debiter();
    expect(await solde(A)).toBe(1);

    const res = await rendre(debitId);
    expect(res.status).toBe(200);
    expect((await res.json()).credits).toBe(2);
    expect(await solde(A)).toBe(2);
  });

  it("un débit trop ancien ne se rend plus", async () => {
    await pool.query("UPDATE accounts SET credits = 1 WHERE id = $1", [A]);
    const debitId = await debiter();
    await pool.query(
      "UPDATE debits_credit SET created_at = now() - interval '1 hour' WHERE id = $1",
      [debitId],
    );
    expect((await rendre(debitId)).status).toBe(409);
    expect(await solde(A)).toBe(0);
  });

  it("sans session : 401", async () => {
    compteConnecte = null;
    expect((await rendre()).status).toBe(401);
  });
});
