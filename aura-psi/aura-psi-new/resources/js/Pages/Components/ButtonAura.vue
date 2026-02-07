<script setup>
import {
    Link
} from "@inertiajs/vue3";

defineProps({
    text: {
        type: String,
        default: 'Text'
    },
    route: {
        type: String,
        default: 'dashboard'
    },
})
</script>

<template>
    <div>
        <Link :href="route" class="flex flex-col max-w-md p-2 px-4 items-center justify-center overflow-hidden
        text-white transition-all duration-300 bg-aura_blue-main dark:bg-aura_blue-main rounded-md cursor-pointer group
        hover:opacity-75">
            {{ text }}
        </Link>
    </div>
</template>
