import { experiences, type Organization } from "../content/experience.ts";
import { contacts, profile } from "../content/profile.ts";

const token = /\{([\w-]+)\}/gi;
const escapeRegExp = (value: string) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const digits = (value: string) => value.replace(/\D/g, "");
const normalizeAlias = (value: string) => value.toLowerCase().replace(/\s+/g, " ");

function identityPattern(names: Iterable<string>) {
  const aliases = [...names]
    .sort((a, b) => b.length - a.length)
    .map((alias) => escapeRegExp(alias).replace(/ +/g, String.raw`\s+`))
    .join("|");
  const start = String.raw`(?<![\p{L}\p{N}_])`;
  const end = String.raw`(?![\p{L}\p{N}_])`;
  const urlChars = String.raw`[^\s<>()\[\]{}"']`;
  const urlEnd = String.raw`[^\s<>()\[\]{}"'.,!?;:]`;
  const urlTail = String.raw`(?:[/#?](?:${urlChars}*${urlEnd})?)?`;
  const bareHost = String.raw`(?:[\w-]+\.)+(?:com|org|net|dev|io|app|me|id|co|uk|edu|gov|info|biz|ai|xyz|social|tech|online|site)(?![\w-]|\.[\w-])`;
  const secret = String.raw`(?:sk-[\w-]{12,}|AIza[\w-]{20,}|gsk_[\w-]{12,}|gh[pousr]_[\w-]{12,}|github_pat_[\w-]{12,}|A(?:KIA|SIA)[A-Z0-9]{16}|xox[baprs]-[\w-]{12,}|eyJ[\w-]+\.[\w-]+\.[\w-]+|Bearer\s+[\w.+/=-]{11,}[\w+/=-]|(?:api[_ -]?key|access[_ -]?token|secret[_ -]?key|token)\s*[:=]\s*(?:"[^"\s]{8,}"|'[^'\s]{8,}'|[\w.+/=-]{7,}[\w+/=-]))`;
  return new RegExp([
    String.raw`(?<placeholder>${token.source})`,
    String.raw`${start}(?<secret>${secret})${end}`,
    String.raw`${start}(?<email>(?:mailto:)?[\p{L}\p{N}_.%+-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,})${end}`,
    String.raw`${start}(?<url>(?:https?|ftp)://(?:${urlChars}*${urlEnd})|(?:${bareHost}|www\.[\w.-]*[\w-])${urlTail})`,
    String.raw`${start}(?<phone>(?:tel:)?\+?\(?\d(?:[\d ().-]*\d)?)${end}`,
    String.raw`${start}(?<handle>@[\p{L}\p{N}_]+(?:[.-][\p{L}\p{N}_]+)*)`,
    String.raw`${start}(?<alias>${aliases})${end}`,
  ].join("|"), "giu");
}

export function createIdentity(entries: typeof contacts, organizations: Organization[] = []) {
  const values = new Map<string, string>([
    ["nickname", profile.nickname],
    ["name", profile.name],
    ["last_name", profile.lastName],
    ["brand", profile.brand],
  ]);
  const aliases = new Map<string, string>();
  const handles = new Map<string, string>();
  const emails = new Map<string, string>();
  const phones = new Map<string, string>();
  const domains = new Map<string, string>();
  const urls: { key: string; host: string; path: string }[] = [];
  const fields = new Map<string, string>();

  for (const { key, field, type, value } of entries) {
    if (!/^[a-z][a-z0-9_]*$/.test(key) || key.startsWith("visitor_") || values.has(key) || fields.has(field)) {
      throw new Error(`Invalid or duplicate public contact: ${key} (${field})`);
    }
    values.set(key, value);
    const placeholder = `{${key}}`;
    fields.set(field, placeholder);
    const lower = value.toLowerCase();
    switch (type) {
      case "email":
        emails.set(lower, key);
        aliases.set(lower.split("@")[0], placeholder);
        break;
      case "phone":
        phones.set(digits(value), key);
        break;
      case "domain":
        domains.set(lower, key);
        aliases.set(lower, placeholder);
        break;
      case "text":
        aliases.set(normalizeAlias(value), placeholder);
        break;
      case "social":
      case "url": {
        const url = new URL(value);
        const host = url.hostname.replace(/^www\./, "");
        const path = url.pathname.toLowerCase().replace(/\/$/, "");
        urls.push({ key, host, path });
        aliases.set(host + path, placeholder);
        const handle = path.split("/").at(-1)?.replace(/^@/, "");
        if (type === "social" && handle && !handles.has(handle)) {
          handles.set(handle, placeholder);
          aliases.set(handle, placeholder);
        }
        break;
      }
    }
  }

  // Prefer specific profile URLs and full names over shorter aliases.
  urls.sort((a, b) => b.path.length - a.path.length);
  for (const word of profile.name.split(/\s+/)) aliases.set(normalizeAlias(word), "{name}");
  aliases.set(normalizeAlias(profile.name), "{name}");
  aliases.set(normalizeAlias(profile.nickname), "{nickname}");
  aliases.set(normalizeAlias(profile.lastName), "{last_name}");
  aliases.set(normalizeAlias(profile.brand), "{brand}");
  aliases.set(normalizeAlias(profile.nickname + profile.brand), "{nickname} {brand}");

  // Organization tokens can be restored in replies but are never contact channels.
  const reserved = new Set(values.keys());
  for (const { key, name, aliases: variants = [], website } of organizations) {
    if (!/^(company|institution)_\d+$/.test(key) || reserved.has(key) ||
        !name.trim() || (values.has(key) && values.get(key) !== name)) {
      throw new Error(`Invalid or conflicting organization: ${key}`);
    }
    values.set(key, name);
    const token = `{${key}}`;
    for (const variant of [name, ...variants]) {
      const alias = normalizeAlias(variant.trim());
      if (!alias || (aliases.has(alias) && aliases.get(alias) !== token)) {
        throw new Error(`Invalid or conflicting organization alias: ${alias}`);
      }
      aliases.set(alias, token);
    }
    if (website) {
      const host = new URL(website).hostname.replace(/^www\./, "");
      if (domains.has(host) && domains.get(host) !== key) {
        throw new Error(`Conflicting organization domain: ${host}`);
      }
      domains.set(host, key);
    }
  }
  const patterns = identityPattern(aliases.keys());

  function maskIdentity(text: string): string {
    return text.replace(patterns, (match, ...args) => {
      const groups: Record<string, string | undefined> = args.at(-1);
      const value = match.toLowerCase();
      if (groups.placeholder) return match;
      if (groups.secret) return "{visitor_secret}";
      if (groups.email) {
        const key = emails.get(value.replace(/^mailto:/, ""));
        return key ? `{${key}}` : "{visitor_email}";
      }
      if (groups.url) {
        if (value === "socket.io") return match;
        const url = URL.parse(value.includes("://") ? value : `https://${value}`);
        if (url && !url.username && !url.password) {
          const host = url.hostname.replace(/^www\./, "");
          const link = urls.find((item) => item.host === host &&
            (url.pathname === item.path || url.pathname.startsWith(item.path + "/")));
          if (link) return `{${link.key}}`;
          for (const [domain, key] of domains) {
            if (host === domain || host.endsWith("." + domain)) return `{${key}}`;
          }
        }
        return "{visitor_url}";
      }
      if (groups.phone) {
        const number = digits(match);
        const key = phones.get(number);
        if (key) return `{${key}}`;
        if (value.startsWith("tel:") || (number.length >= 7 && !/^\d{4}-\d{2}-\d{2}$/.test(match))) {
          return "{visitor_phone}";
        }
        return match;
      }
      if (groups.handle) return handles.get(value.slice(1)) ?? "{visitor_handle}";
      return aliases.get(normalizeAlias(match)) ?? "{visitor_handle}";
    });
  }

  function restoreIdentity(text: string, lang: "en" | "id"): string {
    const unavailable = lang === "id" ? "tidak tersedia untuk umum" : "not publicly available";
    return text.replace(token, (_, label: string) => values.get(label.toLowerCase()) ?? unavailable);
  }

  return { contactContext: Object.fromEntries(fields), maskIdentity, restoreIdentity };
}

export const { contactContext, maskIdentity, restoreIdentity } = createIdentity(
  contacts, experiences.map(({ organization }) => organization),
);
