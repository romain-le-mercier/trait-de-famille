import { randomUUID } from "node:crypto";
import { EMAIL_CONTACT, SITE_NAME } from "@/lib/site";

/**
 * Envoi d'un e-mail par l'API transactionnelle de Brevo (T-056), en texte seul :
 * pas d'image, pas de pixel de suivi.
 *
 * Les erreurs levées ici finissent dans les journaux : elles portent le code de
 * Brevo, jamais son message (il peut citer l'adresse), ni la clé.
 */
const URL_BREVO = "https://api.brevo.com/v3/smtp/email";
const DELAI_MS = 10_000;

export function courrielConfigure(): boolean {
  return Boolean(process.env.BREVO_API_KEY?.trim());
}

/** `Nom <adresse>` ou l'adresse seule ; à défaut, l'adresse de contact du site. */
function expediteur(): { name: string; email: string } {
  const brut = process.env.EMAIL_EXPEDITEUR?.trim() || EMAIL_CONTACT;
  const forme = brut.match(/^"?([^"<]*?)"?\s*<([^<>]+)>$/);
  return forme
    ? { name: forme[1].trim() || SITE_NAME, email: forme[2].trim() }
    : { name: SITE_NAME, email: brut };
}

export async function envoyerCourriel(message: {
  a: string;
  objet: string;
  texte: string;
}): Promise<void> {
  const cle = process.env.BREVO_API_KEY?.trim();
  if (!cle) throw new Error("Envoi d'e-mail impossible : BREVO_API_KEY est absente.");

  const corps = JSON.stringify({
    sender: expediteur(),
    to: [{ email: message.a }],
    replyTo: { email: EMAIL_CONTACT, name: SITE_NAME },
    subject: message.objet,
    textContent: message.texte,
    headers: { idempotencyKey: randomUUID() },
  });
  const poster = () =>
    fetch(URL_BREVO, {
      method: "POST",
      headers: {
        "api-key": cle,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: corps,
      signal: AbortSignal.timeout(DELAI_MS),
    });

  /**
   * Sans réponse, on ne sait pas si le message est parti. On redemande donc
   * aussitôt avec la même clé d'idempotence : si le premier appel était passé,
   * Brevo répond `duplicate_parameter` au lieu d'envoyer une seconde fois.
   */
  let secondEssai = false;
  let reponse: Response;
  try {
    reponse = await poster();
  } catch {
    secondEssai = true;
    try {
      reponse = await poster();
    } catch (error) {
      const cause = error instanceof Error ? error.name : "erreur";
      throw new Error(`Brevo ne répond pas (${cause}).`);
    }
  }
  if (reponse.ok) return;

  const detail = (await reponse.json().catch(() => null)) as { code?: unknown } | null;
  const code =
    typeof detail?.code === "string" && /^\w{1,60}$/.test(detail.code) ? detail.code : "sans code";
  if (secondEssai && code === "duplicate_parameter") return;
  throw new Error(`Brevo a refusé l'envoi : HTTP ${reponse.status} (${code}).`);
}
