<script setup>
import { Link } from '@inertiajs/vue3';
</script>

<template>
    <section class="relative flex items-center justify-center h-screen bg-white dark:bg-black overflow-hidden">
        <!-- Fundo sutil: pode ser imagem minimalista ou gradiente -->
        <div class="relative z-10 text-center px-4">
            <h1 class="text-3xl sm:text-4xl md:text-7xl font-bold text-gray-800 dark:text-white leading-tight">
                Olá, Psi! Aqui é a <span class="text-indigo-600">Aura</span>.
            </h1>
            <p class="mt-6 text-xl md:text-2xl text-gray-600 dark:text-gray-300">
                Adote a modernidade e tenha uma semana mais leve e produtiva!
            </p>
            <div class="mt-10 flex justify-center gap-6">
                <Link :href="route('register')" class="px-6 py-4 bg-aura_blue-main text-white rounded-full shadow-lg text-lg hover:opacity-80 hover:shadow-none transition duration-300">
                    Comece Agora
                </Link>
                <a href="#features" class="px-6 py-4 border border-indigo-600 dark:border-gray-300 text-indigo-600 dark:text-gray-300 rounded-full text-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition">
                    Saiba Mais
                </a>
            </div>
        </div>
    </section>
</template>