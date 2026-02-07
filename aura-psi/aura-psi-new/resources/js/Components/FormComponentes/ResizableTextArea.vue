<script setup>
import { ref, watch, onMounted, nextTick } from 'vue'

const props = defineProps({
    modelValue: {
        type: String,
        default: ''
    },
    placeholder: {
        type: String,
        default: ''
    },
    rows: {
        type: Number,
        default: 2
    },
    maxRows: {
        type: Number,
        default: 10
    },
    class: {
        type: String,
        default: ''
    }
})

const emit = defineEmits(['update:modelValue'])

const textarea = ref(null)
const value = ref(props.modelValue)

watch(() => props.modelValue, (val) => {
    value.value = val
    nextTick(resize)
})

watch(value, () => {
    emit('update:modelValue', value.value)
    nextTick(resize)
})

function resize() {
    if (!textarea.value) return
    textarea.value.style.height = 'auto'
    textarea.value.style.overflowY = 'hidden'
    textarea.value.style.height = `${textarea.value.scrollHeight}px`
    // Limita altura máxima, se quiser
    const maxHeight = parseInt(getComputedStyle(textarea.value).lineHeight) * props.maxRows
    if (textarea.value.scrollHeight > maxHeight) {
        textarea.value.style.height = maxHeight + 'px'
        textarea.value.style.overflowY = 'auto'
    }
}

onMounted(() => {
  nextTick(resize)
})
</script>

<template>
    <textarea
        ref="textarea"
        :value="value"
        :placeholder="placeholder"
        :rows="rows"
        :class="[
            'form-input resize-none',
            'focus:border-gray-300 focus:ring focus:ring-indigo-500 focus:ring-offset-1 focus:ring-offset-white',
            'dark:border-gray-700 dark:bg-dark-eval-1 dark:placeholder-gray-400 dark:text-white dark:focus:ring-offset-dark-eval-1',
            props.class
        ]"
        @input="value = $event.target.value"
    />
</template>
