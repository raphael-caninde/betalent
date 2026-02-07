<script setup>
import Button from '@/Components/Button.vue';
import Modal from '@/Components/Modal.vue';
import { XIcon, QuestionMarkCircleIcon } from '@heroicons/vue/outline';
import { ref } from 'vue';

const props = defineProps({
    videoUrl: {
        type: String,
        default: null,
    },
    iconSize: {
        type: String,
        default: 'size-5',
    },
});

const showTutorial = ref(false);

</script>

<template>
    <Button @click="showTutorial = true" variant="secondary" icon-only="true" size="base" class="shadow-none">
        <QuestionMarkCircleIcon :class="iconSize" />
    </button>

    <Modal :show="showTutorial" @close="showTutorial = false" :closeable="false" maxWidth="4xl">
        <div class="bg-white dark:bg-dark-eval-1 rounded-xl shadow p-4 space-y-4">
            <!-- Cabeçalho -->
            <header class="flex justify-between items-center">
                <div class="flex items-center gap-4">
                    <div class="p-3 rounded-xl bg-gray-100 dark:bg-dark-eval-2 border border-gray-200 dark:border-gray-600">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" 
                        class="size-5 text-gray-600 dark:text-gray-300">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
                        </svg>
                    </div>
                    <div>
                        <h2 class="text-base font-semibold text-gray-900 dark:text-gray-100">
                            Como usar essa ferramenta?
                        </h2>
                        <p class="text-sm text-gray-500 dark:text-gray-400">
                            Confira o vídeo abaixo.
                        </p>
                    </div>
                </div>

                <button @click="showTutorial = false" class="bg-transparent hover:bg-gray-100 dark:hover:bg-dark-eval-2 p-2 rounded-full transition-colors duration-300">
                    <XIcon class="size-5 text-gray-600 dark:text-gray-400" />
                </button>
            </header>

            <!-- <div class="w-full border-b border-gray-200 dark:border-gray-600"></div> -->

            <div class="flex flex-col gap-4">
                <div class="w-full bg-gray-100 dark:bg-dark-eval-2 h-0 pb-[56.25%] relative rounded-2xl shadow-md overflow-hidden">
                    <iframe 
                        class="absolute inset-0 w-full h-full" :src="videoUrl" 
                        frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                        allowfullscreen
                    >
                    </iframe>
                </div>
            </div>

            <div class="w-full border-b border-gray-200 dark:border-gray-600"></div>

            <!-- Não resolveu o problema? -->
            <div class="space-y-4">
                <div class="space-y-1">
                    <h3 class="text-sm font-semibold text-gray-900 dark:text-gray-100">
                        Ainda está com dúvidas?
                    </h3>
                    <p class="text-sm text-gray-500 dark:text-gray-400">
                        Chame alguém da Aura para te ajudar!
                    </p>
                </div>

                <!-- Botão de contato -->
                <div class="w-full flex justify-end">
                    <Button variant="primary" class="w-full sm:w-auto">
                        <div class="w-full flex items-center justify-center text-center gap-2">
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
                                <path stroke-linecap="round" stroke-linejoin="round" d="M7.5 8.25h9m-9 3H12m-9.75 1.51c0 1.6 1.123 2.994 2.707 3.227 1.129.166 2.27.293 3.423.379.35.026.67.21.865.501L12 21l2.755-4.133a1.14 1.14 0 0 1 .865-.501 48.172 48.172 0 0 0 3.423-.379c1.584-.233 2.707-1.626 2.707-3.228V6.741c0-1.602-1.123-2.995-2.707-3.228A48.394 48.394 0 0 0 12 3c-2.392 0-4.744.175-7.043.513C3.373 3.746 2.25 5.14 2.25 6.741v6.018Z" />
                            </svg>
                            
                            <p class="text-white">
                                Chamar
                            </p>
                        </div>
                    </Button>
                </div>
            </div>
        </div>
    </Modal>
    
</template>