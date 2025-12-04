<script setup lang="ts">
import { projects } from "../data/project";
import { computed, ref } from "vue";

const limit = ref(4);

const visibleProjects = computed(() => {
  return projects.slice(0, limit.value);
});

const canLoadMore = computed(() => {
  return limit.value < projects.length;
});

const loadMore = () => {
  limit.value += 4;
};

const isModalActive = ref(false);
const modalImgSrc = ref("");

const openModal = (src: string) => {
  isModalActive.value = true;
  modalImgSrc.value = src;
};
</script>

<template>
  <section id="portfolio" class="py-16 bg-white">
    <div class="max-w-6xl mx-auto px-4">
      <div class="text-center mb-12">
        <h2 class="text-3xl font-bold text-gray-800 mb-4">My Projects</h2>
        <p class="text-lg text-gray-600">
          A showcase of my recent work and contributions
        </p>
      </div>

      <div class="flex flex-col gap-8">
        <div
          v-for="(project, i) in visibleProjects"
          :key="project.name"
          :class="[
            'flex bg-gray-50 rounded-lg shadow-md overflow-hidden hover:shadow-lg transition duration-300',
            'flex-col md:flex-row',
            i % 2 === 1 ? 'md:flex-row-reverse' : '',
          ]"
        >
          <div
            class="w-full md:w-1/2 p-4 md:p-6 flex justify-center items-center"
          >
            <img
              :src="`/portfolio/${project.mockup}`"
              :alt="`${project.name} mockup`"
              class="w-full cursor-zoom-in"
              @click="openModal(project.mockup)"
            />
          </div>

          <div class="p-6 md:w-1/2">
            <h3 class="text-xl font-semibold text-gray-800 mb-2">
              {{ project.name }}
            </h3>

            <p class="text-gray-600 mb-4">{{ project.description }}</p>

            <div class="mb-4">
              <h4 class="text-sm font-medium text-gray-700 mb-2">
                Tech Stack:
              </h4>
              <div class="flex flex-wrap gap-2">
                <span
                  v-for="tech in project.techStack"
                  :key="tech"
                  class="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-medium"
                >
                  {{ tech }}
                </span>
              </div>
            </div>

            <div class="flex flex-wrap gap-2">
              <a
                v-if="project.liveDemo"
                :href="project.liveDemo"
                target="_blank"
                class="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded text-sm font-medium transition duration-300"
              >
                Live Demo
              </a>
              <a
                v-if="project.download"
                :href="project.download"
                class="bg-purple-500 hover:bg-purple-600 text-white px-3 py-1 rounded text-sm font-medium transition duration-300"
              >
                Download
              </a>
              <a
                v-if="project.github"
                :href="project.github"
                target="_blank"
                class="bg-gray-800 hover:bg-gray-900 text-white px-3 py-1 rounded text-sm font-medium transition duration-300"
              >
                GitHub
              </a>
              <a
                v-if="project.githubFrontend"
                :href="project.githubFrontend"
                target="_blank"
                class="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm font-medium transition duration-300"
              >
                GitHub FE
              </a>
              <a
                v-if="project.githubBackend"
                :href="project.githubBackend"
                target="_blank"
                class="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm font-medium transition duration-300"
              >
                GitHub BE
              </a>
            </div>
          </div>
        </div>
      </div>

      <div class="text-center">
        <button
          v-if="canLoadMore"
          @click="loadMore"
          class="mt-4 px-4 py-2 bg-cyan-700 text-white rounded cursor-pointer"
        >
          Load More
        </button>
      </div>
    </div>
  </section>

  <div
    :class="[
      'fixed inset-0 transition  bg-black/70 flex justify-center items-center p-4 z-99',
      isModalActive ? 'scale-100' : 'scale-0',
    ]"
    @click="isModalActive = false"
  >
    <img
      :src="`/portfolio/${modalImgSrc}`"
      id="modalImage"
      class="max-w-[90%] max-h-[90%] rounded shadow-lg cursor-zoom-out"
      @click="isModalActive = false"
    />
  </div>
</template>
