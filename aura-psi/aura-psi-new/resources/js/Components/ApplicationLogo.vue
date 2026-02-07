<script setup>

const props = defineProps({
    shape: {
        type: String,
        default: 'quadrado-circular'
    },
    rounded: {
        type: String,
        default: 'xl'
    }
})
</script>

<template>
    <img :src="`/images/logo/logo-aura-${props.shape}.png`" alt="Logo Aura" title="Aura" class="shadow-md" :class="'rounded-'+rounded">
</template>
