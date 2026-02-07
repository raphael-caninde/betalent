<script setup>
import { ref, onMounted, watch, nextTick } from 'vue';
import { router } from '@inertiajs/vue3';
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import TypewriterEffect from '@/Components/TypewriterEffect.vue';
import { DownloadIcon, PencilIcon } from '@heroicons/vue/outline';
import ApplicationLogo from "@/Components/ApplicationLogo.vue";
import RedirectBackButton from "@/Pages/Components/RedirectBackButton.vue";

const props = defineProps({
    prontuario: {
        type: Object,
        required: true
    },
});

const prontuarioText = ref('');
const isGenerating = ref(true);
const isProntuarioReady = ref(false);

const generateProntuario = async () => {
    isGenerating.value = true;

    // Sanitizar a resposta, remove qualquer aspas simples, duplas e triplas no começo e no final da string, mantendo somente as aspas das classes
    // texto começa com aspas simples, duplas ou triplas? Se sim, remove as aspas do inicio e do final do conteudo da string
    if(props.prontuario.note_content.startsWith('```html')) {
        prontuarioText.value = props.prontuario.note_content.slice(7, -3);
    } else {
        prontuarioText.value = props.prontuario.note_content;
    }

    await new Promise(resolve => setTimeout(resolve, 200)); // Simula IA gerando
    // prontuarioText.value = sanitizedProntuario;
    isGenerating.value = false;
};

// Quando o TypewriterEffect terminar, marca como pronto
const handleTextReady = () => {
    isGenerating.value = false;
    isProntuarioReady.value = true;
};

const editProntuario = () => {
    router.get(route('documents.edit.prontuario', { prontuario: props.prontuario.id }));
};

onMounted(() => {
    generateProntuario();
});
</script>

<template>
    <AuthenticatedLayout title="Prontuario Gerado com Aura Intelligence">
        <template #header>
            <div class="max-w-3xl mx-auto">
                <div class="flex items-center justify-between">
                    <RedirectBackButton :route="route('documents.create.prontuariowithAi')" />

                    <div v-if="prontuarioText && isProntuarioReady" class="w-full flex items-center justify-end gap-2">
                        <button @click="editProntuario()" class="rounded-xl px-4 py-2 bg-transparent hover:bg-gray-200 dark:hover:bg-dark-eval-2 text-gray-500 dark:text-gray-400 transition-all duration-300">
                            <PencilIcon class="size-5"/>
                        </button>

                        <button class="px-4 py-2 bg-aura_blue-main hover:bg-indigo-500 text-white text-sm font-medium rounded-lg shadow-md
                        hover:shadow-none transition duration-300 flex items-center gap-2" id="download-prontuario">
                            <DownloadIcon class="size-5"/>
                            Download Prontuário
                        </button>
                    </div>
                </div>
            </div>
        </template>

        <div class="max-w-3xl mx-auto">
            <!-- Área de geração -->
            <div class="bg-white dark:bg-dark-eval-1 rounded-xl shadow-md p-4">
                <div v-if="isGenerating" class="w-full p-4">
                    <div class="w-full flex items-center justify-center mb-4">
                        <div class="w-12 h-12 border-t-2 border-b-2 border-indigo-500 rounded-full animate-spin"></div>
                    </div>
                    <p class="text-center text-sm text-gray-500 dark:text-gray-400">
                        Gerando prontuário com Aura Intelligence...
                    </p>
                </div>

                <div v-else-if="prontuarioText" class="w-full space-y-4">
                    <div class="w-full p-2 sm:p-4 space-y-4">
                        <div class="w-full flex items-center justify-start gap-2">
                            <ApplicationLogo :shape="'quadrado'" class="size-12"/>
                            <div>
                                <p class="font-semibold text-gray-900 dark:text-gray-400">Aura Intelligence</p>
                                <p class="text-sm text-gray-600 dark:text-gray-400">
                                    <i class="flex items-center" v-if="!isProntuarioReady">
                                        Digitando<span class="typing-dots">...</span>
                                    </i>
                                    <span v-else>Disponha ;)</span>
                                </p>
                            </div>
                        </div>

                        <div class="w-full h-[1px] bg-gray-200 dark:bg-gray-700"></div>

                        <div class="overflow-y-auto">
                            <div class="prose dark:prose-invert max-w-none">
                                <TypewriterEffect 
                                    :text="prontuarioText" 
                                    :speed="2"
                                    @textReady="handleTextReady"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>

<style scoped>
.typing-dots {
    display: inline-block;
    width: 18px;
    animation: typingDots 1.5s infinite;
    overflow: hidden;
}

@keyframes typingDots {
    0% { width: 0; }
    25% { width: 6px; }
    50% { width: 12px; }
    75% { width: 18px; }
    100% { width: 0; }
}

.prose {
    max-width: none;
}

.prose h2 {
    color: #4F46E5;
    margin-top: 2em;
    margin-bottom: 1em;
}

.prose h3 {
    color: #6366F1;
    margin-top: 1.5em;
    margin-bottom: 0.5em;
}

.prose ul {
    list-style-type: disc;
    padding-left: 1.5em;
}

.prose p {
    margin-bottom: 1em;
}

/* Modo escuro */
.dark .prose h2 {
    color: #818CF8;
}

.dark .prose h3 {
    color: #A5B4FC;
}
</style> 