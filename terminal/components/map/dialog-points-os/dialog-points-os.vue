<script setup lang="ts">
import type { Point } from '~/types/point'

const props = defineProps<{
  selectedGroup: Point[] | null
}>()

const open = defineModel<boolean>()
const emit = defineEmits<{
  (e: 'navigate', id: string): void
}>()

function getSlicePath(index: number, total: number): string {
  if (total === 1) return 'M50,50 m-46,0 a46,46 0 1,0 92,0 a46,46 0 1,0 -92,0'

  const startAngle = (2 * Math.PI * index) / total
  const endAngle = (2 * Math.PI * (index + 1)) / total
  const x1 = 50 + 46 * Math.cos(startAngle)
  const y1 = 50 + 46 * Math.sin(startAngle)
  const x2 = 50 + 46 * Math.cos(endAngle)
  const y2 = 50 + 46 * Math.sin(endAngle)
  const largeArc = endAngle - startAngle > Math.PI ? 1 : 0
  return `M50,50 L${x1},${y1} A46,46 0 ${largeArc},1 ${x2},${y2} Z`
}

function handleClick(pt: Point) {
  if (!pt.serviceOrderId) return
  emit('navigate', pt.serviceOrderId)
}
</script>

<template>
  <UiDialog v-model:open="open">
    <UiDialogContent class="sm:max-w-[450px]">
      <UiDialogHeader>
        <UiDialogTitle>Selecione um ponto abaixo para abrir o serviço correspondente.</UiDialogTitle>
      </UiDialogHeader>

      <div class="mt-2.5 flex flex-wrap gap-2">
        <div
          v-for="(pt, i) in props.selectedGroup || []"
          :key="i"
          class="flex cursor-pointer items-center justify-between rounded-md border p-2"
          @click="handleClick(pt)"
        >
          <svg width="24" height="24" viewBox="0 0 100 100" class="drop-shadow-md">
            <template v-if="Array.isArray(pt.color)">
              <template v-for="(slice, idx) in pt.color" :key="`${idx}`">
                <path :d="getSlicePath(idx, pt.color.length)" :fill="slice.color">
                  <title>{{ slice.serviceType }}</title>
                  <span>{{ pt.number }}</span>
                </path>
              </template>
            </template>
          </svg>

          <div class="ml-2 text-sm font-medium">PT Nº {{ pt.number }}</div>
        </div>
      </div>

      <UiDialogFooter class="mt-4">
        <UiDialogClose as-child>
          <UiButton variant="destructive">Fechar</UiButton>
        </UiDialogClose>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
