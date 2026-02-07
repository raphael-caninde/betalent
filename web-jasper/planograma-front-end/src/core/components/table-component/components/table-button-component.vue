<script setup lang="tsx">
interface Props {
  componentAction?: (data: unknown) => void
  data?: any
  buttonLabel?: string
}

const { componentAction, data } = defineProps<Props>()

function handleClick() {
  if (!componentAction) return
  componentAction(data)
}
</script>

<template>
  <Button
    :label="buttonLabel"
    rounded
    class="!w-[200px] !h-[40px]"
    icon-class="!text-xl"
    @click="handleClick"
  />
</template>
