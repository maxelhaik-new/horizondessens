import { initBotId } from "botid/client/core";

/*
 * Vercel BotID : contrôle invisible (sans case à cocher ni cookie) des
 * envois du formulaire de contact. La Server Action est postée sur la page
 * /contact ; `checkBotId()` la vérifie dans src/app/contact/actions.ts.
 * En développement, BotID ne charge rien et répond « humain ».
 */
initBotId({
  protect: [{ path: "/contact", method: "POST" }],
});
