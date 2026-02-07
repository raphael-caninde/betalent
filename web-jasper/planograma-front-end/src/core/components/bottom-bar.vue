<script setup lang="tsx">
import { useAppSideMenuStore } from '../stores/app-side-menu-store'

const appSideMenuStore = useAppSideMenuStore()
</script>

<template>
  <div
    class="bg-neutral-50 max-md:w-full max-md:left-0 dark:bg-neutral-950 px-8 fixed h-[88px] flex bottom-0 justify-between items-center transition-all duration-300 ease-in-out z-[800]"
    :class="[
      appSideMenuStore.isAppSideMenuExpanded
        ? 'left-[247px] w-[calc(100%-247px)] '
        : 'left-[96px] w-[calc(100%-96px)]'
    ]"
  >
    <slot />
  </div>
</template>
