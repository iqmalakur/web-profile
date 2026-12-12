import type { Handle } from "@sveltejs/kit";
import { localeOf } from "$lib/i18n/paths";

export const handle: Handle = ({ event, resolve }) => {
  const locale = localeOf(event.url.pathname);

  return resolve(event, {
    transformPageChunk: ({ html }) =>
      html.replace('<html lang="en">', `<html lang="${locale}">`),
  });
};
