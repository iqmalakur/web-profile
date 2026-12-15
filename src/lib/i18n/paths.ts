export const languages = { id: "Bahasa Indonesia", en: "English" };
export type Locale = keyof typeof languages;
export type Localized = Record<Locale, string>;

export function localeOf(pathname: string): Locale {
  return pathname === "/en" || pathname.startsWith("/en/") ? "en" : "id";
}

export function stripLocalePrefix(pathname: string) {
  return pathname.replace(/^\/en(?:\/+|$)/, "/");
}

export function localizedPath(pathname: string, locale: Locale) {
  const path = stripLocalePrefix(pathname);

  if (locale === "id") return path;

  return path === "/" ? "/en" : `/en${path}`;
}
