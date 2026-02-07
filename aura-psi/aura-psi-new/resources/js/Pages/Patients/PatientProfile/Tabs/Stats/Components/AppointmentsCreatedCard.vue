<script setup>

const props = defineProps({
    appointmentCount: {
        type: Number || String,
    }
})
</script>

<template>
    <div class="group rounded-xl border border-gray-200 bg-white p-6 text-center transition dark:border-gray-800 dark:bg-gray-900">
        <div class="text-2xl sm:text-4xl font-semibold tracking-tight text-aura_blue-main">{{ appointmentCount }}</div>
        <h3 class="mt-1 text-[13px] font-medium text-gray-600 dark:text-gray-200">Sessões agendadas</h3>
        <p class="mt-0.5 text-[11px] text-gray-400">Desde o cadastro</p>
    </div>
</template>