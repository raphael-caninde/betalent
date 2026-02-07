<script setup>
import { Link } from '@inertiajs/vue3';
const aiFeatures = [
    {
        title: 'Prontuários Inteligentes',
        description: 'Eu organizo suas anotações em prontuários estruturados e mantenho tudo organizado para você.',
        icon: '🧠'
    },
    {
        title: 'Validação Automática',
        description: 'Monitoro os pagamentos em tempo real e te aviso assim que um paciente realizar o pagamento da sessão.',
        icon: '✅'
    },
    {
        title: 'Agendamento Otimizado',
        description: 'Faço o agendamento dos pacientes de forma automática, baseado nas preferências dos pacientes e do seu horário.',
        icon: '⚡'
    }
];
</script>

<template>
    <section class="py-24 relative overflow-hidden bg-gray-100 dark:bg-dark-eval-0">
        <!-- Background com efeito de gradiente e grid -->
        <div class="absolute inset-0">
            <div class="absolute inset-0 bg-grid-pattern opacity-5"></div>
        </div>

        <div class="max-w-7xl mx-auto px-6 relative z-10">
            <!-- Cabeçalho da Seção -->
            <div class="text-center max-w-3xl mx-auto mb-10">
                <span class="text-indigo-600 dark:text-indigo-400 font-semibold text-sm uppercase tracking-wider mb-4 block">
                    Inteligência Artificial
                </span>
                <h2 class="text-4xl md:text-5xl font-bold mb-6">
                    Conheça a <span class="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-500">Aura Intelligence</span>
                </h2>
                <p class="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">
                    Sua assistente pessoal que cria os prontuários, agenda as sessões e verifica a autenticidade dos pagamentos dos pacientes.
                </p>
            </div>

            <!-- Chat Interface Mockup -->
            <!-- <div class="max-w-4xl mx-auto bg-white dark:bg-gray-900 rounded-2xl shadow-xl p-6 mb-16 border border-gray-100 dark:border-gray-800">
                <div class="flex items-start space-x-4 mb-6">
                    <div class="w-10 h-10 rounded-full bg-gradient-to-r from-blue-900 to-indigo-600 flex items-center justify-center text-white text-xl">
                        A
                    </div>
                    <div class="flex-1">
                        <div class="bg-gray-100 dark:bg-gray-800 rounded-2xl p-4 inline-block">
                            <p class="text-gray-800 dark:text-gray-200">
                                Olá! Percebi que você tem 3 sessões agendadas para hoje. Já confirmei com todos os pacientes e organizei seus prontuários. Precisa de mais alguma coisa?
                            </p>
                        </div>
                        <span class="block text-sm text-gray-500 mt-2">Aura • Agora mesmo</span>
                    </div>
                </div>
            </div> -->

            <!-- Features Grid -->
            <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
                <div
                    v-for="(feature, index) in aiFeatures"
                    :key="index"
                    class="group bg-white dark:bg-gray-900 p-6 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-800"
                >
                    <div class="flex items-center space-x-4 mb-4">
                        <span class="text-3xl">{{ feature.icon }}</span>
                        <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
                            {{ feature.title }}
                        </h3>
                    </div>
                    <p class="text-gray-600 dark:text-gray-400">
                        {{ feature.description }}
                    </p>
                </div>
            </div>

            <!-- Call to Action -->
            <div class="text-center mt-16">
                <Link :href="route('register')" class="px-6 py-4 bg-gradient-to-r from-indigo-600 to-blue-500 text-white rounded-full shadow-lg text-lg hover:opacity-80 hover:shadow-none transition duration-300">
                    <span>Quero usar a Aura Intelligence</span>
                </Link>
            </div>
        </div>
    </section>
</template>

<style scoped>
.bg-grid-pattern {
    background-image: linear-gradient(to right, rgba(99, 102, 241, 0.1) 1px, transparent 1px),
                      linear-gradient(to bottom, rgba(99, 102, 241, 0.1) 1px, transparent 1px);
    background-size: 24px 24px;
}

.bg-clip-text {
    -webkit-background-clip: text;
    background-clip: text;
}
</style>