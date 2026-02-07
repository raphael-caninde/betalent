<template>
  <div
    class="bg-neutral-50 w-5 h-full flex flex-col gap-2 overflow-hidden border-2 border-neutral-500 py-2"
  >
    <div class="flex justify-center gap-[2px]" v-for="pattern in 500" :key="pattern">
      <div class="bg-black w-1 h-[10px]" />
      <div class="bg-black w-1 h-[10px]" />
    </div>
  </div>
</template>
