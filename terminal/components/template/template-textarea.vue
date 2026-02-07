<template>
  <textarea
    ref="textarea"
    v-model="model"
    rows="1"
    :disabled="disabled"
    class="w-full resize-none overflow-hidden border-none bg-transparent text-xs outline-0"
    @input="autoResize"
  ></textarea>
</template>

<script setup>
import { ref, onMounted, watch, nextTick } from 'vue'

const model = defineModel()
defineProps({
  disabled: {
    type: Boolean,
    default: false,
  },
})
const textarea = ref(null)

const autoResize = () => {
  const el = textarea.value
  if (el) {
    el.style.height = 'auto'
    el.style.height = `${el.scrollHeight}px`
  }
}

onMounted(() => {
  autoResize()
})

watch(model, () => {
  nextTick(() => {
    autoResize()
  })
})
</script>
