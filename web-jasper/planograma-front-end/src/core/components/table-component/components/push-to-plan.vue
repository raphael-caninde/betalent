<script setup lang="tsx">
import type { FloorPlanByStore } from '@/app/trade-marketing/pages/dashboard/components/functions/trade-service'

interface Props {
  componentAction?: (data: unknown) => void
  data?: FloorPlanByStore
}

const { componentAction, data } = defineProps<Props>()

function handlePush() {
  if (!componentAction) return
  componentAction(data)
}
</script>

<template>
  <Button
    severity="contrast"
    icon="pi pi-angle-right"
    class="!w-[45px] !h-[45px]"
    icon-class="!text-xl"
    @click="handlePush"
  />
</template>
