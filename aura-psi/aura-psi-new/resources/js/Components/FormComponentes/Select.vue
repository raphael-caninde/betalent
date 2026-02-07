<script setup>
const props = defineProps({
    id: {
        type: String,
        required: true
    },
    modelValue: {
        type: [String, Number],
        default: ''
    },
    padding: {
        type: String,
        default: 'p-3'
    },
    width: {
        type: String,
        default: 'w-full'
    }
});
const emit = defineEmits(['update:modelValue']);
</script> 

<template>
    <select
        :id="props.id"
        class="px-4 py-3 border-gray-300 text-sm rounded-lg hover:cursor-pointer
        focus:border-gray-300 focus:ring focus:ring-indigo-500 focus:ring-offset-1 focus:ring-offset-white
        dark:border-gray-600 dark:bg-dark-eval-1 dark:placeholder-gray-400 dark:text-white dark:focus:ring-offset-dark-eval-1"
        :class="padding, width"
        :value="props.modelValue"
        @input="emit('update:modelValue', $event.target.value)"
    >
        <slot></slot>
    </select>
</template>