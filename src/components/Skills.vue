<script setup lang="ts">
const skills = [
  // Languages
  { name: "HTML5", icon: "HTML5.svg" },
  { name: "CSS3", icon: "CSS3.svg" },
  { name: "JavaScript", icon: "JavaScript.svg" },
  { name: "TypeScript", icon: "TypeScript.svg" },
  { name: "Golang", icon: "Go.svg" },
  { name: "PHP", icon: "PHP.svg" },
  { name: "Java", icon: "Java.svg" },
  { name: "Kotlin", icon: "Kotlin.svg" },

  // Frameworks
  { name: "Node.js", icon: "Node.js.svg" },
  { name: "NestJS", icon: "NestJS.svg" },
  { name: "React", icon: "React.svg" },
  { name: "Vue.js", icon: "Vue.js.svg" },
  { name: "Next.js", icon: "Next.js.svg" },
  { name: "Laravel", icon: "Laravel.svg" },
  { name: "Tailwind CSS", icon: "TailwindCSS.svg" },
  { name: "Bootstrap", icon: "Bootstrap.svg" },

  // Databases
  { name: "MySQL", icon: "MySQL.svg" },
  { name: "PostgreSQL", icon: "PostgreSQL.svg" },
  { name: "MongoDB", icon: "MongoDB.svg" },
  { name: "Redis", icon: "Redis.svg" },

  // Tools
  { name: "Git", icon: "Git.svg" },
  { name: "Docker", icon: "Docker.svg" },
  { name: "Postman", icon: "Postman.svg" },
  { name: "Linux", icon: "Linux.svg" },
];
</script>

<template>
  <section id="skills" class="py-16 bg-white">
    <div class="max-w-6xl mx-auto px-4">
      <div class="text-center mb-12">
        <h2 class="text-3xl font-bold text-gray-800 mb-4">
          Skills & Technologies
        </h2>
        <p class="text-lg text-gray-600">
          The tools and technologies I work with
        </p>
      </div>
      <div class="flex flex-wrap justify-center gap-4">
        <div
          v-for="skill in skills"
          :key="skill.name"
          class="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm font-medium hover:bg-blue-200 hover:scale-105 hover:rotate-1 transition duration-300 flex items-center"
        >
          <img
            :src="`/skills/${skill.icon}`"
            class="mr-2 w-5 h-5"
            :alt="`${skill.name} icon`"
          />
          {{ skill.name }}
        </div>
      </div>
    </div>
  </section>
</template>
