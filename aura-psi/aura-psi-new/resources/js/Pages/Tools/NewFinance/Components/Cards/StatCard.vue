<script setup>
const props = defineProps({
    title: String,
    value: String,
    // changeType: { type: String, default: 'positive' }, // 'positive' | 'negative'
});
</script>

<template>
    <div class="bg-white dark:bg-dark-eval-1 p-7 rounded-2xl shadow-md space-y-4">
        <div class="flex items-center justify-between">
            <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                {{ title }}
            </p>
        </div>
        <p class="my-2 pb-2 w-full text-center text-4xl font-regular dark:text-white">
            <span class="text-2xl mr-3">R$</span>{{ value }}
        </p>
    </div>
</template>
