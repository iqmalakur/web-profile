export type Contact = {
  type: "email" | "phone" | "domain" | "social" | "url" | "text";
  value: string;
  label?: string;
  context?: string;
};

export const profile = {
  nickname: "Iqmal",
  name: "Iqmal Akbar Kurnia",
  lastName: "Akbar Kurnia",
  brand: "AKUR",
  // Each key becomes a placeholder. Empty values are omitted everywhere.
  contacts: {
    email: { type: "email", value: "iakbarkurnia@gmail.com" },
    phone: { type: "phone", value: "" },
    contact: { type: "text", context: "contactNote", value: "" },
    domain: { type: "domain", context: "personalWebsite", value: "akur.dev" },
    github: { type: "social", label: "GitHub", value: "https://github.com/iqmalakur" },
    linkedin: { type: "social", label: "LinkedIn", value: "https://www.linkedin.com/in/iqmalakur/" },
    instagram: { type: "social", label: "Instagram", value: "https://instagram.com/iqmal.akur" },
  } satisfies Record<string, Contact>,
};

function contactHref(type: Contact["type"], value: string) {
  switch (type) {
    case "text": return;
    case "email": return "mailto:" + value;
    case "phone": return "tel:" + value.replace(/[^\d+]/g, "");
    case "domain": return "https://" + value;
    case "url":
    case "social":
      if (!/^https?:\/\//i.test(value)) throw new Error("Public links must start with https:// or http://");
      return value;
  }
}

export function publicContacts(source: Record<string, Contact>) {
  return Object.entries(source).flatMap(([key, contact]) => {
    const value = contact.value.trim();
    if (!value) return [];
    const { type, context, label } = contact;
    const field = context ?? (type === "social" ? key + "Profile" : key);
    const href = contactHref(type, value);
    const link = href ? { label: label ?? (type === "social" ? key : value), href } : undefined;
    return [{ key, field, type, value, link }];
  });
}

export const contacts = publicContacts(profile.contacts);
export const socialLinks = contacts.flatMap(({ type, link }) => type === "social" && link ? [link] : []);
