<script setup>
import { ref, watch, onUnmounted } from 'vue';

// Define a prop para controlar o início da animação
const props = defineProps({
    isLoading: {
        type: Boolean,
        default: false
    }
});

// A lista de mensagens a serem exibidas em sequência
const messages = [
    "Salvando informações...",
    "Aguarde um instante...",
    "Finalizando operação...",
    "Pronto!"
];

// Estado reativo para a mensagem atualmente exibida
const currentMessage = ref(messages[0]);
const isAnimating = ref(false);
let intervalId = null;

watch(() => props.isLoading, (newValue) => {
    if (newValue && !isAnimating.value) {
        startAnimation();
    }
});

// Inicia o ciclo de troca de mensagens
const startAnimation = () => {
    isAnimating.value = true;
    let messageIndex = 0;
    currentMessage.value = messages[0];

    intervalId = setInterval(() => {
        messageIndex++;

        if (messageIndex < messages.length) {
            currentMessage.value = messages[messageIndex];
        } else {
            stopAnimation();
        }
    }, 500); // 1500ms = 1.5 segundos
};

// Limpa o intervalo para parar a animação
const stopAnimation = () => {
    if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
    }
};

// Garante que o intervalo seja limpo se o componente for destruído
onUnmounted(() => {
    stopAnimation();
});
</script>

<template>
    <div class="flex flex-col items-center justify-center space-y-4 min-h-[400px]">
        <!-- O spinner animado -->
        <div class="rounded-full animate-spin size-12 border-4 border-indigo-300 border-t-indigo-600"></div>
        
        <!-- O texto que muda dinamicamente -->
        <p class="text-lg font-semibold text-gray-700 dark:text-gray-300 text-center transition-opacity duration-300">
            {{ currentMessage }}
        </p>
    </div>
</template>