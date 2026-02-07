<script setup lang="tsx">
import { onBeforeUnmount, onMounted } from 'vue'

interface AppFilterLayout {
  initialFilter: object
  applyButtonLabel?: string
  clearButtonLabel?: string
  clickApplyFilter?: () => void
  clickClearFilter?: () => void
  notCloseOnClick?: boolean
  disabledApplyFilter?: boolean
}

const { initialFilter, clickApplyFilter, clickClearFilter, disabledApplyFilter } =
  defineProps<AppFilterLayout>()
const isVisible = defineModel<boolean>('isVisible')
const selectedOptions = defineModel('selectedOptions')
const draftSelectedOptions = defineModel('draftSelectedOptions')

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleClickOutside)
})

function handleClickOutside(event: MouseEvent) {
  if (
    (event.target as HTMLElement).closest('.filter-button') ||
    (event.target as HTMLElement).closest('.p-multiselect-overlay') ||
    (event.target as HTMLElement).closest('.p-select-overlay') ||
    (event.target as HTMLElement).closest('.not-close-modal') ||
    (event.target as HTMLElement).closest('.p-datepicker-panel')
  )
    return

  if (
    !(event.target as HTMLElement).closest('.sidebar') ||
    (event.target as HTMLElement).closest('.close')
  ) {
    isVisible.value = false
  }
}

function clearFilter() {
  Object.assign(selectedOptions!.value!, initialFilter)
  Object.assign(draftSelectedOptions!.value!, initialFilter)
  if (clickClearFilter) {
    clickClearFilter()
  }
}

function applyFilter() {
  Object.assign(selectedOptions!.value!, draftSelectedOptions.value)
  if (clickApplyFilter) {
    clickApplyFilter()
  }
}
</script>

<template>
  <div
    class="sidebar flex overflow-hidden flex-col fixed w-fit h-[calc(100dvh-102px)] bottom-0 right-0 z-[70] bg-neutral-50 dark:bg-neutral-950"
  >
    <div class="relative w-full h-full flex flex-col">
      <div
        class="flex justify-between px-6 py-9 border-b border-neutral400 dark:border-neutral-900"
      >
        <p class="font-bold text-neutral-400">Filtrar por</p>
        <Button icon="pi pi-times" unstyled @click="isVisible = false" />
      </div>

      <div class="flex h-full flex-col w-[438px] max-md:w-[100vw] px-6 py-5 overflow-y-auto">
        <slot></slot>
      </div>

      <div
        class="w-full bg-neutral-50 dark:bg-neutral-950 flex justify-between h-28 py-8 px-6 shadow-[0_4px_16px_0_rgba(0,0,0,0.25)] dark:shadow-[0_4px_16px_0_rgba(255,255,255,0.25)]"
      >
        <Button
          :label="applyButtonLabel || 'Aplicar filtro'"
          class="close !rounded-[32px] !px-9"
          :class="{ 'not-close-modal': notCloseOnClick }"
          @click="applyFilter"
          :disabled="disabledApplyFilter"
        />
        <Button
          :label="clearButtonLabel || 'Limpar filtro'"
          unstyled
          @click="clearFilter"
          class="!rounded-[32px] !px-9 text-orange-500 hover:text-orange-700"
        />
      </div>
    </div>
  </div>
</template>
