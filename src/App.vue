<script setup lang="ts">
import Navbar from "./components/Navbar.vue";
import Hero from "./components/Hero.vue";
import About from "./components/About.vue";
</script>

<template>
  <Navbar />
  <Hero />
  <main>
    <About />
    <h1 class="text-2xl font-bold">Konten Halaman</h1>
    <p class="mt-4">Isi konten di sini...</p>
  </main>
</template>

<style scoped></style>
