"use client";

import { cn } from "@/lib/cn";

/*
 * Contrôles de l'édition du catalogue (/reserver en mode édition) :
 * interrupteur, champ en euros, libellés. Marqués `data-cms-ui` par leurs
 * conteneurs : l'éditeur de texte du CMS les ignore.
 */

export const controlLabel =
  "text-[11px] font-semibold tracking-[0.08em] text-ink-subtle uppercase";

export const controlBox =
  "h-10 rounded-xl border border-line-strong bg-white px-3 text-[15px] text-ink tabular-nums transition-colors outline-none focus-visible:border-ink focus-visible:ring-2 focus-visible:ring-accent-200 disabled:opacity-50 max-md:text-base";

export function Switch({
  checked,
  onChange,
  label,
  disabled,
  tone = "light",
  showLabel = false,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
  tone?: "light" | "dark";
  /** Libellé visible à côté (sinon : lisible par les lecteurs d'écran seulement). */
  showLabel?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={showLabel ? undefined : label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="group inline-flex min-h-10 items-center gap-2.5 text-sm font-medium disabled:opacity-50"
    >
      <span
        aria-hidden
        className={cn(
          "relative h-6 w-10 shrink-0 rounded-full transition-colors duration-200",
          checked
            ? tone === "dark"
              ? "bg-accent-300"
              : "bg-ink"
            : tone === "dark"
              ? "bg-white/25"
              : "bg-ink/15",
        )}
      >
        <span
          className={cn(
            "absolute top-1 left-1 size-4 rounded-full bg-white shadow-sm transition-transform duration-200 ease-soft",
            checked && "translate-x-4",
          )}
        />
      </span>
      {showLabel ? <span>{label}</span> : null}
    </button>
  );
}

/** Champ numérique en euros (entiers), suffixe « € ». */
export function EuroInput({
  value,
  onChange,
  onCommit,
  label,
  disabled,
  placeholder,
  inputRef,
}: {
  value: string;
  onChange: (value: string) => void;
  onCommit: () => void;
  label: string;
  disabled?: boolean;
  placeholder?: string;
  inputRef?: React.Ref<HTMLInputElement>;
}) {
  return (
    <span className="relative inline-flex">
      <input
        ref={inputRef}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        aria-label={label}
        value={value}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value.replace(/[^0-9]/g, ""))}
        onBlur={onCommit}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.currentTarget.blur();
          }
        }}
        className={cn(controlBox, "w-[5.75rem] pr-8")}
      />
      <span
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-sm text-ink-subtle"
      >
        €
      </span>
    </span>
  );
}

export function SavingDot({
  pending,
  draft,
  compact = false,
}: {
  pending: boolean;
  draft: boolean;
  /** Point seul (texte pour les lecteurs d'écran), pour les lignes serrées. */
  compact?: boolean;
}) {
  if (pending)
    return (
      <span className="size-3.5 animate-spin rounded-full border-2 border-ink/20 border-t-ink" />
    );
  if (!draft) return null;
  return (
    <span
      className="inline-flex items-center gap-1.5 text-xs text-accent-800"
      title="Non publié"
    >
      <span aria-hidden className="size-1.5 rounded-full bg-accent-500" />
      <span className={compact ? "sr-only" : undefined}>Non publié</span>
    </span>
  );
}
