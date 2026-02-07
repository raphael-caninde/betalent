<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import StatsCard from './StatsCard.vue';
import { UserGroupIcon, ClockIcon, CalendarIcon } from '@heroicons/vue/outline';

// Ícone de calendário personalizado
const calendarYearSvg = `
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-10 h-10">
  <path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5m-9-6h.008v.008H12v-.008ZM12 15h.008v.008H12V15Zm0 2.25h.008v.008H12v-.008ZM9.75 15h.008v.008H9.75V15Zm0 2.25h.008v.008H9.75v-.008ZM7.5 15h.008v.008H7.5V15Zm0 2.25h.008v.008H7.5v-.008Zm6.75-4.5h.008v.008h-.008v-.008Zm0 2.25h.008v.008h-.008V15Zm0 2.25h.008v.008h-.008v-.008Zm2.25-4.5h.008v.008H16.5v-.008Zm0 2.25h.008v.008H16.5V15Z" />
</svg>
`;

const storageBoxSvg = `
<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-10 h-10">
  <path stroke-linecap="round" stroke-linejoin="round" d="m20.25 7.5-.625 10.632a2.25 2.25 0 0 1-2.247 2.118H6.622a2.25 2.25 0 0 1-2.247-2.118L3.75 7.5M10 11.25h4M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
</svg>
`;

const stats = ref([
  { title: 'Sessões hoje', value: 3, icon: ClockIcon },
  { title: 'Sessões essa semana', value: 12, icon: CalendarIcon },
  { title: 'Sessões esse mês', value: 48, customSvg: calendarYearSvg },
  {
    title: 'Sessões esse ano',
    value: 156,
    customSvg: storageBoxSvg,
  },
]);

const container = ref<HTMLElement | null>(null);
let isDragging = false;
let startX = 0;
let scrollLeft = 0;

const onMouseDown = (e: MouseEvent) => {
  if (!container.value) return;
  isDragging = true;
  container.value.classList.add('grabbing');
  startX = e.pageX - container.value.offsetLeft;
  scrollLeft = container.value.scrollLeft;
};

const onMouseMove = (e: MouseEvent) => {
  if (!isDragging || !container.value) return;
  e.preventDefault();
  const x = e.pageX - container.value.offsetLeft;
  const walk = (x - startX) * 1.0; // Velocidade de rolagem ajustável
  container.value.scrollLeft = scrollLeft - walk;
};

const onMouseUp = () => {
  isDragging = false;
  container.value?.classList.remove('grabbing');
};

onMounted(() => {
  if (!container.value) return;
  container.value.addEventListener('mousedown', onMouseDown);
  container.value.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
});

onUnmounted(() => {
  if (!container.value) return;
  container.value.removeEventListener('mousedown', onMouseDown);
  container.value.removeEventListener('mousemove', onMouseMove);
  window.removeEventListener('mouseup', onMouseUp);
});
</script>

<template>
    <div class="relative w-full">
        <!-- Scroll container -->
        <div ref="container" class="scroll-container overflow-x-scroll flex space-x-5 whitespace-nowrap select-none cursor-grab sm:cursor-default pb-1 rounded-2xl">
          <StatsCard
            v-for="stat in stats"
            :key="stat.title"
            :title="stat.title"
            :value="stat.value"
            :icon="stat.icon"
            :custom-svg="stat.customSvg"
            class="flex-shrink-0 w-auto"
          />
        </div>
    </div>
</template>

<style scoped>
/* Remove a scrollbar no desktop */
.scroll-container::-webkit-scrollbar {
  display: none;
}

/* Define o cursor de arrasto */
.scroll-container.grabbing {
  cursor: grabbing;
}
</style>
