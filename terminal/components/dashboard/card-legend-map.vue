<script setup lang="ts">
import { ServiceTypeColorHex, ServiceTypeEnum } from '../../server/types/enums/service-type-color.enum'
import { Circle } from 'lucide-vue-next'
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'

const props = defineProps<{
  class?: HTMLAttributes['class']
}>()

const typesRisk = Object.values(ServiceTypeEnum).filter(
  (v) => v !== ServiceTypeEnum.GERAL && v !== ServiceTypeEnum.TOXICO_OU_INFLAMAVEL,
)
</script>

<template>
  <UiCard :class="cn('left-1/2 mt-4 w-[80%] xl:top-12', props.class)">
    <UiCardContent class="flex flex-row flex-wrap justify-center gap-x-4 gap-y-2 p-2 xl:gap-1 xl:px-6">
      <div v-for="risk in typesRisk" :key="risk" class="flex items-center text-[11px] font-semibold">
        <Circle :fill="ServiceTypeColorHex[risk]" :color="ServiceTypeColorHex[risk]" class="mr-2 size-4" />
        <span>{{ risk }}</span>
      </div>
    </UiCardContent>
  </UiCard>
</template>
