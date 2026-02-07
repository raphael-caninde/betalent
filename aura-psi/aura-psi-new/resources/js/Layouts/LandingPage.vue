<script setup>
import FooterSection from '@/Pages/Landing/Components/Index/FooterSection.vue';
import HeaderSection from '@/Pages/Landing/Components/Index/HeaderSection.vue';
import { Head } from '@inertiajs/vue3';

defineProps({
    title: {
        type: String,
        default: 'Olá, Psi'
    }
})
</script>

<template>
    <Head :title="title" />
    <body class="bg-gray-100 dark:bg-dark-eval-0 text-gray-800 dark:text-gray-100 font-sans">
        <!-- Header -->
        <HeaderSection />

        <slot />

        <!-- Footer Minimalista -->
        <FooterSection />
    </body>
</template>