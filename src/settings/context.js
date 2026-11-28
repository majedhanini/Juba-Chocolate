import { createContext, useContext } from "react";

export const SettingsContext = createContext(null);

// { lang, setLang, toggleLang, theme, toggleTheme, t, tv }
export const useSettings = () => useContext(SettingsContext);
