<script setup>
import { ref } from 'vue';
import AgendaPreview from '../Previews/AgendaPreview.vue';
import FinancePreview from '../Previews/FinancePreview.vue';
import DocumentsPreview from '../Previews/DocumentsPreview.vue';

const activeTab = ref('agenda');

const features = {
    agenda: {
        title: 'Agendamentos',
        mobileTitle: 'Agendamentos',
        description: 'Organize suas sessões de forma simples e intuitiva',
        component: AgendaPreview,
        highlights: [
            'Visualização diária, semanal e mensal',
            'Confirmações de presença com texto personalizado',
            'Reagendamentos simplificados'
        ]
    },
    finance: {
        title: 'Financeiro',
        mobileTitle: 'Financeiro',
        description: 'Acompanhe pagamentos e envie cobranças automaticamente',
        component: FinancePreview,
        highlights: [
            'Visão clara dos pagamentos pendentes',
            'Cobranças automáticas',
            'Controle de pacotes de sessões'
        ]
    },
    documents: {
        title: 'Documentos',
        mobileTitle: 'Docs',
        description: 'Mantenha seus registros organizados e seguros',
        component: DocumentsPreview,
        highlights: [
            'Documentos criptografados',
            'Protegidos por senha',
            'Busca rápida por paciente',
        ]
    }
};
</script>

<template>
    <section id="platform-preview" class="bg-gray-100 dark:bg-dark-eval-0">
        <div class="max-w-7xl mx-auto px-6 py-24">
            <!-- Cabeçalho -->
            <div class="text-center max-w-3xl mx-auto mb-16">
                <h2 class="text-4xl font-bold mb-6 text-indigo-600 inline-block">
                    Experimente a plataforma!
                </h2>
                <p class="text-gray-600 dark:text-gray-400 text-lg">
                    Veja como é fácil organizar sua semana
                </p>
            </div>
    
            <!-- Tabs de Navegação -->
            <div class="flex justify-center space-x-4 mb-12">
                <button
                    v-for="(feature, key) in features"
                    :key="key"
                    @click="activeTab = key"
                    class="px-4 py-2 rounded-full text-base font-medium transition-all duration-300"
                    :class="[
                        activeTab === key
                            ? 'bg-aura_blue-main text-white shadow-lg'
                            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                    ]"
                >
                    <p class="text-sm block sm:hidden">{{ feature.mobileTitle }}</p>
                    <p class="text-sm hidden sm:block">{{ feature.title }}</p>
                </button>
            </div>
    
            <!-- Layout Principal -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                <!-- Informações -->
                <div class="space-y-8 lg:order-2">
                    <div class="space-y-4">
                        <h3 class="text-3xl font-bold text-gray-900 dark:text-white">
                            {{ features[activeTab].title }}
                        </h3>
                        <p class="text-lg text-gray-600 dark:text-gray-400">
                            {{ features[activeTab].description }}
                        </p>
                    </div>
    
                    <!-- Lista de Highlights -->
                    <ul class="space-y-4">
                        <li
                            v-for="(highlight, index) in features[activeTab].highlights"
                            :key="index"
                            class="flex items-center space-x-3"
                        >
                            <div class="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center">
                                <svg class="w-4 h-4 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                                </svg>
                            </div>
                            <span class="text-gray-700 dark:text-gray-300">{{ highlight }}</span>
                        </li>
                    </ul>
                </div>
    
                <!-- Preview Interativa -->
                <div class="lg:order-1">
                    <div class="relative mx-auto max-w-[640px]">
                        <!-- Mockup do Laptop -->
                        <div class="relative laptop-mockup">
                            <!-- Tela do Laptop -->
                            <div class="relative rounded-2xl shadow-2xl overflow-hidden">
                                <!-- Barra de Título -->
                                <div class="bg-white dark:bg-gray-700 px-4 py-2 flex items-center space-x-2">
                                    <div class="flex space-x-2">
                                        <div class="w-3 h-3 rounded-full bg-red-500"></div>
                                        <div class="w-3 h-3 rounded-full bg-yellow-500"></div>
                                        <div class="w-3 h-3 rounded-full bg-green-500"></div>
                                    </div>
                                </div>
    
                                <!-- Componente Dinâmico -->
                                <div class="h-[450px] overflow-hidden">
                                    <component
                                        :is="features[activeTab].component"
                                        class="w-full h-full"
                                    />
                                </div>
                            </div>
                        </div>
    
                        <!-- Efeito de Reflexo -->
                        <div class="absolute -bottom-6 left-1/2 -translate-x-1/2 w-[80%] h-[20px] bg-black/20 dark:bg-black/40 blur-xl rounded-full"></div>
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<style scoped>
.bg-clip-text {
    -webkit-background-clip: text;
    background-clip: text;
}
</style>