import type { Reroute } from "@sveltejs/kit";
import { stripLocalePrefix } from "$lib/i18n/paths";

// Both language URLs use the same components and project slugs.
export const reroute: Reroute = ({ url }) => stripLocalePrefix(url.pathname);
