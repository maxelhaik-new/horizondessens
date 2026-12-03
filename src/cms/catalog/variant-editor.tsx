"use client";

import { useRef, useState } from "react";

import type { VariantSettings } from "@/services/catalog/model";
import { formatDuration } from "@/services/format";

import { saveVariant } from "../catalog-actions";
import {
  controlBox,
  controlLabel,
  EuroInput,
  SavingDot,
  Switch,
} from "./controls";
import { useAutosave } from "./use-autosave";

/** Durées proposées (la durée actuelle est toujours dans la liste). */
const DURATIONS = [30, 45, 60, 75, 90, 105, 120];

const toText = (n: number | null) => (n === null ? "" : String(n));

/**
 * Réglages d'une formule (durée, prix, promo, visibilité) dans /reserver en
 * mode édition. Chaque changement est enregistré en brouillon
 * (`useAutosave`) ; une erreur (prix promo trop haut, durée différente de
 * SimplyBook…) s'affiche sous la ligne et la valeur revient en arrière.
 */
export function VariantEditor({
  simplybookId,
  serviceName,
  initial,
  draft,
  showVisibility,
}: {
  simplybookId: number;
  serviceName: string;
  initial: VariantSettings;
  draft: boolean;
  /**
   * Interrupteur « Visible » de la durée : seulement si le soin en a
   * plusieurs (sinon celui du soin suffit).
   */
  showVisibility: boolean;
}) {
  const { value, commit, error, setError, pending } = useAutosave(
    initial,
    (next: VariantSettings) => saveVariant(simplybookId, next),
  );
  // Saisie en cours des champs en euros (reprise quand la valeur change).
  const [price, setPrice] = useState(toText(value.priceEuros));
  const [promo, setPromo] = useState(toText(value.promoPriceEuros));
  const [shown, setShown] = useState(value);
  if (shown !== value) {
    setShown(value);
    setPrice(toText(value.priceEuros));
    setPromo(toText(value.promoPriceEuros));
  }
  const promoRef = useRef<HTMLInputElement>(null);

  const name = `${serviceName} ${formatDuration(value.durationMinutes)}`;
  const durations = [...new Set([...DURATIONS, value.durationMinutes])].sort(
    (a, b) => a - b,
  );

  /** Valeurs des champs, même pas encore validés (clic juste après saisie). */
  const typed = (): VariantSettings => ({
    ...value,
    priceEuros: price ? Number(price) : value.priceEuros,
    promoPriceEuros: promo ? Number(promo) : null,
  });

  const commitPrice = () => {
    if (!price) {
      setError("Indiquez un prix.");
      return;
    }
    if (Number(price) !== value.priceEuros) commit(typed());
  };

  const commitPromo = () => {
    const next = typed();
    if (next.promoPriceEuros === value.promoPriceEuros) return;
    // Prix promo effacé : la promotion s'éteint avec.
    commit(
      next.promoPriceEuros === null ? { ...next, promoActive: false } : next,
    );
  };

  const togglePromo = (on: boolean) => {
    if (on && !promo) {
      setError("Indiquez le prix promo, puis activez la promotion.");
      promoRef.current?.focus();
      return;
    }
    commit({ ...typed(), promoActive: on });
  };

  return (
    <li
      data-cms-ui
      data-cms-anchor={`catalog.variant.${simplybookId}`}
      data-testid={`variante-${simplybookId}`}
      aria-busy={pending}
      className="flex flex-col gap-1.5 py-2.5"
    >
      {/* Mobile : durée, prix et visibilité, puis la promo. Desktop : une ligne. */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 md:flex-nowrap md:gap-x-5">
        <select
          value={value.durationMinutes}
          aria-label={`Durée, ${name}`}
          onChange={(e) =>
            commit({ ...typed(), durationMinutes: Number(e.target.value) })
          }
          className={`${controlBox} w-[5.5rem] pr-1`}
        >
          {durations.map((d) => (
            <option key={d} value={d}>
              {formatDuration(d)}
            </option>
          ))}
        </select>
        <EuroInput
          label={`Prix, ${name}`}
          value={price}
          onChange={setPrice}
          onCommit={commitPrice}
        />
        {showVisibility ? (
          <span className="ml-auto flex items-center gap-2 md:order-last md:ml-0">
            <span aria-hidden className={controlLabel}>
              Visible
            </span>
            <Switch
              label={`Proposer ${name} sur le site`}
              checked={value.visible}
              onChange={(visible) => commit({ ...typed(), visible })}
            />
          </span>
        ) : null}
        <span className="flex basis-full items-center gap-2 md:flex-1 md:basis-auto">
          <span aria-hidden className={controlLabel}>
            Promo
          </span>
          <Switch
            label={`Promotion, ${name}`}
            checked={value.promoActive}
            onChange={togglePromo}
          />
          <EuroInput
            inputRef={promoRef}
            label={`Prix promo, ${name}`}
            value={promo}
            onChange={setPromo}
            onCommit={commitPromo}
            placeholder="—"
          />
          <span className="ml-auto flex items-center">
            <SavingDot pending={pending} draft={draft} />
          </span>
        </span>
      </div>
      {error ? (
        <p role="alert" className="text-sm text-[#9b2c1f]">
          {error}
        </p>
      ) : null}
    </li>
  );
}
