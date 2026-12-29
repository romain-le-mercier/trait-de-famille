import { formatPrice, getPack } from "@/lib/pricing";
import { ACCORD_RETRACTATION } from "@/lib/retractation";
import { absoluteUrl, EMAIL_CONTACT, SITE_NAME, VENDEUR } from "@/lib/site";
import { courrielConfigure, envoyerCourriel } from "./courriel";
import { getPool } from "./pool";
import { signaler } from "./signaler";

/**
 * Confirmation de l'achat par e-mail (T-056).
 *
 * Article L221-13 du Code de la consommation : le vendeur confirme le contrat
 * sur support durable et, le cas échéant, l'accord du client pour la livraison
 * immédiate et la perte de son droit de rétractation. L'article L221-28, 13°, c
 * en fait une condition de cette perte.
 */

export interface AchatAConfirmer {
  packId: string;
  credits: number;
  /** En centimes. */
  amount: number;
  acheteLe: Date;
  /** `null` : l'accord n'a pas été demandé, le message n'en parle pas. */
  accordRetractationLe: Date | null;
}

function dateDeParis(date: Date): string {
  const jour = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "long",
    timeZone: "Europe/Paris",
  }).format(date);
  const heure = new Intl.DateTimeFormat("fr-FR", {
    timeStyle: "short",
    timeZone: "Europe/Paris",
  }).format(date);
  return `${jour} à ${heure} (heure de Paris)`;
}

export function messageDeConfirmation(achat: AchatAConfirmer): {
  objet: string;
  texte: string;
} {
  const coloriages = `${achat.credits} ${achat.credits > 1 ? "coloriages" : "coloriage"}`;
  const nom = getPack(achat.packId)?.name;
  const offre = !nom || nom === coloriages ? coloriages : `${nom} (${coloriages})`;

  const blocs = [
    "Bonjour,",
    `Merci pour ton achat sur ${SITE_NAME}. Garde ce message : c'est la confirmation de ta commande.`,
    [
      `Achat : ${offre}, à télécharger en haute définition, PDF A4 et PNG`,
      `Prix payé : ${formatPrice(achat.amount)}, toutes taxes comprises`,
      `Date : ${dateDeParis(achat.acheteLe)}`,
    ].join("\n"),
    [`Vendeur : ${VENDEUR}`, `Contact : ${EMAIL_CONTACT}`].join("\n"),
  ];
  if (achat.accordRetractationLe) {
    blocs.push(
      [
        `Ton accord sur le droit de rétractation, donné le ${dateDeParis(achat.accordRetractationLe)} en cochant cette case avant de payer :`,
        `« ${ACCORD_RETRACTATION} »`,
      ].join("\n"),
    );
  }
  blocs.push(`Conditions générales de vente : ${absoluteUrl("/cgv")}`, SITE_NAME);

  return { objet: `Confirmation de ton achat : ${offre}`, texte: `${blocs.join("\n\n")}\n` };
}

/** Une réservation plus vieille vient d'un processus mort en plein envoi. */
const RESERVATION_MINUTES = 10;

/**
 * Envoie la confirmation d'un achat enregistré, une seule fois, quel que soit
 * le nombre d'appels. Ne rejette jamais : les routes de paiement la lancent
 * sans l'attendre, un e-mail en panne ne retarde ni le crédit ni le dessin.
 *
 * Après un échec, l'achat redevient disponible : le prochain rappel du webhook
 * pour cette session ou `rejouerConfirmations` réessaie.
 */
export async function confirmerAchat(sessionId: string): Promise<void> {
  try {
    const pool = getPool();
    const reserve = await pool.query<{
      email: string | null;
      pack_id: string;
      credits: number;
      amount: number;
      created_at: Date;
      accord_retractation_le: Date | null;
    }>(
      `UPDATE purchases p
          SET confirmation_reservee_le = now()
         FROM accounts a
        WHERE a.id = p.account_id
          AND p.stripe_session_id = $1
          AND p.confirmation_envoyee_le IS NULL
          AND (p.confirmation_reservee_le IS NULL
               OR p.confirmation_reservee_le < now() - make_interval(mins => $2))
        RETURNING a.email, p.pack_id, p.credits, p.amount, p.created_at,
                  p.accord_retractation_le`,
      [sessionId, RESERVATION_MINUTES],
    );
    // Déjà envoyée, ou en cours d'envoi par l'autre appel.
    if (reserve.rowCount === 0) return;
    const achat = reserve.rows[0];

    try {
      if (!achat.email) throw new Error("Le compte n'a pas d'adresse e-mail.");
      await envoyerCourriel({
        a: achat.email,
        ...messageDeConfirmation({
          packId: achat.pack_id,
          credits: achat.credits,
          amount: achat.amount,
          acheteLe: achat.created_at,
          accordRetractationLe: achat.accord_retractation_le,
        }),
      });
    } catch (error) {
      await pool.query(
        "UPDATE purchases SET confirmation_reservee_le = NULL WHERE stripe_session_id = $1",
        [sessionId],
      );
      throw error;
    }

    await pool.query(
      "UPDATE purchases SET confirmation_envoyee_le = now() WHERE stripe_session_id = $1",
      [sessionId],
    );
    console.log("[confirmation] envoyée", sessionId);
  } catch (error) {
    // Le message seul : ni l'objet entier, ni l'adresse de l'acheteur.
    console.error(
      "[confirmation] échec, à rejouer",
      sessionId,
      error instanceof Error ? error.message : "erreur inconnue",
    );
    signaler(error, "confirmation");
  }
}

/**
 * Au-delà, on ne réessaie plus seul : l'accord se confirme « avant l'expiration
 * du délai de rétractation » (L221-13). C'est aussi ce qui évite d'écrire aux
 * acheteurs d'avant T-056.
 */
const REJEU_JOURS = 14;

/** Réessaie les confirmations manquantes. Lancé au démarrage puis toutes les 6 heures. */
export async function rejouerConfirmations(): Promise<void> {
  try {
    const manquantes = await getPool().query<{ stripe_session_id: string }>(
      `SELECT stripe_session_id FROM purchases
        WHERE confirmation_envoyee_le IS NULL
          AND created_at > now() - make_interval(days => $1)
        ORDER BY created_at`,
      [REJEU_JOURS],
    );
    if (manquantes.rows.length === 0) return;
    if (!courrielConfigure()) {
      console.warn(
        `[confirmation] ${manquantes.rows.length} en attente : BREVO_API_KEY est absente.`,
      );
      return;
    }
    for (const { stripe_session_id } of manquantes.rows) await confirmerAchat(stripe_session_id);
  } catch (error) {
    console.error(
      "[confirmation] rejeu impossible",
      error instanceof Error ? error.message : "erreur inconnue",
    );
    signaler(error, "confirmation");
  }
}
