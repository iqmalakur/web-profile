<script setup lang="ts">
import { ref } from "vue";

const navItems = [
  { text: "About", href: "#about" },
  { text: "Skills", href: "#skills" },
  { text: "Portfolio", href: "#portfolio" },
];

const isMenuActive = ref(false);

const onMenuClick = () => {
  isMenuActive.value = !isMenuActive.value;
};
</script>

<template>
  <nav class="fixed top-0 left-0 w-full bg-white shadow-md z-50">
    <div class="max-w-6xl mx-auto px-4">
      <div class="flex justify-between items-center h-16">
        <a href="/" class="flex items-center space-x-3">
          <img
            src="/akurlogo_dark.svg"
            alt="AKUR Logo Brand"
            class="w-8 h-8 rounded-full"
          />
          <span class="font-semibold text-lg text-gray-800">Iqmal AKUR</span>
        </a>

        <ul class="hidden md:flex space-x-6">
          <li v-for="item in navItems" :key="item.text">
            <a :href="item.href" class="text-gray-700 hover:text-black">{{
              item.text
            }}</a>
          </li>
        </ul>

        <button
          @click="onMenuClick"
          id="menu-btn"
          class="md:hidden focus:outline-none cursor-pointer"
        >
          <svg
            class="w-7 h-7 text-gray-800"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M4 6h16M4 12h16M4 18h16"
            />
          </svg>
        </button>
      </div>
    </div>

    <div
      id="mobile-menu"
      class="md:hidden bg-white shadow-md"
      :class="{ block: isMenuActive, hidden: !isMenuActive }"
    >
      <ul class="flex flex-col space-y-1 py-3">
        <li
          v-for="item in navItems"
          :key="item.text"
          class="bg-white px-4 hover:bg-gray-100"
        >
          <a :href="item.href" class="block text-gray-700 py-2">{{
            item.text
          }}</a>
        </li>
      </ul>
    </div>
  </nav>
</template>
