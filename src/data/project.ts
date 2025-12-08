export interface Project {
  name: string;
  description: string;
  mockup: string;
  techStack: string[];
  liveDemo?: string;
  download?: string;
  github?: string;
  githubFrontend?: string;
  githubBackend?: string;
}

export const projects: Project[] = [
  {
    name: "ChatLoid",
    description:
      "ChatLoid is a web-based chat application that allows users to communicate in real-time quickly and easily. This application uses Google Authentication for the login process, ensuring better security and user comfort.",
    mockup: "chatloid.png",
    techStack: [
      "TypeScript",
      "NestJS",
      "Next.js",
      "TailwindCSS",
      "PostgreSQL",
      "MongoDB",
      "Prisma ORM",
      "Socket.io",
      "Google OAuth 2.0",
      "Docker",
    ],
    liveDemo: "https://chatloid-web.vercel.app",
    githubFrontend: "https://github.com/iqmalakur/chatloid-web",
    githubBackend: "https://github.com/iqmalakur/chatloid-api",
  },
  {
    name: "AkurBlog",
    description:
      "AkurBlog is a simple blog website built with Laravel. It allows users to read posts by category and provides basic article management with user authentication.",
    mockup: "akurblog.png",
    techStack: ["PHP", "Laravel", "MySQL", "Blade", "TailwindCSS", "Docker"],
    liveDemo: "https://akurblog.onrender.com/",
    github: "https://github.com/iqmalakur/akurblog",
  },
  {
    name: "TogetherSafe",
    description:
      "TogetherSafe is an Android-based application designed to enhance community safety. This application allows users to report incidents directly, display incident data on an interactive map, and provide safe route recommendations based on incident information collected through crowdsourcing mechanisms.",
    mockup: "togethersafe.png",
    techStack: [
      "TypeScript",
      "NestJS",
      "PostgreSQL",
      "PostGIS",
      "pgRouting",
      "Kotlin",
      "Jetpack Compose",
      "Nominatim",
      "Mapbox",
      "Prisma",
      "Docker",
    ],
    download:
      "https://github.com/iqmalakur/together-safe-app/releases/download/v0.4.0/TogetherSafe.apk",
    githubBackend: "https://github.com/iqmalakur/together-safe-api",
    githubFrontend: "https://github.com/iqmalakur/together-safe-app",
  },
  {
    name: "LearNteach",
    description:
      "LearNteach is an interactive website for learning English. With the Community feature, users can improve their English skills through direct interaction with other users learning in the same class and guided by experienced instructors.",
    mockup: "learnteach.png",
    techStack: [
      "HTML/CSS",
      "JavaScript",
      "Bootstrap 5",
      "Express JS",
      "MySQL",
      "Socket.io",
    ],
    github: "https://github.com/iqmalakur/LearNteach",
  },
  {
    name: "ToDocible API",
    description:
      "ToDocible API is a simple RESTful API for managing task lists (todolist) built using Golang. This API is designed to be lightweight, fast, and easy to use, making it easy to integrate into various productivity applications or personal projects.",
    mockup: "todocible.png",
    techStack: ["Golang"],
    github: "https://github.com/iqmalakur/todocible-api",
  },
  {
    name: "QuizMaster",
    description:
      "Quiz Master is a simple multiplatform desktop quiz application made using Java. This application is designed to support various needs, from personal practice to interactive learning activities in class.",
    mockup: "quiz-master.png",
    techStack: ["Java"],
    download:
      "https://github.com/iqmalakur/quiz-master/raw/main/QuizMaster.zip",
    github: "https://github.com/iqmalakur/quiz-master",
  },
];
