import { EMAIL_CONTACT } from "@/lib/site";

/** L'adresse de contact, cliquable. */
export function LienContact() {
  return (
    <a href={`mailto:${EMAIL_CONTACT}`} className="underline hover:text-grape">
      {EMAIL_CONTACT}
    </a>
  );
}
