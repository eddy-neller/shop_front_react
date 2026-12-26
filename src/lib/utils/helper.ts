import { formatDistance, parseISO } from "date-fns";
import { fr, enUS } from "date-fns/locale";
import { filesize } from "filesize";
import { MINUTE_MS } from "@/lib/time/clockStore";

// `now` vient de `useNow()` : lire l'heure ici figerait le texte, que le React
// Compiler garde tant que ses arguments ne changent pas.
const diffForHumans = (
  date: string | Date,
  now: number,
  locale: "fr" | "en" = "en"
): string => {
  const parsedDate = typeof date === "string" ? parseISO(date) : date;
  const time = parsedDate.getTime();
  // `now` est le début de la minute : une date de cette même minute vient de
  // passer, elle n'est pas à venir.
  const isCurrentMinute = time > now && time < now + MINUTE_MS;

  return formatDistance(isCurrentMinute ? now : parsedDate, now, {
    addSuffix: true,
    locale: locale === "fr" ? fr : enUS,
  });
};

const truncate = (
  text: string | undefined | null,
  chars: number = 25
): string => {
  if (!text) return "";
  if (text.length <= chars) {
    return text;
  }

  const sliced = text.slice(0, chars + 1);
  const lastSpaceIndex = sliced.lastIndexOf(" ");
  const cut = lastSpaceIndex !== -1 ? sliced.slice(0, lastSpaceIndex) : sliced;

  return cut + "...";
};

const supRepLettre = (
  str: string | undefined | null,
  limit: number = 7
): string => {
  if (!str) return "";
  const regex = new RegExp(`(.)\\1{${limit},}`, "g");
  return str.replace(regex, "$1");
};

const coupeMot = (
  str: string | undefined | null,
  length: number = 20
): string => {
  if (!str) return "";
  const regex = new RegExp(`([^ ]{${length}})`, "g");
  return str.replace(regex, "$1 ");
};

const formatFileSize = (octets: number): string => {
  return filesize(octets, { locale: "fr", round: 2, base: 2 });
};

// Durée de lecture en « m:ss » (« 1:05:09 » au-delà d'une heure). Une valeur
// inconnue (NaN, négative) vaut « 0:00 ».
const formatDuration = (seconds: number): string => {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const secs = String(total % 60).padStart(2, "0");

  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${secs}`
    : `${minutes}:${secs}`;
};

const DATE_OPTIONS_WITH_TIME: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
};

const DATE_OPTIONS_WITHOUT_TIME: Intl.DateTimeFormatOptions = {
  year: "numeric",
  month: "long",
  day: "numeric",
};

// Même logique que pour les prix, mais limitée aux deux jeux d'options par
// défaut : des options sur mesure ne sont pas une clé de cache fiable.
const dateFormatters = new Map<string, Intl.DateTimeFormat>();

const getDateFormatter = (
  locale: string,
  showTime: boolean
): Intl.DateTimeFormat => {
  const key = `${locale}|${showTime}`;
  const cached = dateFormatters.get(key);

  if (cached) return cached;

  const formatter = new Intl.DateTimeFormat(
    locale,
    showTime ? DATE_OPTIONS_WITH_TIME : DATE_OPTIONS_WITHOUT_TIME
  );
  dateFormatters.set(key, formatter);

  return formatter;
};

const formatDate = (
  date: string,
  locale: string = "en-US",
  showTime: boolean = true,
  options?: Intl.DateTimeFormatOptions
) => {
  const parsedDate = new Date(date);

  // Chaîne vide plutôt qu'un "Invalid Date" affiché à l'utilisateur — et
  // Intl.DateTimeFormat.format() lèverait un RangeError sur une date invalide.
  if (Number.isNaN(parsedDate.getTime())) return "";

  // Options sur mesure : pas une clé de cache fiable, on garde le chemin natif.
  if (options) return parsedDate.toLocaleDateString(locale, options);

  return getDateFormatter(locale, showTime).format(parsedDate);
};

// Construire un Intl.NumberFormat coûte bien plus cher que de formater avec :
// on les garde par couple (locale, devise). Le cache reste borné en pratique
// (2 langues x les devises du backend).
const priceFormatters = new Map<string, Intl.NumberFormat>();

const getPriceFormatter = (
  locale: string,
  currency: string
): Intl.NumberFormat => {
  const key = `${locale}|${currency}`;
  const cached = priceFormatters.get(key);

  if (cached) return cached;

  const formatter = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  });
  priceFormatters.set(key, formatter);

  return formatter;
};

const formatPrice = (
  price: number,
  locale: string,
  currency: string = "EUR"
): string => {
  return getPriceFormatter(locale, currency).format(price);
};

export {
  truncate,
  diffForHumans,
  supRepLettre,
  coupeMot,
  formatFileSize,
  formatDuration,
  formatDate,
  formatPrice,
};
