"use client";

import { useState } from "react";

import {
  ANNOUNCEMENT_TEXT_MAX,
  ANNOUNCEMENT_TITLE_MAX,
  type AnnouncementSettings,
} from "@/services/catalog/model";
import type { AnnouncementPage } from "@/services/pages";

import { saveAnnouncement } from "../catalog-actions";
import { controlBox, controlLabel, SavingDot, Switch } from "./controls";
import { useAutosave } from "./use-autosave";

/**
 * Annonce en popup (/reserver en mode édition, `#annonce`) : titre, texte,
 * page où elle s'affiche, activée ou non. Enregistrée en brouillon à chaque
 * changement, comme le reste du catalogue.
 */
export function AnnouncementEditor({
  initial,
  pages,
  draft,
}: {
  initial: AnnouncementSettings;
  pages: AnnouncementPage[];
  draft: boolean;
}) {
  const { value, commit, error, pending } = useAutosave(
    initial,
    saveAnnouncement,
  );
  // Saisie en cours (enregistrée en quittant le champ).
  const [title, setTitle] = useState(value.title);
  const [text, setText] = useState(value.text);
  const [shown, setShown] = useState(value);
  if (shown !== value) {
    setShown(value);
    setTitle(value.title);
    setText(value.text);
  }
  const typed = () => ({ ...value, title, text });
  // Repliée tant qu'elle est éteinte : on la déplie pour la rédiger.
  const [expanded, setExpanded] = useState(value.active);
  const open = expanded || value.active;
  const toggle = (active: boolean) => {
    if (active) setExpanded(true);
    commit({ ...typed(), active });
  };
  const page = pages.find((p) => p.href === value.href);

  return (
    <div
      id="annonce"
      data-cms-ui
      data-cms-anchor="catalog.banner"
      data-testid="annonce-editeur"
      aria-busy={pending}
      className="flex scroll-mt-28 flex-col gap-4 rounded-card bg-paper-soft px-4 py-3.5 md:px-6 md:py-5"
    >
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-serif text-xl leading-tight italic">Annonce</p>
          {open ? null : (
            <p className="truncate text-sm text-ink-soft">
              Une fenêtre discrète sur une page, pour une offre.
            </p>
          )}
        </div>
        <SavingDot pending={pending} draft={draft} compact />
        <Switch
          label="Annonce activée"
          checked={value.active}
          onChange={toggle}
        />
      </div>

      {open ? (
        <div className="grid gap-3 md:grid-cols-[1fr_15rem]">
          <label className="flex flex-col gap-1">
            <span className={`flex justify-between ${controlLabel}`}>
              <span>Titre</span>
              <span className="tabular-nums">
                {title.length} / {ANNOUNCEMENT_TITLE_MAX}
              </span>
            </span>
            <input
              type="text"
              value={title}
              maxLength={ANNOUNCEMENT_TITLE_MAX}
              placeholder="Ex. : Noël au salon"
              onChange={(e) => setTitle(e.target.value)}
              onBlur={() => title !== value.title && commit(typed())}
              onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
              className={`${controlBox} h-11`}
            />
          </label>
          <label className="flex flex-col gap-1">
            <span className={controlLabel}>Page</span>
            <select
              value={value.href}
              onChange={(e) => commit({ ...typed(), href: e.target.value })}
              className={`${controlBox} h-11`}
            >
              {pages.map((p) => (
                <option key={p.href} value={p.href}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 md:col-span-2">
            <span className={`flex justify-between ${controlLabel}`}>
              <span>Texte (facultatif)</span>
              <span className="tabular-nums">
                {text.length} / {ANNOUNCEMENT_TEXT_MAX}
              </span>
            </span>
            <textarea
              value={text}
              rows={2}
              maxLength={ANNOUNCEMENT_TEXT_MAX}
              placeholder="Ex. : Jusqu'au 24 décembre, le 5 Continents à 115 €."
              onChange={(e) => setText(e.target.value)}
              onBlur={() => text !== value.text && commit(typed())}
              className={`${controlBox} h-auto resize-none py-2.5 leading-relaxed`}
            />
          </label>
          {page ? (
            <p className="text-xs text-ink-subtle md:col-span-2">
              Bouton : « {page.cta.label} ». S&apos;ouvre quand le visiteur fait
              défiler la page, une fois par visite.{" "}
              <a
                href={page.href}
                className="text-ink underline underline-offset-4"
              >
                Voir la page
              </a>
            </p>
          ) : null}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="-mt-1 w-fit text-sm text-ink underline underline-offset-4"
        >
          Rédiger l&apos;annonce
        </button>
      )}
      {error ? (
        <p role="alert" className="text-sm text-[#9b2c1f]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
