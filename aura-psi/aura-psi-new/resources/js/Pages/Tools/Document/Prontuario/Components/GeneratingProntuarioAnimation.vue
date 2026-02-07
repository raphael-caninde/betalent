<script setup>
import { EyeIcon } from '@heroicons/vue/outline';
import { DocumentTextIcon } from '@heroicons/vue/outline';
import { usePage } from '@inertiajs/vue3';
import { ref, onMounted, computed, watch, onBeforeUnmount } from 'vue';

const user = usePage().props.auth.user;
const props = defineProps({
    isGeneratingProntuario: {
        type: Boolean,
        required: true,
    },
    prontuarioGenerated: {
        type: Boolean,
        required: true,
    },
    prontuarioId: {
        type: Number,
        default: null
    }
});

const isMobile = ref(false);

// Para animação de digitação
const text = "Enquanto a Aura Intelligence processa os dados e escreve seu prontuário de maneira profissional, você pode relaxar e seguir com suas outras atividades. A criatividade leva tempo.";
const typedText = ref('');
const currentIndex = ref(0);
const isTyping = ref(false);

// Lista simplificada dos textos a serem exibidos
const textos = [
    "Estou lendo as suas anotações...",
    "Interpretando o caso...",
    "Estruturando o raciocínio...",
    "Revisando o prontuário...",
    "Dando os toques finais...",
];

// Variáveis de estado para os textos
const textosExibidos = ref([
    { visible: false, completo: false, texto: '' },
    { visible: false, completo: false, texto: '' },
    { visible: false, completo: false, texto: '' },
    { visible: false, completo: false, texto: '' },
    { visible: false, completo: false, texto: '' }
]);

// Estado atual da animação
const etapaAtual = ref(0);
const progresso = ref(5);
const textoProgresso = ref('5%');
const animacaoIniciada = ref(false);

// Armazenar todos os temporizadores para limpeza
const timers = [];

// Limpar todos os temporizadores
function limparTimers() {
    while (timers.length) {
        clearTimeout(timers.pop());
    }
}

// Limpar quando o componente for desmontado
onBeforeUnmount(() => {
    limparTimers();
});

onMounted(() => {
    isMobile.value = window.innerWidth < 768;
    
    // Iniciar apenas a animação básica de texto na parte inferior
    startBasicTyping();
});

// Observar mudanças na prop isGeneratingProntuario e prontuarioGenerated
watch(
    [() => props.isGeneratingProntuario, () => props.prontuarioGenerated], 
    ([gerando, gerado], [antigoGerando, antigoGerado]) => {
        console.log("Estado mudou:", { gerando, gerado });
        
        if (gerando === true) {
            // Iniciar animação apenas quando props.isGeneratingProntuario se tornar true
            resetarAnimacao();
            setTimeout(() => iniciarEtapa(0), 500);
        } else if (antigoGerando === true && gerando === false) {
            // Limpar animação quando parar de gerar
            limparTimers();
        }
        
        // Mostrar notificação quando o prontuário for gerado com sucesso
        if (gerado === true && antigoGerado === false) {
            setTimeout(() => {
                mostrarNotificacao();
            }, 500);
        }
    }, 
    { immediate: true }
);

// Controle da notificação
const notificacaoVisivel = ref(false);

function mostrarNotificacao() {
    notificacaoVisivel.value = true;
    
    // Esconder após 10 segundos
    setTimeout(() => {
        notificacaoVisivel.value = false;
    }, 10000);
}

function fecharNotificacao() {
    notificacaoVisivel.value = false;
}

// Resetar a animação completamente
function resetarAnimacao() {
    limparTimers();
    etapaAtual.value = 0;
    progresso.value = 5;
    textoProgresso.value = '5%';
    
    // Resetar todos os textos
    textosExibidos.value.forEach(item => {
        item.visible = false;
        item.completo = false;
        item.texto = '';
    });
}

// Iniciar uma etapa específica
function iniciarEtapa(indice) {
    if (indice >= textos.length) return;
    
    // Atualizar a etapa atual
    etapaAtual.value = indice;
    
    // Tornar a etapa visível
    textosExibidos.value[indice].visible = true;
    
    // Iniciar a digitação do texto letra por letra
    digitarTexto(indice);
}

// Digitar o texto letra por letra
function digitarTexto(indice) {
    const item = textosExibidos.value[indice];
    const textoAlvo = textos[indice];
    
    // Função para adicionar uma letra
    function adicionarLetra(posicao) {
        if (posicao < textoAlvo.length) {
            item.texto = textoAlvo.substring(0, posicao + 1);
            const timer = setTimeout(() => adicionarLetra(posicao + 1), 50);
            timers.push(timer);
        } else {
            // Texto completo, marcar como concluído após um delay
            const timer = setTimeout(() => {
                item.completo = true;
                
                // Atualizar o progresso
                const novoProgresso = 5 + Math.round((indice + 1) / textos.length * 90);
                progresso.value = novoProgresso;
                textoProgresso.value = `${novoProgresso}%`;
                
                // Avançar para a próxima etapa após um delay
                if (indice < textos.length - 1) {
                    const timer = setTimeout(() => iniciarEtapa(indice + 1), 800);
                    timers.push(timer);
                }
            }, 300);
            timers.push(timer);
        }
    }
    
    // Iniciar a digitação a partir da primeira letra
    adicionarLetra(0);
}

// Animação básica de texto na parte inferior
function startBasicTyping() {
    isTyping.value = true;
    typeNextChar();
}

function typeNextChar() {
    if (currentIndex.value < text.length) {
        typedText.value += text[currentIndex.value];
        currentIndex.value++;
        
        const randomDelay = Math.floor(Math.random() * 70) + 30;
        setTimeout(typeNextChar, randomDelay);
    } else {
        setTimeout(() => {
            typedText.value = '';
            currentIndex.value = 0;
            typeNextChar();
        }, 3000);
    }
}

// Classes dinâmicas
const documentClass = computed(() => {
    return {
        'shadow-growing': props.isGeneratingProntuario,
        'complete': props.prontuarioGenerated
    };
});
</script>

<template>
    <!-- Tela de geração em andamento -->
    <div v-show="isGeneratingProntuario"
         class="w-full aspect-[5/3] bg-white dark:bg-gray-800 rounded-2xl p-6 overflow-hidden relative
                flex items-center justify-center transition-all duration-700 ease-out">
        
        <!-- Fundo com grid estilo Apple -->
        <div class="absolute inset-0 grid-pattern opacity-10 dark:opacity-20"></div>
        
        <!-- Área de visualização do documento "sendo escrito" -->
        <div class="w-full max-w-2xl mx-auto flex flex-col h-full">
            <!-- Barra de status superior -->
            <div class="flex items-center justify-between mb-6">
                <div class="flex items-center space-x-1.5">
                    <span class="h-3 w-3 rounded-full bg-red-500 block animate-pulse"></span>
                    <span class="h-3 w-3 rounded-full bg-yellow-500 block animate-pulse" style="animation-delay: 0.2s"></span>
                    <span class="h-3 w-3 rounded-full bg-green-500 block animate-pulse" style="animation-delay: 0.4s"></span>
                </div>
                
                <div class="flex items-center gap-2">
                    <div class="animate-pulse size-3 rounded-full bg-indigo-500"></div>
                    <div class="px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 text-xs font-medium">
                        {{ textoProgresso }}
                    </div>
                </div>
            </div>
            
            <!-- Documento sendo "escrito" -->
            <div :class="['document-container relative', documentClass]">
                <!-- Cabeçalho do documento -->
                <div class="mb-6 flex items-center space-x-2">
                    <div class="w-8 h-8 rounded-lg bg-aura_blue-main flex items-center justify-center">
                        <DocumentTextIcon class="w-5 h-5 text-white" />
                    </div>
                    <div class="h-5 bg-gray-200 dark:bg-gray-700 rounded w-40 document-line" 
                         :style="{ '--delay': '0.1s', '--width': '80%' }"></div>
                </div>
                
                <!-- Conteúdo do prontuário sendo "escrito" -->
                <div class="space-y-1 prose prose-sm dark:prose-invert max-w-none">
                    <div v-for="(item, index) in textosExibidos" 
                         :key="index"
                         v-show="item.visible"
                         class="flex items-center space-x-2">
                        <div v-if="item.completo" class="text-green-600 dark:text-green-400 flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                            </svg>
                        </div>
                        <div v-else class="text-indigo-600 dark:text-indigo-400 animate-pulse flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clip-rule="evenodd" />
                            </svg>
                        </div>
                        <div class="font-medium text-gray-700 dark:text-gray-300">
                            <span class="typing-text">{{ item.texto }}</span>
                            <span v-if="index === etapaAtual.value && !item.completo" class="typing-caret"></span>
                        </div>
                    </div>
                </div>
                
                <!-- Indicador de atividade da IA (cursor) -->
                <div class="ai-cursor"></div>
            </div>
            
            <!-- Barra de progresso sofisticada -->
            <div class="mt-auto">
                <div class="text-sm text-gray-500 dark:text-gray-400 mb-2 font-light italic">
                    {{ typedText }}
                </div>
                
                <div class="w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div class="h-full bg-gradient-to-r from-indigo-500 to-purple-600 progress-bar"
                         :style="{ width: progresso + '%' }"></div>
                </div>
            </div>
        </div>
    </div>
    
    <!-- Tela de prontuário gerado com sucesso -->
    <div v-show="!isGeneratingProntuario && prontuarioGenerated"
        class="w-full aspect-[5/3] bg-white dark:bg-gray-800 rounded-2xl p-6 overflow-hidden
               flex flex-col items-center justify-center relative transition-all duration-700 ease-out">
        
        <!-- Efeito de partículas para celebração -->
        <div class="absolute inset-0 success-particles"></div>
        
        <!-- Ícone de sucesso com animação -->
        <div class="relative z-10 mb-6">
            <div class="success-ring"></div>
            <svg class="w-20 h-20 text-green-500 success-checkmark" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
        </div>
        
        <!-- Mensagem de sucesso -->
        <h3 class="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-teal-400 mb-2 z-10">
            Prontuário concluído
        </h3>
        
        <p class="text-sm text-gray-600 dark:text-gray-300 max-w-md text-center mb-8 z-10">
            Seu documento foi gerado com <span class="font-medium">precisão e cuidado</span> pela Aura Intelligence.
        </p>
        
        <!-- Botão para visualizar o prontuário -->
        <!-- <a :href="route('documents.show.prontuarioGeneratedWithAi', newProntuario)"
           class="px-6 py-3 bg-gradient-to-r from-indigo-600 to-indigo-500 text-white font-medium rounded-2xl
                  transition duration-300 transform hover:scale-105 hover:shadow-lg flex items-center gap-2 z-10">
            <span>Visualizar Prontuário</span>
            <EyeIcon class="w-5 h-5" />
        </a> -->
    </div>
    
    <!-- Notificação de prontuário gerado -->
    <div v-if="notificacaoVisivel && prontuarioGenerated" 
         class="fixed bottom-6 right-6 z-50 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-4 w-80 transform transition-all duration-500 ease-out"
         :class="{ 'translate-x-0 opacity-100': notificacaoVisivel, 'translate-x-full opacity-0': !notificacaoVisivel }">
        <div class="flex items-start">
            <div class="flex-shrink-0 mt-0.5">
                <div class="relative">
                    <svg class="w-10 h-10 text-green-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path class="checkmark-path" stroke-dasharray="60" stroke-dashoffset="60" d="M20 6L9 17l-5-5" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <span class="absolute inset-0 flex items-center justify-center">
                        <span class="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-green-400 opacity-75"></span>
                    </span>
                </div>
            </div>
            <div class="ml-3 w-0 flex-1">
                <p class="text-sm font-medium text-gray-900 dark:text-white">Prontuário gerado com sucesso!</p>
                <p class="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Seu prontuário foi finalizado e está pronto para visualização.
                </p>
                <div class="mt-3">
                    <!-- <a :href="route('documents.show.prontuarioGeneratedWithAi', prom)" 
                       class="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md shadow-sm text-white bg-aura_blue-main hover:bg-aura_blue-dark focus:outline-none">
                        <EyeIcon class="h-4 w-4 mr-1" /> Ver prontuário
                    </a> -->
                </div>
            </div>
            <div class="ml-4 flex-shrink-0 flex">
                <button @click="fecharNotificacao" class="bg-white dark:bg-gray-800 rounded-md inline-flex text-gray-400 hover:text-gray-500 focus:outline-none">
                    <span class="sr-only">Fechar</span>
                    <svg class="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd" />
                    </svg>
                </button>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* Estilos para o grid pattern do fundo */
.grid-pattern {
    background-image: radial-gradient(circle, rgba(99, 102, 241, 0.1) 1px, transparent 1px);
    background-size: 20px 20px;
}

/* Estilos para o documento */
.document-container {
    background: rgba(255, 255, 255, 0.7);
    border-radius: 12px;
    padding: 1.5rem;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
    transition: all 0.5s ease;
    height: 65%;
    overflow: hidden;
    position: relative;
}

.dark .document-container {
    background: rgba(31, 41, 55, 0.7);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
}

.shadow-growing {
    animation: shadowPulse 3s infinite alternate;
}

.document-line {
    position: relative;
    overflow: hidden;
    transform: scaleX(0);
    transform-origin: left;
    opacity: 0.7;
}

.document-line.animated {
    animation: lineWrite 0.6s forwards cubic-bezier(0.34, 1.56, 0.64, 1);
    animation-delay: var(--delay, 0s);
}

/* Estilos para texto sendo digitado */
.typing-text {
    opacity: 0.9;
}

.typing-caret {
    display: inline-block;
    width: 2px;
    height: 1em;
    background-color: currentColor;
    margin-left: 1px;
    vertical-align: text-bottom;
    animation: caretBlink 0.8s infinite;
}

/* Cursor de IA simulando "pensamento" */
.ai-cursor {
    position: absolute;
    height: 8px;
    width: 8px;
    border-radius: 50%;
    background: rgba(124, 58, 237, 0.6);
    filter: blur(2px);
    bottom: 20%;
    left: 20%;
    animation: aiCursorMove 12s infinite alternate cubic-bezier(0.45, 0.05, 0.55, 0.95);
    box-shadow: 0 0 8px 2px rgba(124, 58, 237, 0.3);
    opacity: 0.8;
    z-index: 5;
}

/* Animação da barra de progresso */
.progress-bar {
    transition: width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
    background-size: 200% 100%;
    animation: gradientShift 2s linear infinite;
}

/* Estilos para o sucesso */
.success-ring {
    position: absolute;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    border: 3px solid #10B981;
    animation: ringExpand 0.6s ease-out forwards;
    opacity: 0;
}

.success-checkmark {
    animation: checkmarkDraw 0.8s ease-out forwards 0.2s;
    stroke-dasharray: 40;
    stroke-dashoffset: 40;
}

.success-particles {
    background-image: 
        radial-gradient(circle, #10B981 1px, transparent 1px),
        radial-gradient(circle, #6366F1 1px, transparent 1px),
        radial-gradient(circle, #8B5CF6 1px, transparent 1px);
    background-size: 20px 20px;
    animation: particleDrift 20s linear infinite;
    opacity: 0.3;
}

/* Animações */
@keyframes lineWrite {
    from {
        transform: scaleX(0);
    }
    to {
        transform: scaleX(calc(var(--width, 100) / 100));
    }
}

@keyframes caretBlink {
    0%, 100% {
        opacity: 0;
    }
    50% {
        opacity: 1;
    }
}

@keyframes aiCursorMove {
    0% {
        left: 10%;
        bottom: 80%;
        opacity: 0.5;
        transform: scale(0.8);
    }
    20% {
        left: 60%;
        bottom: 85%;
        opacity: 0.8;
        transform: scale(1.2);
    }
    30% {
        left: 75%;
        bottom: 60%;
        opacity: 0.6;
        transform: scale(0.9);
    }
    45% {
        left: 20%;
        bottom: 65%;
        opacity: 0.9;
        transform: scale(1.3);
    }
    60% {
        left: 50%;
        bottom: 30%;
        opacity: 0.7;
        transform: scale(1);
    }
    75% {
        left: 80%;
        bottom: 20%;
        opacity: 0.8;
        transform: scale(1.1);
    }
    85% {
        left: 40%;
        bottom: 10%;
        opacity: 0.6;
        transform: scale(0.9);
    }
    100% {
        left: 15%;
        bottom: 40%;
        opacity: 0.7;
        transform: scale(1);
    }
}

@keyframes shadowPulse {
    0% {
        box-shadow: 0 4px 20px rgba(99, 102, 241, 0.1);
    }
    100% {
        box-shadow: 0 8px 30px rgba(99, 102, 241, 0.3);
    }
}

@keyframes gradientShift {
    0% {
        background-position: 0% 50%;
    }
    100% {
        background-position: 100% 50%;
    }
}

@keyframes ringExpand {
    0% {
        transform: scale(0.5);
        opacity: 0.8;
    }
    100% {
        transform: scale(1);
        opacity: 0;
    }
}

@keyframes checkmarkDraw {
    to {
        stroke-dashoffset: 0;
    }
}

@keyframes particleDrift {
    0% {
        background-position: 0px 0px, 10px 10px, 20px 5px;
    }
    100% {
        background-position: 100px 50px, 110px 60px, 80px 100px;
    }
}
</style>