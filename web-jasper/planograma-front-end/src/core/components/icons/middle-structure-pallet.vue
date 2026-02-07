<template>
  <div>
    <div
      class="bg-neutral-50 flex flex-col gap-2 overflow-hidden border-2 border-neutral-500 h-full w-[18px]"
    >
      <div class="flex justify-center gap-[4px]" v-for="pattern in 500" :key="pattern">
        <div class="bg-black w-[3px] h-[10px]" />
        <div class="bg-black w-[3px] h-[10px]" />
      </div>
    </div>
  </div>
</template>
