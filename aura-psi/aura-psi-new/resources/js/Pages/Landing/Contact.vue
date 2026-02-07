<script setup>
import LandingPage from '@/Layouts/LandingPage.vue';
import { Link } from '@inertiajs/vue3';

const whatsappNumber = '5543988371337'; // Substitua pelo número real
const whatsappMessage = encodeURIComponent('Olá! Gostaria de saber mais sobre a Aura.');
const whatsappLink = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;
</script>

<template>
    <LandingPage title="Contato">
        <div class="py-24 bg-gradient-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
            <div class="max-w-4xl mx-auto px-6 pt-20">
                <!-- Cabeçalho -->
                <div class="text-center mb-6">
                    <h1 class="text-4xl font-bold mb-4 bg-gradient-to-r from-blue-900 to-indigo-600 inline-block text-transparent bg-clip-text">
                        Vamos conversar?
                    </h1>
                    <p class="text-gray-600 dark:text-gray-400 text-lg">
                        Estamos aqui para te ajudar em cada etapa da sua jornada
                    </p>
                </div>

                <!-- Card de Contato -->
                <div class="max-w-lg mx-auto bg-white shadow-sm border border-gray-200 dark:border-gray-700 dark:bg-gray-800 rounded-xl overflow-hidden mb-8">
                    <!-- Coluna do WhatsApp -->
                    <div class="p-8 flex items-center justify-center">
                        <div class="space-y-6">
                            <div class="flex items-center space-x-4">
                                <div class="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center shadow-md">
                                    <svg class="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                                    </svg>
                                </div>
                                <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
                                    WhatsApp
                                </h3>
                            </div>

                            <p class="text-gray-600 dark:text-gray-400">
                                Preferimos o WhatsApp para atendê-lo de forma ágil e personalizada. É só clicar no botão abaixo:
                            </p>

                            <!-- Botão WhatsApp -->
                            <a
                                :href="whatsappLink"
                                target="_blank"
                                rel="noopener noreferrer"
                                class="inline-flex items-center justify-center w-full px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-lg"
                            >
                                <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                                </svg>
                                Iniciar conversa
                            </a>
                        </div>
                    </div>
                </div>

                <!-- FAQ Link -->
                <div class="text-center">
                    <p class="text-gray-600 dark:text-gray-400 mb-4">
                        Ainda com dúvidas? Confira nossas perguntas frequentes
                    </p>
                    <Link
                        href="#faq"
                        class="inline-flex items-center text-indigo-600 dark:text-indigo-400 font-medium hover:text-indigo-500 transition-colors"
                    >
                        Ver FAQ
                        <svg class="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                        </svg>
                    </Link>
                </div>
            </div>
        </div>
    </LandingPage>
</template>

<style scoped>
.bg-clip-text {
    -webkit-background-clip: text;
    background-clip: text;
}
</style>
