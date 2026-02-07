<script setup>
import { Link } from '@inertiajs/vue3';
import ApplicationLogo from '@/Components/ApplicationLogo.vue';
import Button from '@/Components/Button.vue';
import { MoonIcon, SunIcon } from '@heroicons/vue/outline';
import { MenuIcon, XIcon } from '@heroicons/vue/outline';
import { ref, computed } from 'vue';
import { usePage } from '@inertiajs/vue3';

const isDark = ref(false);
const isMenuOpen = ref(false);
const page = usePage();
const user = computed(() => page.props.auth.user);

const toggleDarkMode = () => {
    isDark.value = !isDark.value;
};

const toggleMenu = () => {
    isMenuOpen.value = !isMenuOpen.value;
};
</script>

<template>
    <header class="fixed w-full bg-white dark:bg-gray-900 z-50 transition-colors">
        <div class="max-w-7xl mx-auto px-6 py-4">
            <div class="flex items-center justify-between">
                <Link :href="route('landing-page')">
                    <ApplicationLogo class="w-12 h-12" />
                </Link>

                <!-- Desktop Navigation -->
                <nav class="hidden lg:flex space-x-8">
                    <Link :href="route('landing-page')" class="text-base hover:text-indigo-600 transition" :class="{ 'text-indigo-600': route().current('landing-page') }">Home</Link>
                    <Link :href="route('pricing')" class="text-base hover:text-indigo-600 transition" :class="{ 'text-indigo-600': route().current('pricing') }">Valores</Link>
                    <Link :href="route('contact')" class="text-base hover:text-indigo-600 transition" :class="{ 'text-indigo-600': route().current('contact') }">Contato</Link>
                    <Link :href="route('privacy')" class="text-base hover:text-indigo-600 transition" :class="{ 'text-indigo-600': route().current('privacy') }">Privacidade</Link>
                    <Link :href="route('download-app')" class="text-base hover:text-indigo-600 transition" :class="{ 'text-indigo-600': route().current('download-app') }">Baixe o App</Link>
                </nav>

                <div class="hidden lg:flex items-center space-x-1">
                    <div v-if="!user" class="flex space-x-4">
                        <Link :href="route('login')" class="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition duration-300">
                            Entrar
                        </Link>
                        <Link :href="route('register')" class="px-4 py-2 bg-aura_blue-main text-white rounded-xl hover:bg-indigo-500 transition duration-300">
                            Criar Conta
                        </Link>
                    </div>
                    <div v-else>
                        <Link :href="route('dashboard')" class="px-4 py-2 bg-aura_blue-main text-white rounded-xl hover:bg-indigo-500 transition duration-300">
                            Minha Conta
                        </Link>
                    </div>
                </div>

                <!-- Mobile Menu Button -->
                <div class="flex items-center lg:hidden space-x-2">
                    <button
                        @click="toggleMenu"
                        class="p-2 rounded-md text-gray-600 hover:text-gray-900 dark:text-gray-300 dark:hover:text-white focus:outline-none"
                    >
                        <MenuIcon v-if="!isMenuOpen" class="h-6 w-6" />
                        <XIcon v-else class="h-6 w-6" />
                    </button>
                </div>
            </div>

            <!-- Mobile Menu -->
            <div
                v-show="isMenuOpen"
                class="lg:hidden"
                @click.self="isMenuOpen = false"
            >
                <div class="px-2 pt-2 pb-3 space-y-1 mt-3">
                    <Link :href="route('landing-page')"
                        class="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                        Home
                    </Link>

                    <Link
                        :href="route('pricing')"
                        class="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                        Valores
                    </Link>

                    <Link
                        :href="route('contact')"
                        class="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                        Contato
                    </Link>

                    <Link
                        :href="route('privacy')"
                        class="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                    >
                        Privacidade
                    </Link>

                    <Link :href="route('download-app')" class="block px-3 py-2 rounded-md text-base font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition">
                        Baixe o App
                    </Link>

                    <div class="pt-4 pb-3 border-t border-gray-200 dark:border-gray-700">
                        <div v-if="!user" class="space-y-2">
                            <Link
                                :href="route('login')"
                                class="block w-full px-3 py-2 rounded-md text-center text-base font-medium text-gray-700 dark:text-gray-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                            >
                                Entrar
                            </Link>
                            <Link
                                :href="route('register')"
                                class="block w-full px-3 py-2 rounded-md text-center text-base font-medium bg-aura_blue-main text-white hover:bg-indigo-500 transition"
                            >
                                Criar Conta
                            </Link>
                        </div>
                        <div v-else>
                            <Link
                                :href="route('dashboard')"
                                class="block w-full px-3 py-2 rounded-md text-center text-base font-medium bg-aura_blue-main text-white hover:bg-indigo-500 transition"
                            >
                                Minha Conta
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </header>
</template>

<style scoped>
/* Opcional: Adicione uma animação suave ao menu mobile */
.md\:hidden {
    transition: all 0.3s ease-in-out;
}
</style>