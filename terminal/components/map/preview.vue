<script setup lang="ts">
defineProps<{
  imageSrc: string
  point: { x: number; y: number }
}>()
</script>

<template>
  <div class="relative w-full max-w-full">
    <img :src="imageSrc" alt="Mapa com ponto" class="h-auto w-full" />
    <div
      class="absolute h-4 w-4 rounded-full bg-red-600"
      :style="{
        left: point.x * 100 + '%',
        top: point.y * 100 + '%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
      }"
    />
  </div>
</template>
