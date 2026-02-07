<script lang="ts" setup>
const {
  color,
  isEdgeLeft = false,
  isEdgeRight = false,
  isTop = false,
  isFirstShelf = false
} = defineProps<{
  color?: string
  isEdgeLeft?: boolean
  isEdgeRight?: boolean
  isTop?: boolean
  isFirstShelf?: boolean
}>()
</script>

<template>
  <div>
    <div class="h-2" v-if="!isTop">
      <div
        v-if="isEdgeLeft"
        class="absolute left-[3px] top-0 w-5 h-2 bg-[#F4A100]"
        :style="{ backgroundColor: color }"
      />
      <div
        v-if="isEdgeRight"
        class="absolute right-[3px] top-0 w-5 h-2 bg-[#F4A100]"
        :style="{ backgroundColor: color }"
      />
    </div>
    <div
      class="h-7 bg-[#F4A100] w-full z-30"
      :class="{
        'rounded-l-md': isEdgeLeft,
        'rounded-r-md': isEdgeRight
      }"
      :style="{ backgroundColor: color }"
    />
    <div :class="isFirstShelf ? 'h-7' : 'h-2'" v-if="isTop">
      <div
        v-if="isEdgeLeft"
        :class="isFirstShelf ? 'h-7' : 'h-2'"
        class="absolute left-[3px] bottom-0 w-5 bg-[#F4A100]"
        :style="{ backgroundColor: color }"
      />
      <div
        v-if="isEdgeRight"
        :class="isFirstShelf ? 'h-7' : 'h-2'"
        class="absolute right-[3px] bottom-0 w-5 bg-[#F4A100]"
        :style="{ backgroundColor: color }"
      />
    </div>
  </div>
</template>
