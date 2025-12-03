<script setup lang="ts">
import Navbar from "./components/Navbar.vue";
import Hero from "./components/Hero.vue";
import About from "./components/About.vue";
import Skills from "./components/Skills.vue";
import FooterComp from "./components/FooterComp.vue";
</script>

<template>
  <Navbar />
  <Hero />
  <main>
    <About />
    <Skills />
  </main>
  <FooterComp />
</template>

<style scoped></style>
