<script setup>
import { ref, onMounted } from 'vue'

const props = defineProps({
    modelValue: [String, Number, Date], // Aceita string e número!
    withIcon: { type: Boolean, default: false },
    rounded: { type: String, default: 'lg' },
    shadow: { type: String, default: 'sm' }
})

const emit = defineEmits(['update:modelValue'])

const input = ref(null)

const focus = () => input.value?.focus()

defineExpose({ input, focus })

onMounted(() => {
    if (input.value && input.value.hasAttribute('autofocus')) {
        input.value.focus()
    }
})
</script>

<template>
    <input
        ref="input"
        v-bind="$attrs"
        :class="[
            `rounded-${props.rounded}`,
            `shadow-${props.shadow}`,
            'py-3 border-gray-300 text-sm',
            'focus:border-gray-300 focus:ring focus:ring-indigo-500 focus:ring-offset-1 focus:ring-offset-white',
            'dark:border-gray-600 dark:bg-dark-eval-1 dark:placeholder-gray-400 dark:text-white dark:focus:ring-offset-dark-eval-1',
            props.withIcon ? 'pl-11 pr-4' : 'px-4'
        ]"
        :value="props.modelValue != null ? String(props.modelValue) : ''"
        @input="emit('update:modelValue', $event.target.value)"
    />
</template>