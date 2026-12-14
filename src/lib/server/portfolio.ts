import { completions, destinationIds } from "../chat/commands.ts";
import { contactContext, maskIdentity } from "../chat/identity.ts";
import { experiences, formatPeriod } from "../content/experience.ts";
import { highlightedProjects, projects } from "../content/projects.ts";
import { skillGroups } from "../content/skills.ts";
import { en } from "../i18n/en.ts";
import { id } from "../i18n/id.ts";
import type { Locale } from "../i18n/paths.ts";

export function portfolioContext(lang: Locale, active?: string) {
  const { home, map, cube } = lang === "id" ? id : en;
  const portfolio = {
    active,
    destinations: destinationIds,
    home: {
      role: "Software Engineer",
      intro: home.intro,
      desk: "SvelteKit and Three.js. Drag to rotate, toggle the lamp, rustle the plant, tap the monitor to enlarge. " +
        "Read the solver code in VS Code. Select Chrome in the monitor taskbar to play with the 3×3 cube. " +
        "Drag the center to rotate, swipe tiles to turn, scramble or solve with cubejs (Kociemba) or reverse move history.",
      shortcuts: cube.instructions,
    },
    about: home.paragraphs,
    experience: experiences.map((entry) => ({
      role: entry.role,
      organization: `{${entry.organization.key}}`,
      period: formatPeriod(entry, lang),
      summary: entry.summary[lang],
      highlights: entry.highlights?.map((highlight) => highlight[lang]),
      tools: entry.tools,
    })),
    projects: highlightedProjects.map((p) => p.id),
    catalog: projects.map((p) => ({
      id: p.id, name: p.name, category: p.category?.[lang], summary: p.summary[lang],
      description: p.description?.[lang], role: p.role?.[lang], stack: p.technologies,
      media: p.media?.map((item) => ({ type: item.type, label: item.label[lang] })),
      resources: p.links?.map((link) => ({ type: link.type, label: link.label[lang] })),
      interactiveMap: p.id === "together-safe" ? map.steps : undefined,
    })),
    skills: skillGroups.map((group) => [group.name, group.skills.map((skill) => skill.name)]),
    contact: contactContext,
    terminal: {
      commands: completions("/", lang),
      goto: completions("/goto ", lang).map((entry) => entry.command),
      help: "Type / for suggestions. Minimize keeps the conversation in this page. Reload or /clear removes local history. " +
        "Open the privacy policy below the input with Learn more / Selengkapnya. The site supports English and Indonesian.",
    },
  };

  return JSON.stringify(portfolio, (_, value) => typeof value === "string" ? maskIdentity(value) : value);
}
