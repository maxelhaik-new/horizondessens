"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import type { ActionResult } from "../actions";

/**
 * État d'un bloc de réglages enregistré automatiquement (brouillon du CMS).
 *
 * - L'état LOCAL fait foi pendant l'édition : un clic change l'interrupteur
 *   tout de suite, sans attendre le serveur.
 * - Les enregistrements partent un par un ; un changement fait pendant un
 *   envoi part juste après (le dernier état gagne). Les contrôles ne sont
 *   jamais désactivés : un clic n'est jamais perdu.
 * - Les valeurs du serveur (après publication, « Annuler », autre onglet)
 *   remplacent l'état local seulement quand rien n'est en cours.
 * - Erreur : retour à la dernière valeur acceptée, message affiché.
 */
export function useAutosave<T>(
  server: T,
  save: (value: T) => Promise<ActionResult>,
) {
  const [value, setValue] = useState(server);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const queued = useRef<{ value: T } | null>(null);
  const accepted = useRef(server);

  // Valeurs du serveur changées et rien en cours : on les reprend
  // (ajustement d'état au rendu, sans effet).
  const serverKey = JSON.stringify(server);
  const [seen, setSeen] = useState(serverKey);
  if (seen !== serverKey && !pending) {
    setSeen(serverKey);
    setValue(server);
  }
  // Dernière valeur acceptée = celle du serveur dès que rien n'est en cours.
  useEffect(() => {
    if (!pending) accepted.current = server;
    // `serverKey` suit le contenu de `server`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serverKey, pending]);

  const run = useCallback(
    async (next: T) => {
      busy.current = true;
      setPending(true);
      let current: T | null = next;
      while (current !== null) {
        const result = await save(current);
        if (result.ok) {
          accepted.current = current;
        } else {
          setError(result.error);
          // Le changement suivant éventuel est abandonné avec celui-ci.
          queued.current = null;
          setValue(accepted.current);
          break;
        }
        current = queued.current?.value ?? null;
        queued.current = null;
      }
      busy.current = false;
      setPending(false);
    },
    [save],
  );

  const commit = useCallback(
    (next: T) => {
      setValue(next);
      setError(null);
      if (busy.current) queued.current = { value: next };
      else void run(next);
    },
    [run],
  );

  return { value, commit, error, setError, pending };
}
