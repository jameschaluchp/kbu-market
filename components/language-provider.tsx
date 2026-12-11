"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { Globe } from "lucide-react";
import { ICON_STROKE } from "@/components/icons";
import {
  DEFAULT_LOCALE,
  getMessages,
  LOCALE_COOKIE,
  LOCALE_STORAGE_KEY,
  normalizeLocale,
  type Locale,
  type Messages,
} from "@/lib/i18n";

interface LanguageContextValue {
  locale: Locale;
  t: Messages;
  setLocale: (next: Locale) => void;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: DEFAULT_LOCALE,
  t: getMessages(DEFAULT_LOCALE),
  setLocale: () => {},
});

function persistLocale(next: Locale) {
  try {
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
  } catch {
    // Ignore storage errors in restricted contexts.
  }
}

export function LanguageProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    try {
      const hasCookie = document.cookie.includes(`${LOCALE_COOKIE}=`);
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (!hasCookie && stored && (stored === "th" || stored === "en")) {
        const normalized = normalizeLocale(stored);
        if (normalized !== locale) {
          persistLocale(normalized);
          setLocaleState(normalized);
          router.refresh();
        }
      }
    } catch {
      // Ignore storage access failures.
    }
  }, [locale, router]);

  function setLocale(next: Locale) {
    if (next === locale) return;
    persistLocale(next);
    setLocaleState(next);
    router.refresh();
  }

  return (
    <LanguageContext.Provider value={{ locale, t: getMessages(locale), setLocale }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function LanguageSwitcher() {
  const { locale, t, setLocale } = useLanguage();

  return (
    <label className="relative inline-flex items-center gap-0">
      <span className="sr-only">{t.nav.languageLabel}</span>
      <Globe
        size={15}
        strokeWidth={ICON_STROKE}
        aria-hidden
        className="pointer-events-none absolute left-2 text-muted-foreground"
      />
      <select
        aria-label={t.nav.languageLabel}
        value={locale}
        onChange={event => setLocale(normalizeLocale(event.target.value))}
        style={{ backgroundPosition: "right 0.45rem center", backgroundSize: "0.875rem 0.875rem" }}
        className="min-h-8 w-auto cursor-pointer rounded-full border-0 bg-transparent py-1 pr-7 pl-7 text-xs font-semibold text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <option value="th">ไทย</option>
        <option value="en">EN</option>
      </select>
    </label>
  );
}
