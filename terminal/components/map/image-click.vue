<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import type { Point } from '~/types/point'
import { DialogPointsOS } from './dialog-points-os'

const props = defineProps<{
  imageSrc: string
  initialPoint?: Point
  points?: Point[] | []
  readonly?: boolean
}>()

const emit = defineEmits<(e: 'point-updated', point: Point) => void>()

const openDialog = ref(false)
const image = ref<HTMLImageElement | null>(null)
const point = ref<Point | null>(null)
const selectedGroup = ref<Point[] | null>(null)

// Se tiver um ponto inicial e não for readonly, define o ponto clicável
watch(
  () => props.initialPoint,
  (val) => {
    if (!props.readonly && val) point.value = { ...val }
  },
  { immediate: true },
)

function handleClick(e: MouseEvent) {
  if (props.readonly || !image.value) return
  const rect = image.value.getBoundingClientRect()
  const x = (e.clientX - rect.left) / rect.width
  const y = (e.clientY - rect.top) / rect.height
  const newPoint = { x, y }
  point.value = newPoint
  emit('point-updated', newPoint)
}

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

const route = useRoute()
const workspaceSlug = computed(() => route.params.workspace as string)
const slug = workspaceSlug.value

function goToService(serviceOrderId: string) {
  if (!workspaceSlug.value || !serviceOrderId) return
  navigateTo(`/${slug}/servicos/${serviceOrderId}`)
}

const groupedPoints = computed(() => {
  const map = new Map<string, Point[]>()

  for (const pt of props.points || []) {
    const key = `${pt.x.toFixed(5)}-${pt.y.toFixed(5)}`
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(pt)
  }

  return Array.from(map.values())
})

function handleGroupClick(group: Point[]) {
  if (group.length > 1) {
    selectedGroup.value = group
    openDialog.value = true

    return
  }

  goToService(group[0].serviceOrderId!)
}
</script>

<template>
  <div class="h-screen w-full overflow-auto">
    <div class="flex h-full w-full items-center justify-center">
      <div class="relative inline-block" @click="handleClick">
        <img
          ref="image"
          :src="props.imageSrc"
          class="max-h-[calc(100vh-32px)] min-h-[calc(100vh-32px)] max-w-full object-contain select-none"
          :class="!props.readonly ? 'cursor-crosshair' : 'cursor-default'"
        />

        <!-- Ponto único -->
        <div
          v-if="!props.readonly && point"
          class="absolute h-6 w-6 rounded-full border-2 border-white bg-red-600"
          :style="{
            left: point.x * 100 + '%',
            top: point.y * 100 + '%',
            transform: 'translate(-50%, -50%)',
            pointerEvents: 'none',
          }"
        />

        <!-- Múltiplos pontos -->
        <template v-for="(group, gIndex) in groupedPoints" :key="gIndex">
          <div
            class="absolute"
            :style="{
              left: group[0].x * 100 + '%',
              top: group[0].y * 100 + '%',
              transform: 'translate(-50%, -50%)',
            }"
          >
            <div class="relative flex cursor-pointer items-center justify-center" @click.stop="handleGroupClick(group)">
              <svg width="24" height="24" viewBox="0 0 100 100" class="drop-shadow-md">
                <template v-if="Array.isArray(group[0].color)">
                  <template v-for="(slice, i) in group[0].color" :key="`${gIndex}-${i}`">
                    <path :d="getSlicePath(i, group[0].color.length)" :fill="slice.color">
                      <title>{{ slice.serviceType }}</title>
                    </path>
                  </template>
                </template>
              </svg>

              <UiBadge
                v-if="group.length > 1"
                class="absolute -top-1 -right-1 flex size-4 items-center justify-center rounded-full bg-black text-[10px] font-semibold text-white"
              >
                {{ group.length }}
              </UiBadge>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>

  <DialogPointsOS v-model:open="openDialog" :selected-group="selectedGroup" @navigate="goToService" />
</template>
