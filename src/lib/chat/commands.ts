import { experiences, formatPeriod } from "../content/experience.ts";
import { projects } from "../content/projects.ts";
import { skillGroups } from "../content/skills.ts";
import { en } from "../i18n/en.ts";
import { id } from "../i18n/id.ts";
import { localizedPath, stripLocalePrefix, type Locale } from "../i18n/paths.ts";
import { contacts, profile } from "../content/profile.ts";

export type Link = { label: string; href: string };
export type Reply = { text: string; links?: Link[]; navigate?: string; clear?: boolean };

const messages = { en, id };
const sections = {
  home: "",
  about: "#about",
  experience: "#experience",
  projects: "#work",
  skills: "#skills",
  contact: "#contact",
} as const;
type Section = keyof typeof sections;

function sectionLinks(lang: Locale): Record<Section, Link> {
  const { nav, home, chat } = messages[lang];
  const root = localizedPath("/", lang);
  return {
    home: { label: nav.homeLink, href: root },
    about: { label: chat.commands.about, href: root + sections.about },
    experience: { label: nav.experience, href: root + sections.experience },
    projects: { label: home.work, href: root + sections.projects },
    skills: { label: chat.commands.skills, href: root + sections.skills },
    contact: { label: nav.contact, href: root + sections.contact },
  };
}

function isSection(target: string): target is Section {
  return Object.hasOwn(sections, target);
}

export function completions(input: string, lang: Locale): { command: string; description: string }[] {
  const prefix = input.trimStart().toLowerCase().replace(/\s+/g, " ");
  if (!prefix.startsWith("/")) return [];

  if (prefix.startsWith("/goto ")) {
    return Object.entries(sectionLinks(lang))
      .map(([section, { label }]) => ({ command: `/goto ${section}`, description: label }))
      .filter(({ command }) => command.startsWith(prefix));
  }

  return Object.entries(messages[lang].chat.commands)
    .map(([name, description]) => ({ command: `/${name}`, description }))
    .filter(({ command }) => command.startsWith(prefix));
}

function projectLink(project: (typeof projects)[number], lang: Locale): Link {
  return { label: project.name, href: localizedPath(`/projects/${project.id}`, lang) };
}

function catalogLink(lang: Locale): Link {
  return { label: messages[lang].projects.all, href: localizedPath("/projects", lang) };
}

const projectsByDestination = new Map(projects.map((project) => [`project:${project.id}`, project]));

export const destinationIds: string[] = [...Object.keys(sections), "catalog", ...projectsByDestination.keys()];

export function destinationLink(id: string, lang: Locale): Link | undefined {
  if (isSection(id)) return sectionLinks(lang)[id];
  if (id === "catalog") return catalogLink(lang);
  const project = projectsByDestination.get(id);
  if (project) return projectLink(project, lang);
}

export function activeDestination(pathname: string, hash: string): string | undefined {
  const path = stripLocalePrefix(pathname);
  if (hash === "#contact") return "contact";
  if (path === "/") {
    return Object.keys(sections).find((section) => isSection(section) && sections[section] === hash);
  }
  if (path === "/projects") return "catalog";
  if (path.startsWith("/projects/")) {
    const id = `project:${path.slice("/projects/".length)}`;
    if (projectsByDestination.has(id)) return id;
  }
}

function navigate(section: Section, lang: Locale): Reply {
  const { label, href } = sectionLinks(lang)[section];
  return {
    text: lang === "id" ? `Saya buka ${label}.` : `I’ll take you to ${label}.`,
    navigate: href,
  };
}

function commandReply(command: string, lang: Locale): Reply {
  const { chat } = messages[lang];
  const links = sectionLinks(lang);
  const isIndonesian = lang === "id";

  switch (command) {
    case "/help":
      return {
        text: completions("/", lang)
          .map(({ command, description }) => `${command} — ${description}`)
          .join("\n"),
      };
    case "/about":
      return {
        text: isIndonesian
          ? `${profile.name} adalah software engineer. Ia bekerja di sisi frontend dan backend, dari mengembangkan fitur hingga menyempurnakan sistem yang sudah ada.`
          : `${profile.name} is a software engineer who works across the stack, from developing new features to improving existing systems.`,
        links: [links.about],
      };
    case "/experience":
      return {
        text: experiences
          .map((entry) => `- **${entry.role}** · ${entry.organization.name} (${formatPeriod(entry, lang)})`)
          .join("\n"),
        links: [links.experience],
      };
    case "/projects":
      return {
        text: isIndonesian
          ? `Ini proyek web, mobile, dan desktop yang pernah ${profile.nickname} buat.`
          : `Here are some web, mobile, and desktop projects ${profile.nickname} has built.`,
        links: [
          ...projects.map((project) => projectLink(project, lang)),
          catalogLink(lang),
        ],
      };
    case "/skills":
      return {
        text: skillGroups
          .map(({ name, skills }) => `${name} — ${skills.map((skill) => skill.name).join(", ")}`)
          .join("\n"),
        links: [links.skills],
      };
    case "/contact":
      return {
        text: [
          isIndonesian ? `Ini cara menghubungi ${profile.nickname}.` : `Here’s how to get in touch with ${profile.nickname}.`,
          ...contacts.filter(({ type }) => type === "text").map(({ value }) => value),
        ].filter(Boolean).join("\n"),
        links: [
          ...contacts.flatMap(({ link }) => link ? [link] : []),
          links.contact,
        ],
      };
    case "/goto":
      return {
        text: isIndonesian ? "Pilih bagian yang ingin kamu buka." : "Choose a section to open.",
        links: Object.values(links),
      };
    case "/clear":
      return { text: "", clear: true };
  }

  const [name, target, extra] = command.split(" ");
  if (name === "/goto" && target && !extra && isSection(target)) {
    return navigate(target, lang);
  }

  return { text: chat.unknown };
}

export function localReply(input: string, lang: Locale): Reply | undefined {
  const trimmed = input.trim();
  if (trimmed.startsWith("/")) {
    return commandReply(trimmed.toLowerCase().replace(/\s+/g, " "), lang);
  }
}
