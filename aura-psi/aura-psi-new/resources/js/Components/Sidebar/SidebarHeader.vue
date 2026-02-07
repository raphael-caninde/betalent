<script setup>
import { Link } from '@inertiajs/vue3'
import ApplicationLogo from '@/Components/ApplicationLogo.vue'
import { sidebarState } from '@/Composables'
</script>

<template>
    <div class="flex items-center justify-between flex-shrink-0 px-3">
        <Link :href="route('dashboard')" class="inline-flex items-center gap-2">
            <ApplicationLogo shape="quadrado" rounded="lg" aria-hidden="true" class="w-10 h-auto" />
        </Link>
        
        <!-- Botão para fechar sidebar -->
        <button
            @click="sidebarState.close()"
            class="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-dark-eval-2 transition-colors duration-200"
            title="Fechar menu"
        >
            <svg class="w-5 h-5 text-gray-500 dark:text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
        </button>
    </div>
</template>
