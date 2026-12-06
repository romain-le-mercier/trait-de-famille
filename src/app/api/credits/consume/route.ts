import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { consumeCredit, refundCredit } from "@/lib/server/accounts";

/**
 * Dépense un crédit. Appelé par le client une fois le fichier prêt, jamais
 * avant : ainsi un échec de préparation ne fait perdre aucun crédit.
 */
export async function POST() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { message: "Connecte-toi pour débloquer ton coloriage." },
      { status: 401 },
    );
  }

  const identity = {
    id: session.user.id,
    email: session.user.email,
    name: session.user.name,
  };
  const result = await consumeCredit(identity);

  if (!result.ok) {
    return NextResponse.json(
      { message: "Tu n'as plus de crédit.", credits: result.credits },
      { status: 402 },
    );
  }

  // L'identifiant du débit est le seul titre qui permette de le rendre.
  return NextResponse.json({ credits: result.credits, debitId: result.debitId });
}

/**
 * Filet de sécurité : rend le crédit d'un débit précis si le client n'a pas pu
 * finaliser. Sans `debitId` d'un débit réel de ce compte, récent et pas encore
 * rendu, rien n'est rendu (T-029) — avant, chaque appel ajoutait un crédit.
 */
export async function DELETE(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ message: "Non authentifié." }, { status: 401 });
  }
  const body = (await request.json().catch(() => null)) as { debitId?: unknown } | null;
  const debitId = typeof body?.debitId === "string" ? body.debitId : "";
  if (!debitId) {
    return NextResponse.json({ message: "Débit manquant." }, { status: 400 });
  }
  const credits = await refundCredit({ id: session.user.id }, debitId);
  if (credits === null) {
    return NextResponse.json(
      { message: "Aucun débit à rendre." },
      { status: 409 },
    );
  }
  return NextResponse.json({ credits });
}
