"use client";

import { useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "lucide-react";

type SchemePreference = "system" | "light" | "dark";
const STORAGE_KEY = "rally-color-scheme";
const THEME_EVENT = "rally-theme-change";

function applyScheme(pref: SchemePreference) {
  const meta = document.querySelector<HTMLMetaElement>(
    'meta[name="color-scheme"]'
  );
  if (pref === "system") {
    if (meta) meta.content = "light dark";
    delete document.documentElement.dataset.theme;
  } else {
    if (meta) meta.content = pref;
    document.documentElement.dataset.theme = pref;
  }
}

function subscribePref(onStoreChange: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      applyScheme(getPrefSnapshot());
      onStoreChange();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, onStoreChange);
  };
}

function getPrefSnapshot(): SchemePreference {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Ignore storage access restrictions
  }
  return "system";
}

function getServerPrefSnapshot(): SchemePreference {
  return "system";
}

function subscribeSystemScheme(onStoreChange: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", onStoreChange);
  return () => mq.removeEventListener("change", onStoreChange);
}

function getSystemSchemeSnapshot(): "light" | "dark" {
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getServerSystemSnapshot(): "light" | "dark" {
  return "light";
}

export function ThemeSwitcher() {
  const pref = useSyncExternalStore(
    subscribePref,
    getPrefSnapshot,
    getServerPrefSnapshot
  );
  const systemScheme = useSyncExternalStore(
    subscribeSystemScheme,
    getSystemSchemeSnapshot,
    getServerSystemSnapshot
  );

  function select(next: SchemePreference) {
    applyScheme(next);
    try {
      if (next === "system") {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, next);
      }
    } catch {
      // Theme still applies for the current session even if storage is blocked
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  const options: {
    id: SchemePreference;
    label: string;
    hint: string;
    icon: typeof Monitor;
  }[] = [
    {
      id: "system",
      label: "System",
      hint: `Currently ${systemScheme}`,
      icon: Monitor,
    },
    {
      id: "light",
      label: "Light Court",
      hint: "Crisp daylight chalk",
      icon: Sun,
    },
    {
      id: "dark",
      label: "Dark Arena",
      hint: "Floodlit night court",
      icon: Moon,
    },
  ];

  return (
    <section
      aria-labelledby="appearance-heading"
      className="rally-card rounded-2xl p-6 space-y-4"
    >
      <div>
        <h2 id="appearance-heading" className="text-base font-bold">
          Court Appearance
        </h2>
        <p className="text-xs text-muted-foreground mt-0.5">
          Follows your device preference by default. Pin Light Court or Dark Arena anytime.
        </p>
      </div>

      <div
        role="radiogroup"
        aria-label="Color theme preference"
        className="grid gap-2.5 sm:grid-cols-3"
      >
        {options.map(({ id, label, hint, icon: Icon }) => {
          const active = pref === id;
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => select(id)}
              className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-court ${
                active
                  ? "border-court bg-court-soft text-court-strong ring-2 ring-court/25"
                  : "border-border bg-background hover:bg-surface-muted text-foreground"
              }`}
            >
              <span
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                  active
                    ? "bg-court text-court-fg"
                    : "bg-surface-muted text-muted-foreground"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs font-bold">{label}</span>
                <span className="block text-[11px] opacity-80 truncate">
                  {hint}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
