export interface Image {
  src: string;
  alt: string;
}

export type ProjectMedia =
  | ({ type: "image"; label: string } & Image)
  | { type: "video"; label: string; src: string; poster: string; captions?: string };

export interface ProjectLink {
  label: string;
  href: string;
  type: "demo" | "repository" | "download";
}

export interface Project {
  id: string;
  name: string;
  category?: string;
  summary: string;
  cover: Image;
  cardImage?: string;
  description?: string;
  role?: string;
  technologies?: string[];
  media?: ProjectMedia[];
  links?: ProjectLink[];
}

export const projects: Project[] = [
  {
    id: "panara",
    name: "Panara",
    category: "Sports tool",
    summary: "An archery practice tracker with an interactive target and a local session history.",
    description:
      "Configure a target, place arrows directly on the scoring board, and review completed practice sessions. " +
      "Three.js renders the arrows. Practice history is stored in the browser with IndexedDB.",
    cover: {
      src: "/portfolio/panara/scoring-board.webp",
      alt: "Panara scoring board with arrows on concentric target rings",
    },
    technologies: ["Next.js", "React", "TypeScript", "Three.js", "IndexedDB"],
    media: [
      {
        type: "video",
        label: "Practice demo",
        src: "/portfolio/panara/practice-demo.mp4",
        poster: "/portfolio/panara/practice-demo-poster.jpg",
      },
    ],
    links: [{ label: "Visit Panara", href: "https://panara.akur.dev", type: "demo" }],
  },
  {
    id: "chatloid",
    name: "ChatLoid",
    category: "Web application",
    summary: "A real-time chat application with Google sign-in.",
    description:
      "ChatLoid is a web-based chat application that allows users to communicate in real-time quickly and easily. " +
      "This application uses Google Authentication for the login process, ensuring better security and user comfort.",
    cover: { src: "/portfolio/chatloid.png", alt: "ChatLoid interface mockup" },
    technologies: [
      "TypeScript", "NestJS", "Next.js", "TailwindCSS", "PostgreSQL",
      "MongoDB", "Prisma ORM", "Socket.io", "Google OAuth 2.0", "Docker",
    ],
    links: [
      { label: "Live demo", href: "https://chatloid-web.vercel.app", type: "demo" },
      {
        label: "Frontend repository",
        href: "https://github.com/iqmalakur/chatloid-web",
        type: "repository",
      },
      {
        label: "Backend repository",
        href: "https://github.com/iqmalakur/chatloid-api",
        type: "repository",
      },
    ],
  },
  {
    id: "akurblog",
    name: "AkurBlog",
    category: "Web application",
    summary: "A Laravel blog with article categories and authenticated publishing tools.",
    description:
      "AkurBlog is a simple blog website built with Laravel. It allows users to read posts by category " +
      "and provides basic article management with user authentication.",
    cover: { src: "/portfolio/akurblog.png", alt: "AkurBlog article interface" },
    technologies: ["PHP", "Laravel", "MySQL", "Blade", "TailwindCSS", "Docker"],
    links: [
      { label: "Live demo", href: "https://akurblog.onrender.com/", type: "demo" },
      { label: "Repository", href: "https://github.com/iqmalakur/akurblog", type: "repository" },
    ],
  },
  {
    id: "together-safe",
    name: "TogetherSafe",
    category: "Android application",
    summary: "An Android app that combines community incident reports with map-based route recommendations.",
    description:
      "TogetherSafe is an Android-based application designed to enhance community safety. " +
      "This application allows users to report incidents directly, display incident data on an interactive map, " +
      "and provide safe route recommendations based on incident information collected through " +
      "crowdsourcing mechanisms.",
    cover: { src: "/portfolio/togethersafe.png", alt: "TogetherSafe Android app mockup" },
    cardImage: "/portfolio/togethersafe-card.webp",
    technologies: [
      "TypeScript", "NestJS", "PostgreSQL", "PostGIS", "pgRouting", "Kotlin",
      "Jetpack Compose", "Nominatim", "Mapbox", "Prisma", "Docker",
    ],
    links: [
      {
        label: "Download APK",
        href: "https://github.com/iqmalakur/together-safe-app/releases/download/v0.4.0/TogetherSafe.apk",
        type: "download",
      },
      {
        label: "Android repository",
        href: "https://github.com/iqmalakur/together-safe-app",
        type: "repository",
      },
      {
        label: "Backend repository",
        href: "https://github.com/iqmalakur/together-safe-api",
        type: "repository",
      },
    ],
  },
  {
    id: "learnteach",
    name: "LearNteach",
    category: "Web application",
    summary: "An English learning website with a community for students and instructors.",
    description:
      "LearNteach is an interactive website for learning English. With the Community feature, " +
      "users can improve their English skills through direct interaction with other users learning in the same class " +
      "and guided by experienced instructors.",
    cover: { src: "/portfolio/learnteach.png", alt: "LearNteach website mockup" },
    technologies: ["HTML/CSS", "JavaScript", "Bootstrap 5", "Express JS", "MySQL", "Socket.io"],
    links: [
      { label: "Repository", href: "https://github.com/iqmalakur/LearNteach", type: "repository" },
    ],
  },
  {
    id: "todocible-api",
    name: "ToDocible API",
    category: "REST API",
    summary: "A lightweight Go API for managing task lists.",
    description:
      "ToDocible API is a simple RESTful API for managing task lists (todolist) built using Golang. " +
      "This API is designed to be lightweight, fast, and easy to use, making it easy to integrate into " +
      "various productivity applications or personal projects.",
    cover: { src: "/portfolio/todocible.png", alt: "ToDocible API project mockup" },
    technologies: ["Golang"],
    links: [
      { label: "Repository", href: "https://github.com/iqmalakur/todocible-api", type: "repository" },
    ],
  },
  {
    id: "quiz-master",
    name: "QuizMaster",
    category: "Desktop application",
    summary: "A cross-platform Java quiz app for practice and classroom activities.",
    description:
      "Quiz Master is a simple multiplatform desktop quiz application made using Java. " +
      "This application is designed to support various needs, from personal practice " +
      "to interactive learning activities in class.",
    cover: { src: "/portfolio/quiz-master.png", alt: "QuizMaster desktop application mockup" },
    technologies: ["Java"],
    links: [
      {
        label: "Download ZIP",
        href: "https://github.com/iqmalakur/quiz-master/raw/main/QuizMaster.zip",
        type: "download",
      },
      { label: "Repository", href: "https://github.com/iqmalakur/quiz-master", type: "repository" },
    ],
  },
];

const highlightedIds = ["panara", "together-safe", "chatloid"];
const projectsById = new Map(projects.map((project) => [project.id, project]));

if (projects.some(({ id }) => !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id))) {
  throw new Error("Project IDs must use lowercase URL slugs.");
}

if (projectsById.size !== projects.length) {
  throw new Error("Project IDs must be unique.");
}

if (new Set(highlightedIds).size !== highlightedIds.length) {
  throw new Error("Highlighted project IDs must be unique.");
}

export function getProject(id: string) {
  return projectsById.get(id);
}

export const highlightedProjects = highlightedIds.map((id) => {
  const project = getProject(id);

  if (!project) throw new Error(`Unknown highlighted project ID: ${id}`);

  return project;
});
