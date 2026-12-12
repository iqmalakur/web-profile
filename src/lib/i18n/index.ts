import { page } from "$app/state";
import { en } from "./en";
import { id } from "./id";
import { localeOf, localizedPath } from "./paths";

const translations = { en, id };

export function locale() {
  return localeOf(page.url.pathname);
}

export function messages() {
  return translations[locale()];
}

export function href(pathname: string) {
  return localizedPath(pathname, locale());
}
