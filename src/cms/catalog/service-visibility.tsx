"use client";

import type { ServiceSlug } from "@/services/types";

import { saveServiceVisibility } from "../catalog-actions";
import { SavingDot, Switch } from "./controls";
import { useAutosave } from "./use-autosave";

/** Interrupteur « Visible » d'un soin (/reserver, mode édition). */
export function ServiceVisibility({
  slug,
  name,
  visible: initial,
  draft,
}: {
  slug: ServiceSlug;
  name: string;
  visible: boolean;
  draft: boolean;
}) {
  const { value, commit, error, pending } = useAutosave(
    initial,
    (visible: boolean) => saveServiceVisibility(slug, visible),
  );

  return (
    <div
      data-cms-ui
      data-cms-anchor={`catalog.service.${slug}`}
      data-testid={`visibilite-${slug}`}
      aria-busy={pending}
      className="flex shrink-0 flex-col items-end gap-1"
    >
      <span className="flex items-center gap-2.5">
        <SavingDot pending={pending} draft={draft} compact />
        <span className="text-sm font-medium">
          {value ? "Visible" : "Masqué"}
        </span>
        <Switch
          label={`${name} visible sur le site`}
          checked={value}
          onChange={commit}
        />
      </span>
      {error ? (
        <p role="alert" className="max-w-56 text-right text-sm text-[#9b2c1f]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
