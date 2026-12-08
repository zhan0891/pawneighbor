// Lightweight two-language support (English default, Simplified Chinese).
// Usage in components:  const { t } = useLang();  t("Find a sitter", "找保姆")
// Non-React helpers (dates, demo text) read the current language via getLang().
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "zh";
const KEY = "pawneighbor:lang";

let current: Lang = readStored();

function readStored(): Lang {
  try {
    return localStorage.getItem(KEY) === "zh" ? "zh" : "en";
  } catch {
    return "en";
  }
}

/** Current language for plain functions (formatters, scripted demo text). */
export function getLang(): Lang {
  return current;
}

/** Pick a string for the current language outside React. */
export function tr<T>(en: T, zh: T): T {
  return current === "zh" ? zh : en;
}

interface LangCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  /** Return the English or Chinese value for the current language. */
  t: <T>(en: T, zh: T) => T;
}

const Ctx = createContext<LangCtx | null>(null);

export function LangProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(current);
  const setLang = useCallback((l: Lang) => {
    current = l;
    try {
      localStorage.setItem(KEY, l);
    } catch {
      /* ignore */
    }
    setLangState(l);
  }, []);
  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en-CA";
  }, [lang]);
  const value = useMemo<LangCtx>(() => ({ lang, setLang, t: (en, zh) => (lang === "zh" ? zh : en) }), [lang, setLang]);
  // key forces a full re-render so helpers that read getLang() update everywhere
  return (
    <Ctx.Provider value={value}>
      <div key={lang} className="contents">
        {children}
      </div>
    </Ctx.Provider>
  );
}

export function useLang() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useLang must be used inside LangProvider");
  return c;
}
