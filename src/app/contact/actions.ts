"use server";

import { checkBotId } from "botid/server";

import { isEmailConfigured, salonRecipients, sendEmail } from "@/lib/resend";
import { site } from "@/lib/site";

import { renderContactEmail } from "./email-template";
import { contactSubjects, type ContactState } from "./contact-schema";
import { botSignal, hasLink, logDiscarded } from "./spam";

/*
 * Envoi du formulaire de contact par e-mail, via Resend (`src/lib/resend.ts` :
 * RESEND_API_KEY, CONTACT_FROM_EMAIL). CONTACT_TO_EMAIL : destinataires, séparés par des virgules (par
 * défaut l'e-mail d'Élodie).
 * Sans clé, le formulaire répond par une erreur qui propose l'e-mail direct.
 */

const LIMITS = { name: 80, email: 120, phone: 30, message: 2000 } as const;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function field(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function sendContactMessage(
  _prev: ContactState,
  formData: FormData,
): Promise<ContactState> {
  const values = {
    name: field(formData, "name"),
    email: field(formData, "email"),
    phone: field(formData, "phone"),
    subject: field(formData, "subject"),
    message: field(formData, "message"),
  };

  // Robots : écartés en silence (faux succès), voir ./spam.ts.
  const signal =
    botSignal({
      honeypot: field(formData, "website"),
      elapsed: field(formData, "elapsed"),
      name: values.name,
      message: values.message,
    }) ?? ((await checkBotId()).isBot ? "robot" : null);
  if (signal) {
    logDiscarded(signal, values.email);
    return { status: "success" };
  }

  const errors: NonNullable<ContactState["errors"]> = {};
  if (!values.name) errors.name = "Indiquez votre nom.";
  else if (values.name.length > LIMITS.name) errors.name = "Nom trop long.";
  if (!EMAIL_RE.test(values.email) || values.email.length > LIMITS.email)
    errors.email = "Indiquez une adresse e-mail valide.";
  if (values.phone.length > LIMITS.phone) errors.phone = "Numéro trop long.";
  if (values.message.length < 10)
    errors.message = "Votre message est un peu court.";
  else if (values.message.length > LIMITS.message)
    errors.message = `${LIMITS.message} caractères au maximum.`;
  else if (hasLink(values.message))
    errors.message =
      "Les liens ne passent pas par ce formulaire : retirez-les, ou écrivez-moi directement par e-mail.";
  const subject = (contactSubjects as readonly string[]).includes(
    values.subject,
  )
    ? values.subject
    : "Autre question";

  if (Object.keys(errors).length > 0)
    return { status: "error", errors, values };

  if (!isEmailConfigured())
    return { status: "error", unavailable: true, values };

  const email = renderContactEmail({ ...values, subject }, new Date());
  const sent = await sendEmail({
    to: salonRecipients(site.email),
    replyTo: values.email,
    subject: email.subject,
    html: email.html,
    text: email.text,
  });
  if (!sent.ok) return { status: "error", unavailable: true, values };

  return { status: "success" };
}
