<script setup>

const props = defineProps({
    totalTime: {
        type: String,
    }
})
</script>

<template>
    <div class="group rounded-3xl border border-gray-100 bg-white p-6 text-center transition dark:border-gray-800 dark:bg-gray-900">
        <div class="text-2xl sm:text-4xl font-semibold tracking-tight text-aura_blue-main">{{ totalTime }} h</div>
        <h3 class="mt-1 text-[13px] font-medium text-gray-500 dark:text-gray-300">Em terapia</h3>
        <p class="mt-0.5 text-[11px] text-gray-500">Esse ano</p>
    </div>
</template>