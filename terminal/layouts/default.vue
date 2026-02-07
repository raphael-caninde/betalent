<script setup lang="ts">
import { computed } from 'vue'
import { useBreadcrumb } from '~/composables/ui/use-breadcrumb'
import { ChevronLeft } from 'lucide-vue-next'

const breadcrumbItems = computed(() => useBreadcrumb())
</script>

<template>
  <UiSidebarProvider>
    <UiAppSidebar />
    <UiSidebarInset>
      <header class="no-print flex h-16 shrink-0 items-center gap-2 border-b">
        <div class="flex items-center gap-2 px-3">
          <UiSidebarTrigger />
          <UiSeparator orientation="vertical" class="mr-2 h-4" />
          <UiBreadcrumb>
            <UiBreadcrumbList>
              <UiBreadcrumbItem v-for="(item, index) in breadcrumbItems" :key="index" class="hidden md:flex">
                <UiBreadcrumbLink :href="item.to">{{ item.label }}</UiBreadcrumbLink>
                <UiBreadcrumbSeparator v-if="index < breadcrumbItems.length - 1" class="hidden md:inline-block">
                  <ChevronLeft />
                </UiBreadcrumbSeparator>
              </UiBreadcrumbItem>
            </UiBreadcrumbList>
          </UiBreadcrumb>
        </div>
      </header>
      <div class="flex-1 overflow-auto">
        <slot />
      </div>
    </UiSidebarInset>
  </UiSidebarProvider>
</template>

<style scoped>
@media print {
  .no-print {
    display: none !important;
  }
}
</style>
