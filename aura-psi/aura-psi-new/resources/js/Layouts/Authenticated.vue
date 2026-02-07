<script setup>
import { Head } from '@inertiajs/vue3'
import Navbar from '@/Components/Navbar.vue'
import PageFooter from '@/Components/PageFooter.vue'
import { computed } from 'vue'
import { usePage } from '@inertiajs/vue3'
import ProntuarioGenerationStatus from '@/Components/ProntuarioGenerationStatus.vue'

// Layout simplificado - Sidebar agora está integrado no Navbar



defineProps({
    title: String,
})
</script>

<template>

    <Head :title="title"></Head>

    <div class="min-h-screen text-gray-900 bg-aura_background-main dark:bg-dark-eval-0 dark:text-gray-100">
        <div class="min-h-screen flex flex-col">
            <!-- Navbar (com Sidebar integrado) -->
            <Navbar />

            <!-- Page Heading -->
            <header v-if="$slots.header">
                <div class="p-4">
                    <slot name="header" />
                </div>
            </header>

            <!-- Page Content -->
            <main class="flex-1 px-4 pb-10 mb-10 sm:pb-0 sm:mb-0">
                <slot />
            </main>

            <PageFooter />
        </div>
    </div>
</template>

<style>
/* Adicione estes estilos globalmente */
.ps {
    overflow: hidden !important;
}

.ps>.ps__rail-y {
    width: 10px;
    background-color: transparent;
    opacity: 0;
    transition: opacity 0.2s;
}

.ps>.ps__rail-y:hover {
    opacity: 1;
}

.ps>.ps__rail-y>.ps__thumb-y {
    width: 6px;
    background-color: #94a3b8;
    border-radius: 6px;
}

/* Modo escuro */
.dark .ps>.ps__rail-y>.ps__thumb-y {
    background-color: #475569;
}

.ps:hover>.ps__rail-y,
.ps--focus>.ps__rail-y,
.ps--scrolling-y>.ps__rail-y {
    opacity: 1;
}

/* Previne scroll horizontal */
.ps--scrolling-x {
    display: none !important;
}
</style>
