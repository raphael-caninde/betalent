<script setup lang="tsx">
import useExportTableFile from '@/core/model/hooks/use-export-table-file'

import IconFormat from '../../icon-format.vue'
import ChevronDownIcon from '../../icons/chevron-down-icon.vue'

interface HeaderExportProps {
  csv?: () => void
  xlsx?: () => void
  pdf?: () => void
}

const { csv, xlsx, pdf } = defineProps<HeaderExportProps>()

const { exportFile, items, toggle } = useExportTableFile(csv, xlsx, pdf)
</script>

<template>
  <Button
    unstyled
    class="!rounded-lg h-9 dark:border-neutral-600 dark:bg-neutral-950 border-neutral-400 px-3 border-[1px] w-full"
    @click="toggle"
  >
    <template #default>
      <div class="flex items-center justify-between gap-6">
        <p>Exportar</p>
        <ChevronDownIcon class="w-6 dark:fill-neutral-50" />
      </div>
    </template>
  </Button>

  <Popover ref="exportFile">
    <div class="flex flex-col gap-4 p-4">
      <Button
        unstyled
        v-for="item in items"
        :key="item.label"
        class="flex items-center gap-5 py-1 dark:text-neutral-50 text-neutral-950"
        @click="(event) => item.command(event)"
      >
        <IconFormat :item="item" />
      </Button>
    </div>
  </Popover>
</template>
