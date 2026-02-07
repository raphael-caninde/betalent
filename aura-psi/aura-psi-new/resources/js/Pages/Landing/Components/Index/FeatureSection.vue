<script setup>
import { ref } from 'vue';
import { Link } from '@inertiajs/vue3';
const features = [
    {
        title: 'Agenda Organizada',
        description: 'Não perca mais tempo com organização manual dos agendamentos. Use esse tempo para outra coisa e deixe o resto comigo.',
        icon: '🗓️',
    },
    {
        title: 'Financeiro Intuitivo',
        description: 'Organizar o financeiro com planilhas é cafona... você merece formas mais modernas, práticas e mais fáceis de usar.',
        icon: '💳',
    },
    {
        title: 'Avisos Automáticos',
        description: 'Não se enloqueça com os pacientes que não confirmam as sessões e esquecem de pagar. Deixe tudo comigo ;)',
        icon: '🔔',
    },
    {
        title: 'Documentos Seguros',
        description: 'Registros de sessões e prontuários protegidos por senha e criptografia de ponta. Acessíveis somente por você.',
        icon: '🔒',
    },
];

const activeFeature = ref(null);
</script>

<template>
    <section id="features" class="py-24 bg-gray-100 dark:bg-dark-eval-0">
        <div class="max-w-7xl mx-auto px-6 space-y-12">
            <div class="text-center max-w-5xl mx-auto mb-16">
                <h2 class="text-4xl font-bold mb-6 text-indigo-600 inline-block">
                    Ferramentas que fazem a diferença.
                </h2>
                <p class="text-gray-600 dark:text-gray-400 text-lg">
                    Os recursos corretos deixam a sua semana mais prazerosa e sua prática mais produtiva. Sabia disso?
                </p>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                <div
                    v-for="(feature, index) in features"
                    :key="index"
                    class="group relative bg-white dark:bg-dark-eval-3 p-8 rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-2 border border-gray-100 dark:border-gray-800"
                    @mouseenter="activeFeature = index"
                    @mouseleave="activeFeature = null"
                >
                    <!-- Ícone com fundo gradiente -->
                    <div class="absolute -top-5 left-6">
                        <div class="size-12 flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-800 to-indigo-600 text-white shadow-lg transform group-hover:scale-110 transition-transform duration-300">
                            <span class="text-2xl">{{ feature.icon }}</span>
                        </div>
                    </div>

                    <!-- Conteúdo -->
                    <div class="mt-8">
                        <h3 class="text-xl font-bold mb-3 text-gray-900 dark:text-white">
                            {{ feature.title }}
                        </h3>
                        <p class="text-gray-600 dark:text-gray-400 text-base leading-relaxed">
                            {{ feature.description }}
                        </p>
                        
                        <!-- Estatística com animação -->
                        <!-- <div class="mt-4 py-2 px-4 bg-indigo-50 dark:bg-gray-800 rounded-lg">
                            <p class="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
                                {{ feature.stats }}
                            </p>
                        </div> -->
                    </div>

                    <!-- Efeito de borda gradiente no hover -->
                    <div class="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-10 transition-opacity duration-300"></div>
                </div>
            </div>

            <!-- Call to Action -->
            <div class="w-full pt-12 flex items-center justify-center">
                <Link :href="route('register')" class="px-6 py-4 bg-aura_blue-main text-white rounded-full shadow-lg text-lg hover:opacity-80 hover:shadow-none transition duration-300">
                    Criar minha conta agora
                </Link>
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