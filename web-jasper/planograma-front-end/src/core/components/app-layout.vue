<script setup lang="tsx">
import { useAppSideMenuStore } from '@/core/stores/app-side-menu-store'

import AppHeader from './app-header/app-header.vue'
import AppSideMenu from './app-side-menu.vue'

const appSideMenuStore = useAppSideMenuStore()
</script>

<template>
  <div class="bg-neutral-100 dark:bg-neutral-900 flex pt-[102px] h-dvh w-full">
    <AppHeader />

    <div id="app-layout" class="relative flex justify-center w-full overflow-y-auto">
      <AppSideMenu />

      <div
        :class="[
          'w-full h-fit dark:bg-neutral-900 px-4 py-8 relative overflow-x-hidden max-md:ml-0 xl:px-8 transition-all duration-300 ease-in-out',
          appSideMenuStore.isAppSideMenuExpanded ? 'ml-[255px]' : 'ml-[100px]'
        ]"
      >
        <RouterView />
      </div>
    </div>
  </div>
</template>
