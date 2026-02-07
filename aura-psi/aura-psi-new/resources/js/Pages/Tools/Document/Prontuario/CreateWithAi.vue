<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import { Link, usePage, router } from '@inertiajs/vue3';
import CardNoPatientsCreated from "@/Pages/Components/CardNoPatientsCreated.vue";
import CardNoAppointments from "@/Pages/Components/CardNoAppointments.vue";
import RedirectBackButton from "@/Pages/Components/RedirectBackButton.vue";
import { ref, onMounted, onBeforeUnmount, computed } from 'vue';
import { DocumentTextIcon, DownloadIcon, InformationCircleIcon, SearchIcon, UploadIcon, EyeIcon } from '@heroicons/vue/outline';
import Label from "@/Components/FormComponentes/Label.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import { formatDate } from "@/Composables/AuraUtils";
import { ArrowLeftIcon } from "@heroicons/vue/solid";
import DOMPurify from 'dompurify';
import TypewriterEffect from "@/Components/TypewriterEffect.vue";
import ApplicationLogo from "@/Components/ApplicationLogo.vue";
import { useForm } from '@inertiajs/vue3';
import { toast } from 'vue3-toastify';
import { useProntuarioGenerationStore } from '@/Stores/ProntuarioGenerationStore';
import GeneratingProntuarioAnimation from "./Components/GeneratingProntuarioAnimation.vue";
//import ProntuarioNotifications from "@/components/ProntuarioNotifications.vue";

const user = usePage().props.auth.user;
const dragOver = ref(false);
const showExplanation = ref(false);
const hasSeenExplanation = ref(false);
const searchTerm = ref('');
const prontuarioStore = useProntuarioGenerationStore();
const isGeneratingProntuario = computed(() => prontuarioStore.isGenerating);
const prontuarioGenerated = computed(() => prontuarioStore.hasGenerated);
const prontuarioId = computed(() => prontuarioStore.generatedProntuarioId);
// Referência para os listeners Echo para poder removê-los depois
const echoListeners = ref(null);

const tabUserNotes = ref(true);
const tabNoteSelected = ref(false);
const selectedNote = ref(null);

const tabUploadNewNote = ref(false);
const selectedFile = ref(null);
const fileInputRef = ref(null);

const props = defineProps({
    notes: {
        type: Array,
        default: []
    },
    hasAppointments: {
        type: Boolean,
        default: false
    },
    patients: {
        type: Array,
        default: []
    }
});

//prontuarioStore.resetState();

// Mostra as anotações salvas
const showUserNotes = () => {
    // Esconde a explicação
    showExplanation.value = false;

    // Esconde área de upload e limpa o campo de arquivo
    tabUploadNewNote.value = false;

    // Esconde anotação selecionada
    tabNoteSelected.value = false;

    // Mostra a aba de anotações salvas
    tabUserNotes.value = true;
};

// Escolhe uma anotação salva
const selectNote = (prontuario) => {
    // Esconde a explicação
    showExplanation.value = false;

    // Esconde área de upload e limpa o campo de arquivo
    tabUploadNewNote.value = false;
    selectedFile.value = null;
    if (fileInputRef.value) {
        fileInputRef.value.value = '';
    }

    // Seleciona a nota salva
    tabUserNotes.value = true;
    tabNoteSelected.value = true;

    // Referencia a anotação selecionada
    selectedNote.value = prontuario;
    prontuarioStore.setSelectedNote(prontuario);
    form.prontuario = selectedNote.value;
};

// Volta para a aba de anotações salvas
const goBackToSavedNotes = () => {
    // Esconde a explicação
    showExplanation.value = false;

    // Esconde área de upload
    tabUploadNewNote.value = false;

    // Esconde anotação selecionada
    tabNoteSelected.value = false;

    // Limpa a nota selecionada
    selectedNote.value = null;

    // Mostra a aba de anotações salvas
    tabUserNotes.value = true;
};

const tabSelectUploadNewNote = () => {
    // Esconde a explicação
    showExplanation.value = false;

    // Esconde a tab de anotação salva
    tabNoteSelected.value = false;

    // Limpa a anotação selecionada
    tabUserNotes.value = false;

    // Mostra o upload de nova nota
    tabUploadNewNote.value = true;
};

const handleFileSelect = (event) => {
    // Limpa a nota selecionada
    selectedNote.value = null;
    form.prontuario = null;

    const file = event.target.files[0];
    if (file && isValidFileType(file)) {
        selectedFile.value = file;
        form.file = selectedFile.value;
    }
};

const handleDrop = (event) => {
    event.preventDefault();
    dragOver.value = false;

    const file = event.dataTransfer.files[0];
    if (file && isValidFileType(file)) {
        selectedFile.value = file;
    }
};

const handleDragOver = (event) => {
    event.preventDefault();
    dragOver.value = true;
};

const handleDragLeave = () => {
    dragOver.value = false;
};

const isValidFileType = (file) => {
    const validTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    return validTypes.includes(file.type);
};

const removeFile = () => {
    selectedFile.value = null;
    if (fileInputRef.value) {
        fileInputRef.value.value = '';
    }
};

const toggleExplanation = () => {
    const explanationElement = document.getElementById('explanation');
    showExplanation.value = !showExplanation.value;

    if (showExplanation.value) {
        explanationElement.classList.remove('hidden');
        setTimeout(() => {
            explanationElement.classList.replace('opacity-0', 'opacity-100');
        }, 100);
    } else {
        setTimeout(() => {
            explanationElement.classList.replace('opacity-100', 'opacity-0');
            setTimeout(() => {
                explanationElement.classList.add('hidden');
            }, 300);
        }, 100);

        // Salvar a preferência do usuário quando ele fecha a explicação
        localStorage.setItem('hasSeenProntuarioExplanation', 'true');
        hasSeenExplanation.value = true;
    }
};

const filteredNotes = computed(() => {
    if (!searchTerm.value) return [];

    const lowerCaseSearchTerm = searchTerm.value.toLowerCase();

    // Filtra os prontuários uma única vez
    return props.notes.filter(prontuario => {
        // Separa o searchTerm em partes para busca mais flexível
        const searchTerms = lowerCaseSearchTerm.split(' ');

        return searchTerms.every(term =>
            prontuario.title.toLowerCase().includes(term) ||
            prontuario.patient.name.toLowerCase().includes(term) ||
            formatDate(prontuario.appointment.date).toLowerCase().includes(term)
        );
    });
});

const sanitizedContent = computed(() => {
    if (!selectedNote.value?.note_content) return '';
    return DOMPurify.sanitize(selectedNote.value.note_content, {
        ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'u', 'br'],
        ALLOWED_ATTR: ['href', 'target', 'rel', 'class'],
    });
});

const form = useForm({
    note: null,
    file: null
});

const generateProntuarioWithAi = () => {
    form.note = selectedNote.value;
    form.file = selectedFile.value;

    prontuarioStore.startGenerating();

    form.post(route('documents.generate.prontuariowithAi'), {
        onSuccess: () => {
            toast.info('Seu prontuário está sendo gerado...', {
                autoClose: 4000,
                position: "top-right"
            });
        },
        onError: (errors) => {
            prontuarioStore.resetState();
            toast.error(errors.note || 'Erro ao iniciar geração do prontuário');
        }
    });
};

const generatenotes = () => {
    if (!selectedFile.value) {
        toast.error('Por favor, selecione um arquivo para continuar.', {
            autoClose: 3000,
            position: "top-right"
        });
        return;
    }
    
    prontuarioStore.startGenerating();
    
    // Criar um FormData para enviar o arquivo
    const formData = new FormData();
    formData.append('file', selectedFile.value);
    
    // Enviar o arquivo para o servidor
    form.post(route('documents.generate.prontuariowithAiFile'), {
        onSuccess: () => {
            toast.info('Seu prontuário está sendo gerado a partir do arquivo...', {
                autoClose: 4000,
                position: "top-right"
            });
        },
        onError: (errors) => {
            prontuarioStore.resetState();
            toast.error(errors.file || 'Erro ao iniciar geração do prontuário a partir do arquivo');
        }
    });
};

onMounted(() => {
    console.log('Componente montado, configurando listeners...');

    // Verificar se há um estado de geração que não foi finalizado corretamente
    // e limpar se necessário
    if (prontuarioStore.isGenerating) {
        const now = new Date();
        if (prontuarioStore.generationStartTime) {
            const startTime = new Date(prontuarioStore.generationStartTime);
            const diffMinutes = Math.floor((now - startTime) / (1000 * 60));
            
            // Se está gerando há mais de 30 minutos, provavelmente travou
            if (diffMinutes > 30) {
                console.log(`Limpando estado de geração pendente que está ativo há ${diffMinutes} minutos`);
                prontuarioStore.resetState();
            }
        } else {
            // Se não tem timestamp de início, definir agora
            prontuarioStore.setGenerationStartTime(now.toISOString());
        }
    }

    // Verificar se o usuário já viu a explicação
    hasSeenExplanation.value = localStorage.getItem('hasSeenProntuarioExplanation') === 'true';

    // Se o usuário nunca viu a explicação, mostrar automaticamente
    if (!hasSeenExplanation.value) {
        showExplanation.value = true;
        const explanationElement = document.getElementById('explanation');
        if (explanationElement) {
            explanationElement.classList.remove('hidden');
            setTimeout(() => {
                explanationElement.classList.replace('opacity-0', 'opacity-100');
            }, 100);
        }
    }

    // Verificar se o Echo está disponível
    if (window.Echo) {
        console.log('Echo disponível, configurando canais...');
        
        try {
            // Primeiro, limpar quaisquer listeners existentes para evitar duplicação
            if (echoListeners.value) {
                console.log('Removendo listeners antigos...');
                echoListeners.value.stopListening('.prontuario.generated');
                echoListeners.value.stopListening('.prontuario.failed');
            }
            
            // Configurar o canal privado do usuário
            const channel = window.Echo.private(`user.${user.id}`);
            console.log(`Canal configurado: user.${user.id}`);
            
            // Armazenar a referência do canal para limpar depois
            echoListeners.value = channel;
            
            // Escutar o evento de prontuário gerado
            // Removemos o 'listenForOnce' para utilizar o método padrão 'listen'
            // O store vai gerenciar os estados e evitar duplicações
            
            // Registrar o listener para o evento de prontuário gerado
            channel.listen('.prontuario.generated', (e) => {
                console.log('Evento .prontuario.generated recebido em CreateWithAi:', e);
                
                // Atualizar o estado no store
                prontuarioStore.setProntuarioGenerated(e.prontuarioId);
                
                // Não exibimos o toast aqui para evitar duplicação com o Alert.vue
                // O componente Alert.vue já exibirá a notificação
            });
            
            // Escutar o evento de falha na geração do prontuário
            channel.listen('.prontuario.failed', (e) => {
                console.log('Evento .prontuario.failed recebido em CreateWithAi:', e);
                
                // Atualizar o estado no store
                prontuarioStore.resetState();
                
                // Não exibimos o toast aqui para evitar duplicação com o Alert.vue
                // O componente Alert.vue já exibirá a notificação
            });
        } catch (error) {
            console.error('Erro ao configurar listeners Echo:', error);
        }
    } else {
        console.warn('Echo não está disponível. Verifique se o Reverb está configurado corretamente.');
    }
});

onBeforeUnmount(() => {
    // Limpar os listeners quando o componente for desmontado
    if (echoListeners.value) {
        console.log("Removendo listeners de eventos...");
        echoListeners.value.stopListening(".prontuario.generated");
        echoListeners.value.stopListening(".prontuario.failed");
        echoListeners.value = null; // Limpar a referência
    }
});
</script>

<template>
    <AuthenticatedLayout title="Prontuário com AI">
        <template #header>
            <div class="max-w-3xl mx-auto space-y-4">
                <RedirectBackButton :route="route('documents.index')" />

                <p class="w-full text-center text-2xl text-gray-600 dark:text-gray-400">
                    Prontuário com <br class="block sm:hidden"> <span class="text-indigo-600 dark:text-indigo-400">Aura
                        Intelligence</span>
                </p>
            </div>
        </template>

        <div v-if="props.patients.length > 0" class="max-w-3xl mx-auto">
            <div v-if="hasAppointments" class="space-y-3">
                <div class="space-y-2">
                    <div class="w-full flex items-center justify-between">
                        <h3 class="text-lg text-gray-900 dark:text-gray-100">
                            Como funciona?
                        </h3>

                        <!-- Botão para mostrar a explicação -->
                        <div @click="toggleExplanation"
                            class="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-dark-eval-2 transition duration-300 cursor-pointer">
                            <svg :class="['size-5 transform transition-transform duration-300', showExplanation ? 'rotate-180' : '']"
                                xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"
                                class="text-gray-600 dark:text-gray-400">
                                <path fill-rule="evenodd"
                                    d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                    clip-rule="evenodd" />
                            </svg>
                        </div>
                    </div>

                    <div class="bg-white dark:bg-dark-eval-1 rounded-xl shadow-md p-4 space-y-4 opacity-0 transition duration-300 hidden"
                        id="explanation">
                        <p class="text-gray-600 dark:text-gray-400 leading-relaxed">
                            A <span class="text-indigo-600 dark:text-indigo-400 font-semibold">Aura Intelligence</span>
                            foi
                            desenvolvida para deixar sua vida mais fácil.
                        </p>

                        <p class="text-gray-600 dark:text-gray-400 leading-relaxed">
                            Você escolhe uma anotação salva aqui na Aura,
                            a <span class="text-indigo-600 dark:text-indigo-400 font-semibold">AI</span> lê
                            cuidadosamente todo
                            o conteúdo,
                            compreende o contexto do atendimento e, automaticamente, cria um prontuário profissional
                            seguindo todas as diretrizes do Conselho Federal de Psicologia.
                        </p>

                        <p class="text-gray-600 dark:text-gray-400 leading-relaxed">
                            É como ter um assistente que organiza suas anotações em um documento formal, mantendo a
                            essência do
                            seu trabalho e economizando seu tempo.
                        </p>
                    </div>
                </div>

                <!-- Card informativo de geração em andamento -->
                <div v-if="isGeneratingProntuario" class="bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800 rounded-2xl p-4">
                    <div class="flex items-center space-x-3">
                        <div class="relative flex-shrink-0">
                            <svg class="animate-spin size-10 text-indigo-600 dark:text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <div class="absolute inset-0 flex items-center justify-center">
                                <DocumentTextIcon class="size-5 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                            </div>
                        </div>
                        <div>
                            <h3 class="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                                Prontuário de <span class="font-semibold">{{ prontuarioStore.selectedNote?.patient?.name ? prontuarioStore.selectedNote.patient.name : '' }}</span> sendo gerado pela AI...
                            </h3>
                            <p class="text-xs text-indigo-600 dark:text-indigo-400 mt-1">
                                Não sufoque a artista! Deixe a <span class="font-semibold">Aura Intelligence</span> cuidar do prontuário enquanto você aproveita o tempo livre!
                            </p>
                        </div>
                    </div>
                </div>

                <div class="w-full bg-white dark:bg-dark-eval-1 rounded-2xl
                shadow-2xl dark:shadow-xl shadow-indigo-500/70 dark:shadow-indigo-500/40 p-2" id="select-saved-note">
                    <!-- Select Saved Notes -->
                    <div v-show="!tabNoteSelected" class="space-y-4">
                        <!-- Pesquisar um registro de sessão salvo -->
                        <InputIconWrapper>
                            <template #icon>
                                <SearchIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
                            </template>
                            <!-- Input with no borerder when clicked -->
                            <Input withIcon v-model="searchTerm" type="text"
                                placeholder="Busque por título, nome do paciente ou data da sessão" 
                                :shadow="'none'"
                                :rounded="'lg'"
                                class="w-full shadow-none border-none focus:ring-0 focus:ring-transparent" />
                        </InputIconWrapper>

                        <div v-if="searchTerm" class="mt-2 px-2">
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                Resultados com <span class="text-indigo-600 font-semibold">"{{ searchTerm }}"</span>
                            </p>
                        </div>

                        <div v-if="filteredNotes.length > 0" class="space-y-2 px-2 pb-4">
                            <div v-for="note in filteredNotes" :key="note.id" @click="selectNote(note)" class="w-full bg-white dark:bg-dark-eval-1 rounded-xl p-2 border border-transparent 
                            hover:border-gray-200 dark:hover:border-gray-600 transition duration-300 cursor-pointer">
                                <div class="flex items-center justify-start gap-2">
                                    <div
                                        class="p-3 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                                        <DocumentTextIcon class="size-5" />
                                    </div>
                                    <div class="space-y-1">
                                        <p class="text-sm sm:text-base font-semibold text-gray-600 dark:text-gray-300">
                                            {{ note.title }}
                                        </p>
                                        <p class="text-xs text-gray-600 dark:text-gray-400">
                                            Sessão do dia: {{ formatDate((note.appointment.date + ' ' +
                                                note.appointment.start_time), true) }}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div v-if="searchTerm && filteredNotes.length === 0"
                            class="w-full flex items-center justify-center mt-4">
                            <p class="text-base text-gray-600 dark:text-gray-400">
                                Nenhuma anotação encontrada.
                            </p>
                        </div>
                    </div>

                    <div v-show="tabNoteSelected" class="space-y-4 p-2">
                        <button @click="goBackToSavedNotes"
                            class="w-fit rounded-full bg-gray-200 dark:bg-dark-eval-1 p-2 dark:hover:bg-dark-eval-2 hover:bg-gray-300 transition duration-300">
                            <ArrowLeftIcon class="w-5 h-5 text-gray-500 dark:text-gray-400" />
                        </button>

                        <!-- Preview do prontuário -->
                        <div class="w-full space-y-4">
                            <!-- Card de Preview -->
                            <div class="w-full rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                                <!-- Preview do conteúdo -->
                                <div class="w-full bg-gray-100 dark:bg-dark-eval-1 p-2 sm:p-6">
                                    <div v-show="!isGeneratingProntuario && !prontuarioGenerated"
                                        class="w-full aspect-[5/3] bg-white dark:bg-gray-700 rounded-lg p-4 overflow-y-auto custom-scrollbar">
                                        <div class="w-full h-auto border-gray-200 dark:border-gray-700 px-0 sm:px-4"
                                            v-html="sanitizedContent">
                                        </div>
                                    </div>
                                    <GeneratingProntuarioAnimation :isGeneratingProntuario="isGeneratingProntuario" :prontuarioGenerated="prontuarioGenerated" :prontuarioId="prontuarioId" />
                                </div>

                                <!-- Footer com informações -->
                                <div
                                    v-show="!prontuarioGenerated"
                                    class="w-full border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-700 p-4">
                                    <div
                                        class="flex items-center sm:flex-row flex-col sm:justify-between space-y-3 sm:space-y-0">
                                        <div class="w-full sm:w-fit flex items-center justify-start gap-3">
                                            <div class="p-2 rounded-md bg-indigo-100 dark:bg-aura_blue-main">
                                                <DocumentTextIcon class="w-5 h-5 text-indigo-600 dark:text-white" />
                                            </div>
                                            <div class="space-y-1">
                                                <h3
                                                    class="text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-1">
                                                    {{ selectedNote?.title }}
                                                </h3>
                                                <p class="text-xs text-gray-500 dark:text-gray-400">
                                                    Sessão do dia: {{ formatDate((selectedNote?.appointment.date + ' ' +
                                                        selectedNote?.appointment.start_time), true) }}
                                                </p>
                                            </div>
                                        </div>

                                        <div class="w-full sm:w-fit flex items-center justify-end">
                                            <!-- Botão de gerar prontuário -->
                                            <button @click="generateProntuarioWithAi" :disabled="isGeneratingProntuario"
                                                class="px-4 py-2 bg-aura_blue-main hover:bg-indigo-500 text-white text-sm font-medium rounded-lg 
                                                transition duration-300 flex items-center gap-2 shadow-sm hover:shadow-indigo-500/20"
                                                :class="{ 'opacity-75 cursor-not-allowed': isGeneratingProntuario }">
                                                <span v-if="isGeneratingProntuario" class="flex items-center gap-2">
                                                    Gerando...
                                                    <svg class="animate-spin size-4 text-white"
                                                        xmlns="http://www.w3.org/2000/svg" fill="none"
                                                        viewBox="0 0 24 24">
                                                        <circle class="opacity-25" cx="12" cy="12" r="10"
                                                            stroke="currentColor" stroke-width="4"></circle>
                                                        <path class="opacity-75" fill="currentColor"
                                                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                                                        </path>
                                                    </svg>
                                                </span>
                                                <span v-else class="flex items-center gap-2">
                                                    Gerar Prontuário
                                                    <svg xmlns="http://www.w3.org/2000/svg" class="w-4 h-4"
                                                        viewBox="0 0 20 20" fill="currentColor">
                                                        <path fill-rule="evenodd"
                                                            d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                                                            clip-rule="evenodd" />
                                                    </svg>
                                                </span>
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div v-else class="w-full">
                <CardNoAppointments />
            </div>
        </div>

        <div v-else class="max-w-3xl mx-auto space-y-6">
            <CardNoPatientsCreated />
        </div>
    </AuthenticatedLayout>
</template>

<style scoped>
.upload-transition {
    transition: all 0.3s ease;
}

.custom-scrollbar {
    scrollbar-width: thin;
    scrollbar-color: #cbd5e1 transparent;
    scroll-behavior: smooth;
}

.custom-scrollbar::-webkit-scrollbar {
    width: 8px;
    height: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
    border: 2px solid transparent;
    background-clip: padding-box;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
    border: 2px solid transparent;
    background-clip: padding-box;
}

.dark .custom-scrollbar {
    scrollbar-color: #475569 transparent;
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #475569;
}

/* Remover ou ajustar os indicadores de auto-scroll */
.custom-scrollbar::before,
.custom-scrollbar::after {
    display: none;
    /* Remover completamente os indicadores */
}

/* Adicione estes estilos se ainda não estiver usando @tailwindcss/typography */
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

.typing-dots {
    display: inline-block;
    width: 18px;
    animation: typingDots 1.5s infinite;
    overflow: hidden;
}

@keyframes typingDots {
    0% {
        width: 0;
    }

    25% {
        width: 6px;
    }

    50% {
        width: 12px;
    }

    75% {
        width: 18px;
    }

    100% {
        width: 0;
    }
}
</style>
