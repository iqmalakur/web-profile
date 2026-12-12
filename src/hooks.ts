import type { Reroute } from "@sveltejs/kit";
import { localizedPath } from "$lib/i18n/paths";

// Both language URLs use the same components and project slugs.
export const reroute: Reroute = ({ url }) => localizedPath(url.pathname, "en");
