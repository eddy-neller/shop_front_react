import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import resourcesToBackend from "i18next-resources-to-backend";

i18n
  .use(LanguageDetector)
  .use(
    resourcesToBackend((lng: string, ns: string) => {
      // Détection automatique de tous les namespaces Auth
      if (ns === "auth" || ns.startsWith("auth-")) {
        return import(`@/features/Auth/locales/${lng}/${ns}.json`);
      }
      if (ns === "gallery") {
        return import(`@/features/Gallery/locales/${lng}/${ns}.json`);
      }
      if (ns === "news" || ns === "news-comment") {
        return import(`@/features/News/locales/${lng}/${ns}.json`);
      }
      if (ns === "contact") {
        return import(`@/features/Contact/locales/${lng}/${ns}.json`);
      }
      if (ns === "forum" || ns.startsWith("forum-")) {
        return import(`@/features/Forum/locales/${lng}/${ns}.json`);
      }
      if (ns === "mailbox") {
        return import(`@/features/Mailbox/locales/${lng}/${ns}.json`);
      }
      if (ns === "jukebox") {
        return import(`@/features/Jukebox/locales/${lng}/${ns}.json`);
      }
      if (ns === "survey") {
        return import(`@/features/Survey/locales/${lng}/${ns}.json`);
      }
      if (ns === "partner") {
        return import(`@/features/Partner/locales/${lng}/${ns}.json`);
      }
      if (ns === "portfolio") {
        return import(`@/features/Portfolio/locales/${lng}/${ns}.json`);
      }
      if (ns === "guestbook") {
        return import(`@/features/Guestbook/locales/${lng}/${ns}.json`);
      }
      if (ns === "user") {
        return import(`@/features/User/locales/${lng}/${ns}.json`);
      }
      if (
        ns === "catalog" ||
        ns === "addresses" ||
        ns === "cart" ||
        ns === "shop-common"
      ) {
        return import(`@/features/Shop/locales/${lng}/${ns}.json`);
      }
      return import(`@/locales/${lng}/${ns}.json`);
    })
  )
  .use(initReactI18next)
  .init({
    fallbackLng: "en",
    supportedLngs: ["en", "fr"],
    detection: {
      order: ["localStorage", "navigator"],
      caches: ["localStorage"],
      lookupLocalStorage: "i18nextLng",
    },
    interpolation: {
      escapeValue: false,
    },
    // Resources are loaded on-demand via resourcesToBackend
    ns: [
      "common",
      "navbar",
      "home",
      "about",
      "contact-us",
      "notFound",
      "auth",
      "auth-forgotPassword",
      "auth-register",
      "auth-registerValidation",
      "contact",
      "user",
      "catalog",
      "addresses",
      "cart",
      "shop-common",
      "guestbook",
      "portfolio",
      "partner",
      "survey",
      "gallery",
      "jukebox",
      "news",
      "news-comment",
      "mailbox",
      "forum",
      "forum-sujet",
      "forum-message",
    ],
    defaultNS: "common",
    react: {
      useSuspense: true,
    },
  });

export default i18n;
