<script setup>
import { computed, onMounted, onBeforeUnmount } from 'vue';
import { useProntuarioGenerationStore } from '@/Stores/ProntuarioGenerationStore';
import { Link } from '@inertiajs/vue3';
import { DocumentTextIcon, EyeIcon } from '@heroicons/vue/outline';
import { usePage } from '@inertiajs/vue3';

const page = usePage();

const prontuarioStore = useProntuarioGenerationStore();

const isGenerating = computed(() => prontuarioStore.isGenerating);
const hasGenerated = computed(() => prontuarioStore.hasGenerated);
const prontuarioId = computed(() => prontuarioStore.generatedProntuarioId);
const showNotification = computed(() => prontuarioStore.showNotification);

const user = computed(() => page.props.auth.user);

const dismiss = () => {
    prontuarioStore.setShowNotification(false);

    if (hasGenerated.value) {
        prontuarioStore.resetState();
    }
};
</script>

<template>
    <div v-if="isGenerating || hasGenerated" class="fixed bottom-4 right-4 z-50 max-w-sm overflow-hidden">

        <!-- Status de geração em andamento -->
        <div v-if="isGenerating && showNotification"
            class="bg-white dark:bg-dark-eval-1 shadow-lg dark:shadow-2xl rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div class="flex items-center space-x-3">
                <div class="relative">
                    <svg class="animate-spin size-8 text-indigo-600" xmlns="http://www.w3.org/2000/svg" fill="none"
                        viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4">
                        </circle>
                        <path class="opacity-75" fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                        </path>
                    </svg>
                    <div class="absolute inset-0 flex items-center justify-center">
                        <DocumentTextIcon class="size-4 text-indigo-600" />
                    </div>
                </div>
                <div>
                    <h3 class="text-sm font-medium text-gray-900 dark:text-gray-100">Gerando prontuário...</h3>
                    <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        Notificaremos você quando estiver pronto
                    </p>
                </div>
                <button @click="dismiss" class="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-400" fill="none"
                        viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>

        <!-- Status de geração concluída -->
        <div v-if="hasGenerated"
            class="bg-white dark:bg-dark-eval-1 shadow-lg dark:shadow-2xl rounded-lg p-4 border border-gray-200 dark:border-gray-700">
            <div class="flex items-center space-x-3">
                <div class="relative flex-shrink-0">
                    <svg class="size-8 text-green-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"
                        fill="currentColor">
                        <path fill-rule="evenodd"
                            d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm13.36-1.814a.75.75 0 10-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 00-1.06 1.06l2.25 2.25a.75.75 0 001.14-.094l3.75-5.25z"
                            clip-rule="evenodd" />
                    </svg>
                </div>
                <div>
                    <h3 class="text-sm font-medium text-gray-900 dark:text-gray-100">Prontuário gerado com sucesso!</h3>
                    <div class="mt-2">
                        <Link :href="route('documents.show.prontuarioGeneratedWithAi', prontuarioId)"
                            class="inline-flex items-center px-2 py-1 text-xs font-medium text-white bg-aura_blue-main rounded hover:bg-indigo-500">
                        <EyeIcon class="mr-1 h-3 w-3" />
                        Ver prontuário
                        </Link>
                    </div>
                </div>
                <button @click="dismiss" class="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-400" fill="none"
                        viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                            d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
        </div>
    </div>
</template>