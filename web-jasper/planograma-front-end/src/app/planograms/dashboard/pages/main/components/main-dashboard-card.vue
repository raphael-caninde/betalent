<script setup lang="tsx">
interface DashboardCardProps {
  text: string
  value: string
  icon: Object | Function | string
}

const { icon, text, value } = defineProps<DashboardCardProps>()

const iconIsString = typeof icon === 'string'
</script>

<template>
  <Card class="w-full flex items-center justify-center dark:!bg-neutral-950">
    <template #content>
      <div class="flex items-center justify-center gap-4 w-fit">
        <div
          class="bg-[#EE632E12] rounded-full w-[69px] h-[69px] min-w-[69px] flex items-center justify-center"
        >
          <component
            :is="icon"
            class="w-[35px] h-[35px] fill-orange-500 text-orange-500"
            v-if="!iconIsString"
          />
          <i class="!text-[24px] fill-orange-500 text-orange-500 pi" :class="icon" v-else />
        </div>
        <div class="max-w-[145px]">
          <p class="text-4xl font-semibold">{{ value }}</p>
          <p>{{ text }}</p>
        </div>
      </div>
    </template>
  </Card>
</template>
