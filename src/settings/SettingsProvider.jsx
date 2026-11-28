import { useEffect, useState } from "react";
import { SettingsContext } from "./context";
import en from "../i18n/en";
import ar, { arValues } from "../i18n/ar";

const dicts = { en, ar };

// اللغة والثيم بينحفظوا للأبد (مش جزء من رحلة الطلب)
const LANG_KEY = "juba-lang";
const THEME_KEY = "juba-theme";

export default function SettingsProvider({ children }) {
  const [lang, setLang] = useState(
    () => localStorage.getItem(LANG_KEY) || "ar",
  );
  const [theme, setTheme] = useState(
    () => localStorage.getItem(THEME_KEY) || "light",
  );

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // t("cart.total") أو t("recs.pieces", { n: 3, total: 6 })
  const t = (path, vars = {}) => {
    const text =
      path.split(".").reduce((o, k) => o?.[k], dicts[lang]) ??
      path.split(".").reduce((o, k) => o?.[k], en) ??
      path;
    return typeof text === "string"
      ? text.replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "")
      : text;
  };

  // ترجمة قيمة من البيانات: tv("Dark") => "داكنة"
  const tv = (value) => (lang === "ar" ? arValues[value] || value : value);

  const value = {
    lang,
    setLang,
    toggleLang: () => setLang((l) => (l === "ar" ? "en" : "ar")),
    theme,
    toggleTheme: () => setTheme((x) => (x === "dark" ? "light" : "dark")),
    t,
    tv,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}
