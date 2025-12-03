<script setup lang="ts">
import { ref, onMounted } from "vue";

const currentProfession = ref("");

const professions = [
  "Full Stack Developer",
  "Backend Developer",
  "Software Engineer",
];

let professionIndex = 0;
let charIndex = 0;
let isDeleting = false;

const SPEED = {
  type: 50,
  delete: 20,
  hold: 2000,
  switch: 500,
};

const typeWriter = () => {
  const text = professions[professionIndex]!;
  const isAtStart = charIndex === 0;
  const isAtEnd = charIndex === text.length;

  currentProfession.value = text.substring(0, charIndex);

  if (isDeleting) {
    charIndex--;
  } else {
    charIndex++;
  }

  let delay = isDeleting ? SPEED.delete : SPEED.type;

  if (!isDeleting && isAtEnd) {
    isDeleting = true;
    delay = SPEED.hold;
  } else if (isDeleting && isAtStart) {
    isDeleting = false;
    professionIndex = (professionIndex + 1) % professions.length;
    delay = SPEED.switch;
  }

  setTimeout(typeWriter, delay);
};

onMounted(() => {
  typeWriter();
});
</script>

<template>
  <header class="bg-slate-800 text-white pt-15 px-4">
    <div class="max-w-6xl mx-auto text-center py-20">
      <div class="flex justify-center">
        <img
          src="/akurlogo_light.svg"
          alt="AKUR Logo"
          class="w-28 h-28 rounded-full object-cover mb-6 border border-white/20 shadow-sm"
        />
      </div>

      <h1 class="text-5xl font-bold tracking-tight mb-4">Iqmal Akbar Kurnia</h1>

      <p class="text-xl mb-8 text-gray-300">
        Passionate {{ currentProfession }}
        <span class="caret">|</span>
        Crafting Innovative Solutions
      </p>

      <a
        href="#portfolio"
        class="border border-white text-white px-6 py-3 rounded-full font-medium hover:bg-white hover:text-black transition duration-300"
      >
        View My Work
      </a>
    </div>
  </header>
</template>

<style scoped>
.caret {
  animation: blink 1s infinite;
}

@keyframes blink {
  0%,
  50% {
    opacity: 1;
  }
  51%,
  100% {
    opacity: 0;
  }
}
</style>
