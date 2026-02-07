<template>
  <div
    class="bg-neutral-50 flex flex-col gap-2 overflow-hidden border-4 border-neutral-500 py-2 h-full w-[16px]"
  >
    <div class="flex justify-center gap-[2px]" v-for="pattern in 500" :key="pattern">
      <div class="bg-black w-[2px] h-[10px]" />
    </div>
  </div>
</template>
