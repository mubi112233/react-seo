import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import Backend from "i18next-http-backend";

const storedLng = typeof window !== "undefined" ? localStorage.getItem("i18n-language") : null;
// Use Vite's BASE_URL if provided and ensure it ends with a trailing slash
const rawBaseUrl = (import.meta as unknown as { env?: Record<string, string | undefined> }).env?.BASE_URL || "/";
const BASE_URL = rawBaseUrl.endsWith("/") ? rawBaseUrl : `${rawBaseUrl}/`;

i18n
  .use(Backend)
  .use(initReactI18next)
  .init({
    lng: storedLng || "en",
    fallbackLng: "en",
    supportedLngs: ["en", "de"],
    // Ensure de-DE and similar map to de, and en-* to en
    load: "languageOnly",
    interpolation: { escapeValue: false },
    react: { useSuspense: false },
    backend: {
      // Use BASE_URL when app is deployed under a subpath
      loadPath: `${BASE_URL}locales/{{lng}}/translation.json`,
    }
  });

// Keep <html lang="..."> in sync
i18n.on("languageChanged", (lng) => {
  if (typeof document !== "undefined") {
    document.documentElement.lang = lng;
  }
  try {
    localStorage.setItem("i18n-language", lng);
  } catch {
    void 0;
  }
});

export default i18n;
