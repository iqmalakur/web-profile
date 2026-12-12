export const languages = { en: "English", id: "Bahasa Indonesia" };
export type Locale = keyof typeof languages;
export type Localized = Record<Locale, string>;

export function localeOf(pathname: string): Locale {
  return pathname === "/id" || pathname.startsWith("/id/") ? "id" : "en";
}

export function localizedPath(pathname: string, locale: Locale) {
  const path = localeOf(pathname) === "id" ? pathname.slice(3) || "/" : pathname;

  if (locale === "en") return path;

  return path === "/" ? "/id" : `/id${path}`;
}
