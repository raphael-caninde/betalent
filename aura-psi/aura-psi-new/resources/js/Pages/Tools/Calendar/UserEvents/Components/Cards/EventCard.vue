<script setup>
const props = defineProps({
    event: {
        type: Object,
        required: true
    }
})
</script>

<template>
    <div class="w-full bg-white dark:bg-dark-eval-2 rounded-2xl shadow-md p-3">
        {{ event }}
    </div>
</template>