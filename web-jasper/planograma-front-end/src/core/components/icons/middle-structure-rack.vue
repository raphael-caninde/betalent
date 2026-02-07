<template>
  <div class="flex">
    <div
      class="bg-neutral-50 flex flex-col gap-2 overflow-hidden border-[1.5px] border-neutral-500 h-full w-[14px]"
    >
      <div class="flex justify-center gap-[2px]" v-for="pattern in 500" :key="pattern">
        <div class="bg-black w-[3px] h-[10px]" />
        <div class="bg-black w-[3px] h-[10px]" />
      </div>
    </div>
    <div class="h-full w-[2px] bg-neutral-500" />
  </div>
</template>
