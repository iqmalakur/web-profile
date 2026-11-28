export interface Skill {
  name: string;
  icon: string;
}

export const skillGroups: { name: string; skills: Skill[] }[] = [
  {
    name: "Languages & Web",
    skills: [
      { name: "HTML5", icon: "HTML5.svg" },
      { name: "CSS3", icon: "CSS3.svg" },
      { name: "JavaScript", icon: "JavaScript.svg" },
      { name: "TypeScript", icon: "TypeScript.svg" },
      { name: "Golang", icon: "Go.svg" },
      { name: "PHP", icon: "PHP.svg" },
      { name: "Java", icon: "Java.svg" },
      { name: "Kotlin", icon: "Kotlin.svg" },
    ],
  },
  {
    name: "Frameworks & Runtimes",
    skills: [
      { name: "Node.js", icon: "Node.js.svg" },
      { name: "NestJS", icon: "NestJS.svg" },
      { name: "React", icon: "React.svg" },
      { name: "Vue.js", icon: "Vue.js.svg" },
      { name: "Next.js", icon: "Next.js.svg" },
      { name: "Laravel", icon: "Laravel.svg" },
      { name: "Tailwind CSS", icon: "TailwindCSS.svg" },
      { name: "Bootstrap", icon: "Bootstrap.svg" },
    ],
  },
  {
    name: "Databases",
    skills: [
      { name: "MySQL", icon: "MySQL.svg" },
      { name: "PostgreSQL", icon: "PostgreSQL.svg" },
      { name: "MongoDB", icon: "MongoDB.svg" },
      { name: "Redis", icon: "Redis.svg" },
    ],
  },
  {
    name: "Tools",
    skills: [
      { name: "Git", icon: "Git.svg" },
      { name: "Docker", icon: "Docker.svg" },
      { name: "Postman", icon: "Postman.svg" },
      { name: "Linux", icon: "Linux.svg" },
    ],
  },
];
