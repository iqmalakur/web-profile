import type { Localized } from "$lib/i18n/paths";

export interface Image {
  src: string;
  alt: Localized;
}

export type ProjectMedia =
  | ({ type: "image"; label: Localized } & Image)
  | { type: "video"; label: Localized; src: string; poster: string; captions?: string };

export interface ProjectLink {
  label: Localized;
  href: string;
  type: "demo" | "repository" | "download";
}

export interface Project {
  id: string;
  name: string;
  category?: Localized;
  summary: Localized;
  cover: Image;
  cardImage?: string;
  description?: Localized;
  role?: Localized;
  technologies?: string[];
  media?: ProjectMedia[];
  links?: ProjectLink[];
}

export const projects: Project[] = [
  {
    id: "panara",
    name: "Panara",
    category: { en: "Sports tool", id: "Aplikasi olahraga" },
    summary: {
      en: "An archery practice tracker with an interactive target and a local session history.",
      id: "Aplikasi untuk mencatat skor panahan di target interaktif dan menyimpan " +
        "riwayat latihan di perangkat.",
    },
    description: {
      en: "Configure a target, place arrows directly on the scoring board, and review completed " +
        "practice sessions. Three.js renders the arrows. Practice history is stored in the " +
        "browser with IndexedDB.",
      id: "Di Panara, kamu bisa mengatur target, menandai posisi anak panah langsung di papan " +
        "skor, lalu meninjau kembali sesi latihan. Saya menggunakan Three.js untuk menampilkan " +
        "anak panah dan IndexedDB untuk menyimpan riwayat latihan di browser.",
    },
    cover: {
      src: "/portfolio/panara/scoring-board.webp",
      alt: {
        en: "Panara scoring board with arrows on concentric target rings",
        id: "Papan skor Panara dengan anak panah di lingkaran target",
      },
    },
    technologies: ["Next.js", "React", "TypeScript", "Three.js", "IndexedDB"],
    media: [
      {
        type: "video",
        label: { en: "Practice demo", id: "Demo latihan" },
        src: "/portfolio/panara/practice-demo.mp4",
        poster: "/portfolio/panara/practice-demo-poster.jpg",
      },
    ],
    links: [
      {
        label: { en: "Visit Panara", id: "Buka Panara" },
        href: "https://panara.akur.dev",
        type: "demo",
      },
    ],
  },
  {
    id: "chatloid",
    name: "ChatLoid",
    category: { en: "Web application", id: "Aplikasi web" },
    summary: {
      en: "A real-time chat application with Google sign-in.",
      id: "Aplikasi chat real-time dengan login lewat akun Google.",
    },
    description: {
      en: "ChatLoid is a web-based chat application that allows users to communicate in " +
        "real-time quickly and easily. This application uses Google Authentication for the " +
        "login process, ensuring better security and user comfort.",
      id: "Dengan ChatLoid, kamu bisa bertukar pesan secara real-time lewat browser. " +
        "Cukup login dengan akun Google tanpa perlu membuat kata sandi baru.",
    },
    cover: {
      src: "/portfolio/chatloid.png",
      alt: {
        en: "ChatLoid interface mockup",
        id: "Tampilan percakapan di ChatLoid",
      },
    },
    technologies: [
      "TypeScript", "NestJS", "Next.js", "Tailwind CSS", "PostgreSQL",
      "MongoDB", "Prisma ORM", "Socket.io", "Google OAuth 2.0", "Docker",
    ],
    links: [
      {
        label: { en: "Live demo", id: "Live demo" },
        href: "https://chatloid-web.vercel.app",
        type: "demo",
      },
      {
        label: { en: "Frontend repository", id: "Repo frontend" },
        href: "https://github.com/iqmalakur/chatloid-web",
        type: "repository",
      },
      {
        label: { en: "Backend repository", id: "Repo backend" },
        href: "https://github.com/iqmalakur/chatloid-api",
        type: "repository",
      },
    ],
  },
  {
    id: "akurblog",
    name: "AkurBlog",
    category: { en: "Web application", id: "Aplikasi web" },
    summary: {
      en: "A Laravel blog with article categories and authenticated publishing tools.",
      id: "Blog berbasis Laravel dengan kategori artikel dan halaman khusus untuk penulis.",
    },
    description: {
      en: "AkurBlog is a simple blog website built with Laravel. It allows users to read posts " +
        "by category and provides basic article management with user authentication.",
      id: "Saya membuat AkurBlog dengan Laravel. Pembaca bisa menjelajahi tulisan berdasarkan " +
        "kategori, sementara penulis bisa masuk untuk mengelola dan menerbitkan artikel.",
    },
    cover: {
      src: "/portfolio/akurblog.png",
      alt: {
        en: "AkurBlog article interface",
        id: "Tampilan artikel di AkurBlog",
      },
    },
    technologies: ["PHP", "Laravel", "MySQL", "Blade", "Tailwind CSS", "Docker"],
    links: [
      {
        label: { en: "Live demo", id: "Live demo" },
        href: "https://akurblog.onrender.com/",
        type: "demo",
      },
      {
        label: { en: "Repository", id: "Repo GitHub" },
        href: "https://github.com/iqmalakur/akurblog",
        type: "repository",
      },
    ],
  },
  {
    id: "together-safe",
    name: "TogetherSafe",
    category: { en: "Android application", id: "Aplikasi Android" },
    summary: {
      en: "An Android app that combines community incident reports with map-based route " +
        "recommendations.",
      id: "Aplikasi Android yang menyarankan rute perjalanan berdasarkan laporan warga.",
    },
    description: {
      en: "TogetherSafe is an Android-based application designed to enhance community safety. " +
        "This application allows users to report incidents directly, display incident data on " +
        "an interactive map, and provide safe route recommendations based on incident " +
        "information collected through crowdsourcing mechanisms.",
      id: "Dengan TogetherSafe, warga bisa melaporkan kejadian di sekitar mereka dan melihat " +
        "lokasi laporan lain di peta interaktif. Aplikasi ini menggunakan kumpulan laporan " +
        "tersebut untuk menyarankan rute yang lebih aman.",
    },
    cover: {
      src: "/portfolio/togethersafe.png",
      alt: {
        en: "TogetherSafe Android app mockup",
        id: "Tampilan aplikasi TogetherSafe di Android",
      },
    },
    cardImage: "/portfolio/togethersafe-card.webp",
    technologies: [
      "TypeScript", "NestJS", "PostgreSQL", "PostGIS", "pgRouting", "Kotlin",
      "Jetpack Compose", "Nominatim", "Mapbox", "Prisma", "Docker",
    ],
    links: [
      {
        label: { en: "Download APK", id: "Unduh APK" },
        href: "https://github.com/iqmalakur/together-safe-app/releases/download/v0.4.0/TogetherSafe.apk",
        type: "download",
      },
      {
        label: { en: "Android repository", id: "Repo Android" },
        href: "https://github.com/iqmalakur/together-safe-app",
        type: "repository",
      },
      {
        label: { en: "Backend repository", id: "Repo backend" },
        href: "https://github.com/iqmalakur/together-safe-api",
        type: "repository",
      },
    ],
  },
  {
    id: "learnteach",
    name: "LearNteach",
    category: { en: "Web application", id: "Aplikasi web" },
    summary: {
      en: "An English learning website with a community for students and instructors.",
      id: "Situs belajar bahasa Inggris dengan fitur komunitas untuk peserta dan pengajar.",
    },
    description: {
      en: "LearNteach is an interactive website for learning English. With the Community " +
        "feature, users can improve their English skills through direct interaction with other " +
        "users learning in the same class and guided by experienced instructors.",
      id: "Lewat fitur Community di LearNteach, kamu bisa berlatih bahasa Inggris bersama " +
        "teman sekelas dengan bimbingan pengajar berpengalaman.",
    },
    cover: {
      src: "/portfolio/learnteach.png",
      alt: {
        en: "LearNteach website mockup",
        id: "Tampilan situs LearNteach",
      },
    },
    technologies: ["HTML/CSS", "JavaScript", "Bootstrap 5", "Express JS", "MySQL", "Socket.io"],
    links: [
      {
        label: { en: "Repository", id: "Repo GitHub" },
        href: "https://github.com/iqmalakur/LearNteach",
        type: "repository",
      },
    ],
  },
  {
    id: "todocible-api",
    name: "ToDocible API",
    category: { en: "REST API", id: "REST API" },
    summary: {
      en: "A lightweight Go API for managing task lists.",
      id: "API ringan berbasis Go untuk mengelola daftar tugas.",
    },
    description: {
      en: "ToDocible API is a simple RESTful API for managing task lists (todolist) built using " +
        "Golang. This API is designed to be lightweight, fast, and easy to use, making it easy " +
        "to integrate into various productivity applications or personal projects.",
      id: "Saya membuat ToDocible API dengan Go untuk mengelola daftar tugas. REST API ini " +
        "ringan dan mudah diintegrasikan ke aplikasi produktivitas atau proyek pribadi.",
    },
    cover: {
      src: "/portfolio/todocible.png",
      alt: {
        en: "ToDocible API project mockup",
        id: "Tampilan proyek ToDocible API",
      },
    },
    technologies: ["Golang"],
    links: [
      {
        label: { en: "Repository", id: "Repo GitHub" },
        href: "https://github.com/iqmalakur/todocible-api",
        type: "repository",
      },
    ],
  },
  {
    id: "quiz-master",
    name: "QuizMaster",
    category: { en: "Desktop application", id: "Aplikasi desktop" },
    summary: {
      en: "A cross-platform Java quiz app for practice and classroom activities.",
      id: "Aplikasi kuis desktop berbasis Java untuk latihan mandiri dan kuis interaktif di kelas.",
    },
    description: {
      en: "Quiz Master is a simple multiplatform desktop quiz application made using Java. This " +
        "application is designed to support various needs, from personal practice to " +
        "interactive learning activities in class.",
      id: "QuizMaster saya buat dengan Java dan bisa digunakan di berbagai sistem operasi. " +
        "Kamu bisa memakainya untuk menguji pemahaman sendiri atau mengadakan kuis bersama di kelas.",
    },
    cover: {
      src: "/portfolio/quiz-master.png",
      alt: {
        en: "QuizMaster desktop application mockup",
        id: "Tampilan aplikasi desktop QuizMaster",
      },
    },
    technologies: ["Java"],
    links: [
      {
        label: { en: "Download ZIP", id: "Unduh ZIP" },
        href: "https://github.com/iqmalakur/quiz-master/raw/main/QuizMaster.zip",
        type: "download",
      },
      {
        label: { en: "Repository", id: "Repo GitHub" },
        href: "https://github.com/iqmalakur/quiz-master",
        type: "repository",
      },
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
