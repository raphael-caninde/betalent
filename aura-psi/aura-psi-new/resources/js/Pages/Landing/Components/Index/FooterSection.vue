<script setup>
import { Link } from '@inertiajs/vue3';
import ApplicationLogo from '@/Components/ApplicationLogo.vue'; 
</script>

<template>
    <footer class="bg-gray-100 dark:bg-gray-800 py-8">
        <div class="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between">
            <Link :href="route('landing-page')">
                <ApplicationLogo class="w-10 h-10" />
            </Link>
            <div class="mt-4 md:mt-0 text-center">
                <p class="text-sm">&copy; {{ new Date().getFullYear() }} Aura. Todos os direitos reservados.</p>
            </div>
            <div class="flex space-x-4 mt-4 md:mt-0">
                <a href="https://instagram.com/aurapsi.com.br" target="_blank" class="text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-600 transition duration-300">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.0" stroke="currentColor" class="w-6 h-6">
                        <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 2.25h9a5.25 5.25 0 015.25 5.25v9a5.25 5.25 0 01-5.25 5.25h-9A5.25 5.25 0 012.25 16.5v-9A5.25 5.25 0 017.5 2.25z"/>
                        <path stroke-linecap="round" stroke-linejoin="round" d="M16.125 7.875h.008v.008h-.008v-.008zM12 8.625a3.375 3.375 0 100 6.75 3.375 3.375 0 000-6.75z"/>
                    </svg>
                </a>
            </div>
        </div>
    </footer>
</template>