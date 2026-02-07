<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import { PlusIcon, ChatIcon, ThumbUpIcon, LightBulbIcon, HeartIcon, EyeIcon, UserGroupIcon, FilterIcon, BadgeCheckIcon } from "@heroicons/vue/solid";
import { ref, computed } from "vue";
import { useForm, Link, usePage } from '@inertiajs/vue3';
import { toast } from 'vue3-toastify';
import InputError from '@/Components/FormComponentes/InputError.vue';
import axios from 'axios';

const user = usePage().props.auth.user;
const $page = usePage();

// Função para obter os parâmetros de consulta com segurança
const getQueryParams = () => {
    return ($page.props.ziggy && $page.props.ziggy.query) ? $page.props.ziggy.query : {};
};

// Dados de exemplo para ideias (adicionei uma descrição longa em uma das ideias)
const props = defineProps({
    feedbacksAndSuggestions: {
        type: Object,
        default: () => ({
            data: [],
            links: [],
            current_page: 1,
            last_page: 1,
            per_page: 10,
            total: 0
        })
    },
    userVotedIdeas: {
        type: Array,
        default: () => []
    },
    filters: {
        type: Object,
        default: () => ({
            sort_by: 'votes',
            category: 'all',
           
            sort_direction: 'desc'
        })
    },
    categories: {
        type: Array,
        default: () => []
    }
});

// Estado para controle do modal
const showNewIdeaModal = ref(false);
const showFeedbackModal = ref(false);
const showIdeaDetailsModal = ref(false);
const showHowToUseModal = ref(false);
const selectedIdea = ref(null);
const selectedWinnerIdea = ref(null);

// Verifica se existem filtros ativos para decidir se mostra ou não os filtros inicialmente
const hasActiveFilters = () => {
    const currentParams = getQueryParams();
    return (currentParams.category && currentParams.category !== 'all');
};

const showFilters = ref(hasActiveFilters()); // Se tiver filtros ativos, mostra os filtros

// Estado para controle dos votos - inicializado com os dados do servidor
const votedIdeas = ref(new Set(props.userVotedIdeas));
const isVoting = ref(false);

// Toggle para os modais
const toggleNewIdeaModal = (isOpen = true) => {
    showNewIdeaModal.value = isOpen;
    formSendFeedbackOrIdea.reset();
    formSendFeedbackOrIdea.errors = [];
};

const toggleFeedbackModal = (isOpen = true) => {
    showFeedbackModal.value = isOpen;
    formSendFeedbackOrIdea.reset();
    formSendFeedbackOrIdea.errors = [];
};

// Toggle para os filtros
const toggleFilters = () => {
    showFilters.value = !showFilters.value;
};

// Abrir modal de detalhes da ideia
const openIdeaDetails = (idea) => {
    selectedIdea.value = idea;
    showIdeaDetailsModal.value = true;
};

// Fechar modal de detalhes
const closeIdeaDetails = () => {
    showIdeaDetailsModal.value = false;
    selectedIdea.value = null;
};

// Abrir modal de como utilizar (para ideias vencedoras)
const openHowToUseModal = (idea) => {
    selectedWinnerIdea.value = idea;
    showHowToUseModal.value = true;
};

// Fechar modal de como utilizar
const closeHowToUseModal = () => {
    showHowToUseModal.value = false;
    selectedWinnerIdea.value = null;
};

// Função para verificar se a descrição é longa
const isLongDescription = (description) => {
    return description.length > 100;
};

// Função para truncar texto
const truncateText = (text, length = 100) => {
    if (text.length <= length) return text;
    return text.substring(0, length) + '...';
};

const formSendFeedbackOrIdea = useForm({
    title: '',
    type: '',
    category: '',
    description: '',
    type_message: '',
    author: user.name
});


// Função para enviar feedback
const SendFeedbackOrIdea = (type) => {

    if (type === 'feedback') {

        formSendFeedbackOrIdea.type_message = 'feedback';
    }

    if (type === 'idea') {
        formSendFeedbackOrIdea.type_message = 'idea';
    }

    formSendFeedbackOrIdea.post(route('brainstorm.FeedbackAndSuggestion'), {
        onSuccess: () => {
            toast.success(`Obrigado! ${formSendFeedbackOrIdea.type_message === 'feedback' ? 'seu feedback' : 'sua ideia'} foi enviada com sucesso!`);

            if(formSendFeedbackOrIdea.type_message === 'idea') {

                setTimeout(() => {
                    toast.success('Muito bom! nossa equipe já recebeu sua ideia e em breve estará disponível para que outros usuarios possam votar!', {
                        autoClose: 5000,
                        position: 'top-right',
                        closeOnClick: true,
                        pauseOnHover: true,
                        draggable: true,
                        progress: undefined,
                    });

                }, 5000);
            } 

            toggleNewIdeaModal(false);
            toggleFeedbackModal(false);
        },
        onError: (errors) => {
            console.log('Erro ao enviar feedback ou ideia');
            console.log(errors);
        }
    });
};

const formatDate = (date) => {
    const now = new Date();
    const postDate = new Date(date);
    const diffTime = Math.abs(now - postDate);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    const diffMonths = Math.floor(diffDays / 30);
    const diffYears = Math.floor(diffDays / 365);
    
    if (diffDays === 0) {
        return 'Hoje';
    } else if (diffDays === 1) {
        return 'Ontem';
    } else if (diffDays < 7) {
        return `Há ${diffDays} dias`;
    } else if (diffDays < 30) {
        const weeks = Math.floor(diffDays / 7);
        return weeks === 1 ? 'Há 1 semana' : `Há ${weeks} semanas`;
    } else if (diffMonths < 12) {
        return diffMonths === 1 ? 'Há 1 mês' : `Há ${diffMonths} meses`;
    } else {
        return diffYears === 1 ? 'Há 1 ano' : `Há ${diffYears} anos`;
    }
};

// Função para votar em uma ideia
const voteIdea = (ideaId) => {
    if (isVoting.value) return; // Previne múltiplos cliques
    
    // Verifica se a ideia é vencedora - ideias vencedoras não podem mais ser votadas
    const idea = props.feedbacksAndSuggestions.data.find(i => i.id === ideaId);
    if (idea && idea.winner) {
        toast.info('Esta ideia já foi selecionada como vencedora e não pode mais receber votos.');
        return;
    }
    
    isVoting.value = true;
    
    // Prepara os parâmetros incluindo os filtros atuais
    const params = {
        ...props.filters,
        category: props.filters.category,
        sort_by: props.filters.sort_by,
        sort_direction: props.filters.sort_direction
    };
    
    axios.post(route('brainstorm.voteIdea', ideaId), params)
        .then(response => {
            if (response.data.success) {
                // Atualiza o contador de votos na ideia específica
                const idea = props.feedbacksAndSuggestions.data.find(i => i.id === ideaId);
                if (idea) {
                    idea.votes = response.data.votes;
                }
                
                // Atualiza toda a lista de votos do usuário
                if (response.data.userVotedIdeas) {
                    votedIdeas.value = new Set(response.data.userVotedIdeas);
                }
                
                // Mostra mensagem de sucesso
                toast.success(response.data.message);
            } else {
                toast.error('Erro ao processar seu voto.');
            }
        })
        .catch(error => {
            if (error.response && error.response.status === 401) {
                toast.error('Você precisa estar logado para votar.');
            } else {
                toast.error('Ocorreu um erro ao processar seu voto.');
            }
            console.error('Erro ao votar:', error);
        })
        .finally(() => {
            isVoting.value = false;
        });
};

// Função para adicionar parâmetros de consulta à URL
const appendQueryParams = (url) => {
    if (!url) return '#';
    
    const currentParams = getQueryParams();
    
    // Filtra os parâmetros, mantendo apenas categoria e ordenação
    const filteredParams = {};
    if (currentParams.category && currentParams.category !== 'all') {
        filteredParams.category = currentParams.category;
    }
    if (currentParams.sort_by) {
        filteredParams.sort_by = currentParams.sort_by;
    }
    if (currentParams.sort_direction) {
        filteredParams.sort_direction = currentParams.sort_direction;
    }
    
    // Se não tiver parâmetros para adicionar, retorna a URL original
    if (Object.keys(filteredParams).length === 0) {
        return url;
    }
    
    // Verifica se a URL já tem parâmetros
    const hasParams = url.includes('?');
    const separator = hasParams ? '&' : '?';
    
    // Constrói a string de parâmetros
    const paramString = Object.entries(filteredParams)
        .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
        .join('&');
    
    return `${url}${separator}${paramString}`;
};
</script>

<template>

    <AuthenticatedLayout title="Brainstorm - Aura">

        <!-- Hero Section -->
        <!-- <div
            class="max-w-4xl mx-auto bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-dark-eval-2 dark:to-dark-eval-3 rounded-xl shadow-lg p-4 sm:p-8 my-4 sm:my-6 transition-all duration-300 hover:shadow-xl">
            <div class="text-center">
                <div class="flex items-center justify-center">
                    <h2
                        class="text-xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-500 dark:from-indigo-400 dark:to-purple-300 mb-2 sm:mb-3">
                        Um minuto do seu tempo</h2>
                </div>
                <p class="text-sm sm:text-lg font-medium text-gray-700 dark:text-gray-200 mb-2">Um grande avanço para
                    a
                    psicologia!</p>
            </div>

            <div class="mt-3 sm:mt-5 p-3 sm:p-5 bg-white/70 dark:bg-dark-eval-1/70 rounded-lg backdrop-blur-sm shadow-sm">
                <p class="text-xs sm:text-base text-gray-600 dark:text-gray-300 mb-2">
                    Deixe sua marca na <span class="font-bold text-indigo-600 dark:text-indigo-400">Aura</span> e
                    vamos criar juntos a melhor comunidade do Mundo!
                </p>
                <p class="text-xs sm:text-base text-gray-600 dark:text-gray-300 mb-2">
                    Sugira novas funcionalidades, deixe seu feedback, ou vote nas ideias já existentes!
                </p>
                <p class="text-xs sm:text-base text-gray-600 dark:text-gray-300">
                    Sua contribuição é fundamental para o crescimento e aprimoramento contínuo da plataforma.
                </p>
            </div>
        </div> -->


        <!-- Ideas Section -->
        <div class="max-w-4xl mx-auto  flex justify-end gap-3 mt-5">
            <Button v-if="props.feedbacksAndSuggestions.data.length > 0" @click="toggleNewIdeaModal"
                class="bg-aura_blue-main hover:bg-indigo-500 text-white px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex items-center">
                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1 sm:mr-1.5" fill="none" viewBox="0 0 24 24"
                    stroke="currentColor">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
                <span>Nova ideia</span>
            </Button>
            <Button @click="toggleFeedbackModal"
                class="bg-purple-600 hover:bg-purple-500 text-white px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex items-center">
                <ChatIcon class="h-5 w-5 mr-1 sm:mr-1.5" />
                <span>Enviar Feedback</span>
            </Button>
            <Button variant="success" href="https://chat.whatsapp.com/HbNfna6YaVd9lbjBWkUrSf" target="_blank" external
                rel="noopener noreferrer"
                class="bg-green-600 hover:bg-green-500 text-white px-2 sm:px-3 py-1.5 text-xs sm:text-sm rounded-lg shadow-md hover:shadow-lg transition-all duration-300 flex items-center">
                <UserGroupIcon class="h-5 w-5 mr-1 sm:mr-1.5" />
                <span>WhatsApp</span>
            </Button>
        </div>

        <div class="max-w-4xl mx-auto bg-white dark:bg-dark-eval-1 rounded-xl shadow-lg p-4 sm:p-6 my-4 sm:my-6">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center mb-4 py-2 sm:py-3 relative">
                <div>
                    <h2
                        class="text-lg sm:text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-2 flex items-center">
                        <LightBulbIcon class="w-5 h-5 mr-2 text-yellow-500" />
                        O que você gostaria de ver na Aura?
                    </h2>
                    <p class="text-xs sm:text-base text-gray-600 dark:text-gray-300">
                        Como a Aura pode te ajudar no dia a dia? Sente falta de alguma funcionalidade? Adicione sua ideia ou vote nas já existentes!
                    </p>
                </div>
            </div>

            <!-- Botão de Toggle para Filtros -->
            <div class="flex items-center justify-between mb-3">
                <button 
                    @click="toggleFilters" 
                    class="flex items-center text-xs sm:text-sm text-indigo-600 dark:text-indigo-400 font-medium hover:text-indigo-700 dark:hover:text-indigo-300 transition-colors p-2 rounded-md hover:bg-indigo-50 dark:hover:bg-indigo-900/20"
                    :aria-expanded="showFilters"
                    aria-controls="filter-section"
                >
                    <FilterIcon class="w-4 h-4 mr-1.5" :class="{'text-red-500 dark:text-red-400': hasActiveFilters()}" />
                    <span>{{ showFilters ? 'Ocultar filtros' : 'Mostrar filtros' }}</span>
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 ml-1 transition-transform duration-300" :class="{'rotate-180': showFilters}" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                    </svg>
                    <span v-if="hasActiveFilters()" class="ml-1.5 flex h-2 w-2 relative">
                        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                        <span class="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                    </span>
                </button>
                <span class="px-2 py-0.5 text-xs bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full">
                    {{ props.feedbacksAndSuggestions.total }} resultado{{ props.feedbacksAndSuggestions.total !== 1 ? 's' : '' }}
                </span>
            </div>

            <!-- Filtros -->
            <transition name="fade">
                <div 
                    id="filter-section" 
                    v-show="showFilters" 
                    class="mb-4 sm:mb-6 p-3 sm:p-4 bg-gray-50 dark:bg-dark-eval-2 rounded-lg"
                >
                    <div class="flex flex-col sm:flex-row gap-2 sm:gap-3 sm:items-center justify-between">
                        <div class="flex flex-wrap items-center gap-1 sm:gap-2">
                            <label class="text-xs sm:text-sm font-medium text-gray-700 dark:text-gray-300 mr-1">Categoria:</label>
                            <div class="flex flex-wrap gap-1 mt-1 sm:mt-0">
                                <Link preserve-scroll :href="route('brainstorm.index', {...getQueryParams(), category: 'all'})">
                                    <span class="px-2 sm:px-3 py-1 text-xs rounded-full cursor-pointer transition-colors" 
                                        :class="{'bg-aura_blue-main text-white': filters.category === 'all', 
                                                'bg-gray-200 dark:bg-dark-eval-3 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-dark-eval-2': filters.category !== 'all'}">
                                        Todas
                                    </span>
                                </Link>
                                <template v-for="category in categories" :key="category">
                                    <Link preserve-scroll :href="route('brainstorm.index', {...getQueryParams(), category})">
                                        <span class="px-2 sm:px-3 py-1 text-xs rounded-full cursor-pointer transition-colors"
                                            :class="{'bg-aura_blue-main text-white': filters.category === category, 
                                                    'bg-gray-200 dark:bg-dark-eval-3 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-dark-eval-2': filters.category !== category}">
                                            {{ category }}
                                        </span>
                                    </Link>
                                </template>
                            </div>
                        </div>
                    </div>
                </div>
            </transition>

            <!-- Ideas List -->
            <div class="mt-4 space-y-3 sm:space-y-4">
                <div v-for="idea in props.feedbacksAndSuggestions.data" :key="idea.id"
                    class="p-3 sm:p-5 border rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                    :class="{
                        'border-yellow-400 dark:border-yellow-500 bg-gradient-to-r from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20 hover:from-yellow-100 hover:to-amber-100 dark:hover:from-yellow-800/30 dark:hover:to-amber-800/30': idea.winner,
                        'border-gray-200 dark:border-dark-eval-3 hover:bg-indigo-50 dark:hover:bg-dark-eval-2': !idea.winner
                    }">
                    
                    <!-- Badge de Ideia Vencedora -->
                    <div v-if="idea.winner" class="flex items-center justify-center mb-3">
                        <button @click="openHowToUseModal(idea)" 
                            class="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-3 py-1.5 rounded-full flex items-center text-xs sm:text-sm font-bold shadow-lg hover:from-yellow-500 hover:to-amber-600 transition-all duration-200 transform hover:scale-105">
                            <BadgeCheckIcon class="w-4 h-4 sm:w-5 sm:h-5 mr-1.5" />
                            🏆 Como utilizar?
                        </button>
                    </div>

                    <div class="flex items-start gap-2 sm:gap-4">
                        <div class="flex flex-col items-center space-y-1 sm:space-y-2 pt-1">
                            <button @click="voteIdea(idea.id)"
                                class="p-1.5 sm:p-2 rounded-full transition-colors transform hover:scale-110"
                                :class="{ 
                                    'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-200 dark:hover:bg-indigo-800/40': !votedIdeas.has(idea.id) && !idea.winner,
                                    'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-200 dark:hover:bg-red-800/40': votedIdeas.has(idea.id) && !idea.winner,
                                    'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 hover:bg-yellow-200 dark:hover:bg-yellow-800/40': idea.winner
                                }"
                                :disabled="isVoting || idea.winner"
                                :title="idea.winner ? 'Ideia vencedora - votação encerrada' : 'Votar nesta ideia'">
                                <HeartIcon class="w-4 h-4 sm:w-5 sm:h-5" />
                            </button>
                            <span class="text-xs sm:text-sm font-medium"
                                :class="{
                                    'text-yellow-700 dark:text-yellow-300': idea.winner,
                                    'text-gray-700 dark:text-gray-300': !idea.winner
                                }">{{ idea.votes }}</span>
                        </div>
                        <div class="flex-1 min-w-0">
                            <div class="flex flex-wrap justify-between items-start mb-1 sm:mb-2 gap-2">
                                <h3 class="text-sm sm:text-lg font-semibold break-words flex items-center"
                                    :class="{
                                        'text-yellow-700 dark:text-yellow-300': idea.winner,
                                        'text-indigo-600 dark:text-indigo-400': !idea.winner
                                    }">
                                    <BadgeCheckIcon v-if="idea.winner" class="w-4 h-4 sm:w-5 sm:h-5 mr-1.5 text-yellow-500" />
                                    {{ idea.title }}
                                </h3>
                                <div class="flex items-center gap-2">
                                    <span v-if="idea.winner" class="text-xs px-2 py-0.5 bg-yellow-200 dark:bg-yellow-800/50 text-yellow-800 dark:text-yellow-200 rounded-full whitespace-nowrap font-medium">
                                        ✨ Implementando
                                    </span>
                                    <span class="text-xs px-2 py-0.5 rounded-full whitespace-nowrap"
                                        :class="{
                                            'bg-yellow-200 dark:bg-yellow-800/50 text-yellow-800 dark:text-yellow-200': idea.winner,
                                            'bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400': !idea.winner
                                        }">
                                        {{ idea.category }}
                                    </span>
                                </div>
                            </div>
                            <p class="text-xs sm:text-sm mb-2 leading-relaxed break-words"
                                :class="{
                                    'text-yellow-700 dark:text-yellow-200': idea.winner,
                                    'text-gray-600 dark:text-gray-300': !idea.winner
                                }">
                                {{ isLongDescription(idea.description) ? truncateText(idea.description) : idea.description }}
                            </p>
                            <div v-if="isLongDescription(idea.description)" class="mb-2 sm:mb-3">
                                <button @click="openIdeaDetails(idea)"
                                    class="text-xs flex items-center hover:underline font-medium"
                                    :class="{
                                        'text-yellow-600 dark:text-yellow-400': idea.winner,
                                        'text-indigo-600 dark:text-indigo-400': !idea.winner
                                    }">
                                    <EyeIcon class="w-3 h-3 sm:w-4 sm:h-4 mr-1" /> Ver detalhes completos
                                </button>
                            </div>
                            <div class="flex justify-between items-center text-xs border-t pt-1.5 sm:pt-2 mt-1"
                                :class="{
                                    'text-yellow-600 dark:text-yellow-400 border-yellow-200 dark:border-yellow-700': idea.winner,
                                    'text-gray-500 dark:text-gray-400 border-gray-100 dark:border-dark-eval-3': !idea.winner
                                }">
                                <span class="flex items-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                    {{ idea.author }}
                                </span>
                                <span class="flex items-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2z" />
                                    </svg>
                                    {{ formatDate(idea.date) }}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
                
                <div v-if="props.feedbacksAndSuggestions.data.length === 0" class="flex flex-col items-center justify-center py-8 sm:py-10 text-center">
                    <FilterIcon v-if="filters.category !== 'all'" class="w-10 h-10 sm:w-12 sm:h-12 text-gray-300 dark:text-gray-600 mb-3" />
                    <LightBulbIcon v-else class="w-10 h-10 sm:w-12 sm:h-12 text-gray-300 dark:text-gray-600 mb-3" />
                    
                    <p v-if="filters.category !== 'all'" class="text-sm text-gray-500 dark:text-gray-400">
                        Nenhuma ideia encontrada na categoria "{{ filters.category }}".
                    </p>
                    <p v-else class="text-sm text-gray-500 dark:text-gray-400">
                        Nenhuma ideia encontrada. Seja o primeiro!
                    </p>
                    
                    <div class="mt-4 flex flex-wrap justify-center gap-2">
                        <Link v-if="filters.category !== 'all'"
                            :href="route('brainstorm.index')" 
                            class="px-3 sm:px-4 py-1.5 sm:py-2 bg-gray-200 dark:bg-dark-eval-3 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-dark-eval-2 flex items-center text-xs sm:text-sm">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-3 h-3 sm:h-4 sm:w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                            Limpar filtros
                        </Link>
                        
                        <Button @click="toggleNewIdeaModal" class="bg-aura_blue-main hover:bg-indigo-500 text-white px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-3 h-3 sm:h-4 sm:w-4 mr-1.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                            </svg>
                            Adicionar uma ideia
                        </Button>
                    </div>
                </div>
            </div>

            <!-- Pagination -->
            <div class="flex justify-center mt-5 sm:mt-6" v-if="props.feedbacksAndSuggestions.last_page > 1">
                <nav class="flex flex-wrap items-center justify-center gap-1">
                    <Link 
                        :href="appendQueryParams(props.feedbacksAndSuggestions.prev_page_url)" 
                        :class="{ 'opacity-50 pointer-events-none': !props.feedbacksAndSuggestions.prev_page_url }"
                        class="px-2 sm:px-2.5 py-1 text-xs rounded-md bg-gray-100 dark:bg-dark-eval-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-eval-3"
                    >
                        Anterior
                    </Link>
                    
                    <template v-for="i in props.feedbacksAndSuggestions.last_page" :key="i">
                        <Link 
                            :href="appendQueryParams(`${route('brainstorm.index')}?page=${i}`)"
                            class="px-2 sm:px-2.5 py-1 text-xs rounded-md"
                            :class="{
                                'bg-aura_blue-main text-white': i === props.feedbacksAndSuggestions.current_page,
                                'bg-gray-100 dark:bg-dark-eval-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-eval-3': i !== props.feedbacksAndSuggestions.current_page
                            }"
                        >
                            {{ i }}
                        </Link>
                    </template>
                    
                    <Link 
                        :href="appendQueryParams(props.feedbacksAndSuggestions.next_page_url)" 
                        :class="{ 'opacity-50 pointer-events-none': !props.feedbacksAndSuggestions.next_page_url }"
                        class="px-2 sm:px-2.5 py-1 text-xs rounded-md bg-gray-100 dark:bg-dark-eval-2 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-dark-eval-3"
                    >
                        Próxima
                    </Link>
                </nav>
            </div>
        </div>

        <!-- New Idea Modal -->
        <div v-if="showNewIdeaModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
            <div class="bg-white dark:bg-dark-eval-1 rounded-xl p-4 sm:p-5 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto">
                <h2 class="text-base sm:text-xl font-bold text-indigo-600 dark:text-indigo-400 mb-3">Nova Ideia</h2>
                <div class="space-y-3">
                    <div>
                        <label class="block text-xs sm:text-sm text-gray-700 dark:text-gray-300 mb-1">Título</label>
                        <input v-model="formSendFeedbackOrIdea.title" type="text"
                            class="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 dark:border-dark-eval-3 rounded-md dark:bg-dark-eval-2"
                            placeholder="Digite um título para sua ideia">
                        <InputError :message="formSendFeedbackOrIdea.errors.title" />
                    </div>
                    <div>
                        <label class="block text-xs sm:text-sm text-gray-700 dark:text-gray-300 mb-1">Categoria</label>
                        <select v-model="formSendFeedbackOrIdea.category"
                            class="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 dark:border-dark-eval-3 rounded-md dark:bg-dark-eval-2">
                            <option default>Selecione uma categoria</option>
                            <option>Pacientes</option>
                            <option>Sessões</option>
                            <option>Financeiro</option>
                            <option>Avisos</option>
                            <option>Documentos</option>
                            <option>Outro</option>
                        </select>
                        <InputError :message="formSendFeedbackOrIdea.errors.category" />
                    </div>
                    <div>
                        <label class="block text-xs sm:text-sm text-gray-700 dark:text-gray-300 mb-1">Descrição</label>
                        <textarea v-model="formSendFeedbackOrIdea.description"
                            class="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 dark:border-dark-eval-3 rounded-md dark:bg-dark-eval-2"
                            rows="5" placeholder="Descreva sua ideia em detalhes"></textarea>
                        <InputError :message="formSendFeedbackOrIdea.errors.description" />
                    </div>
                    <div class="flex justify-end gap-2 pt-2">
                        <Button variant="secondary" @click="toggleNewIdeaModal(false)"
                            class="bg-gray-200 dark:bg-dark-eval-3 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-dark-eval-2 text-xs px-3 py-1.5">Cancelar</Button>
                        <Button @click="SendFeedbackOrIdea('idea')" :disabled="formSendFeedbackOrIdea.processing"
                            class="bg-aura_blue-main hover:bg-indigo-500 text-white text-xs px-3 py-1.5">
                            <span v-if="!formSendFeedbackOrIdea.processing">Enviar</span>
                            <span v-else class="flex items-center">
                                <svg class="animate-spin -ml-1 mr-2 h-3 w-3 sm:h-4 sm:w-4 text-white"
                                    xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
                                        stroke-width="4"></circle>
                                    <path class="opacity-75" fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                                    </path>
                                </svg>
                                Enviando...
                            </span>
                        </Button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Feedback Modal -->
        <div v-if="showFeedbackModal" class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
            <div class="bg-white dark:bg-dark-eval-1 rounded-xl p-4 sm:p-5 max-w-md w-full shadow-2xl max-h-[90vh] overflow-y-auto">
                <h2 class="text-base sm:text-xl font-bold text-purple-600 dark:text-purple-400 mb-3">Deixe seu Feedback
                </h2>
                <div>
                    <p class="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mb-2">Seu feedback é anônimo, e não será
                        publicado, apenas
                        utilizado para melhorar a plataforma internamente.</p>
                </div>
                <div class="space-y-3">
                    <div>
                        <label class="block text-xs sm:text-sm text-gray-700 dark:text-gray-300 mb-1">Tipo de Feedback</label>
                        <select v-model="formSendFeedbackOrIdea.type"
                            class="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 dark:border-dark-eval-3 rounded-md dark:bg-dark-eval-2">
                            <option>Sugestão</option>
                            <option>Problema</option>
                            <option>Elogio</option>
                            <option>Outro</option>
                        </select>
                        <InputError :message="formSendFeedbackOrIdea.errors.type" />
                    </div>
                    <div>
                        <label class="block text-xs sm:text-sm text-gray-700 dark:text-gray-300 mb-1">Categoria</label>
                        <select v-model="formSendFeedbackOrIdea.category"
                            class="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 dark:border-dark-eval-3 rounded-md dark:bg-dark-eval-2">
                            <option>Pacientes</option>
                            <option>Sessões</option>
                            <option>Financeiro</option>
                            <option>Avisos</option>
                            <option>Documentos</option>
                            <option>Outro</option>
                        </select>
                        <InputError :message="formSendFeedbackOrIdea.errors.category" />
                    </div>
                    <div>
                        <label class="block text-xs sm:text-sm text-gray-700 dark:text-gray-300 mb-1">Mensagem</label>
                        <textarea v-model="formSendFeedbackOrIdea.description"
                            class="w-full px-3 py-2 text-xs sm:text-sm border border-gray-300 dark:border-dark-eval-3 rounded-md dark:bg-dark-eval-2"
                            rows="3" placeholder="Compartilhe seus pensamentos sobre a plataforma"></textarea>
                        <InputError :message="formSendFeedbackOrIdea.errors.description" />
                    </div>
                    <div class="flex justify-end gap-2 pt-2">
                        <Button variant="secondary" @click="toggleFeedbackModal(false)"
                            class="bg-gray-200 dark:bg-dark-eval-3 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-dark-eval-2 text-xs px-3 py-1.5">Cancelar</Button>
                        <Button @click="SendFeedbackOrIdea('feedback')" :disabled="formSendFeedbackOrIdea.processing"
                            class="bg-purple-600 hover:bg-purple-500 text-white text-xs px-3 py-1.5">
                            <span v-if="!formSendFeedbackOrIdea.processing">Enviar</span>
                            <span v-else class="flex items-center">
                                <svg class="animate-spin -ml-1 mr-2 h-3 w-3 sm:h-4 sm:w-4 text-white"
                                    xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
                                        stroke-width="4"></circle>
                                    <path class="opacity-75" fill="currentColor"
                                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                                    </path>
                                </svg>
                                Enviando...
                            </span>
                        </Button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Idea Details Modal -->
        <div v-if="showIdeaDetailsModal && selectedIdea"
            class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
            <div class="bg-white dark:bg-dark-eval-1 rounded-xl p-4 sm:p-5 max-w-lg w-full shadow-2xl max-h-[90vh] overflow-y-auto"
                :class="{
                    'border-2 border-yellow-400 dark:border-yellow-500': selectedIdea.winner
                }">
                
                <!-- Badge de Ideia Vencedora no Modal -->
                <div v-if="selectedIdea.winner" class="flex items-center justify-center mb-4">
                    <button @click="openHowToUseModal(selectedIdea)" 
                        class="bg-gradient-to-r from-yellow-400 to-amber-500 text-white px-4 py-2 rounded-full flex items-center text-sm font-bold shadow-lg hover:from-yellow-500 hover:to-amber-600 transition-all duration-200 transform hover:scale-105">
                        <BadgeCheckIcon class="w-5 h-5 mr-2" />
                        🏆 Como utilizar?
                    </button>
                </div>

                <div class="flex justify-between items-center mb-3">
                    <h2 class="text-base sm:text-xl font-bold break-words pr-2 flex items-center"
                        :class="{
                            'text-yellow-700 dark:text-yellow-300': selectedIdea.winner,
                            'text-indigo-600 dark:text-indigo-400': !selectedIdea.winner
                        }">
                        <BadgeCheckIcon v-if="selectedIdea.winner" class="w-5 h-5 sm:w-6 sm:h-6 mr-2 text-yellow-500" />
                        {{ selectedIdea.title }}
                    </h2>
                    <button @click="closeIdeaDetails"
                        class="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 flex-shrink-0">
                        <span class="text-xl">&times;</span>
                    </button>
                </div>

                <div class="mb-4">
                    <div class="text-xs sm:text-base whitespace-pre-line break-words"
                        :class="{
                            'text-yellow-700 dark:text-yellow-200': selectedIdea.winner,
                            'text-gray-600 dark:text-gray-300': !selectedIdea.winner
                        }">
                        {{ selectedIdea.description }}
                    </div>
                </div>
                
                <!-- Status de implementação para ideias vencedoras -->
                <div v-if="selectedIdea.winner" class="mb-4 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-700">
                    <div class="flex items-center text-yellow-800 dark:text-yellow-200">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span class="text-sm font-medium">Esta ideia foi selecionada para implementação!</span>
                    </div>
                    <p class="text-xs text-yellow-700 dark:text-yellow-300 mt-1 ml-7">
                        Nossa equipe está trabalhando para incluir esta funcionalidade na plataforma.
                    </p>
                </div>

                <div class="flex flex-wrap justify-between items-center text-xs mb-4 gap-2"
                    :class="{
                        'text-yellow-600 dark:text-yellow-400': selectedIdea.winner,
                        'text-gray-500 dark:text-gray-400': !selectedIdea.winner
                    }">
                    <div class="flex items-center">
                        <HeartIcon class="w-3 h-3 sm:w-4 sm:h-4 mr-1"
                            :class="{
                                'text-yellow-500': selectedIdea.winner,
                                'text-indigo-500': !selectedIdea.winner
                            }" />
                        <span>{{ selectedIdea.votes }} votos</span>
                    </div>
                    <span>Por: {{ selectedIdea.author }}</span>
                    <span>{{ formatDate(selectedIdea.date) }}</span>
                </div>
                <div class="flex justify-end">
                    <Button @click="closeIdeaDetails"
                        class="bg-gray-200 dark:bg-dark-eval-3 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-dark-eval-2 text-xs px-3 py-1.5">
                        Fechar
                    </Button>
                </div>
            </div>
        </div>

        <!-- How to Use Modal (Para ideias vencedoras) -->
        <div v-if="showHowToUseModal && selectedWinnerIdea"
            class="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
            <div class="bg-white dark:bg-dark-eval-1 rounded-xl p-4 sm:p-6 max-w-2xl w-full shadow-2xl max-h-[90vh] overflow-y-auto border-2 border-yellow-400 dark:border-yellow-500">
                
                <!-- Header do Modal -->
                <div class="flex justify-between items-center mb-4">
                    <div class="flex items-center">
                        <div class="bg-gradient-to-r from-yellow-400 to-amber-500 text-white p-2 rounded-full mr-3">
                            <BadgeCheckIcon class="w-6 h-6" />
                        </div>
                        <div>
                            <h2 class="text-lg sm:text-xl font-bold text-yellow-700 dark:text-yellow-300">
                                🏆 Como utilizar: {{ selectedWinnerIdea.title }}
                            </h2>
                            <p class="text-xs sm:text-sm text-yellow-600 dark:text-yellow-400">
                                Funcionalidade implementada com sucesso!
                            </p>
                        </div>
                    </div>
                    <button @click="closeHowToUseModal"
                        class="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 flex-shrink-0 p-1">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <!-- Conteúdo do Modal -->
                <div class="space-y-4">
                    <!-- Descrição da Ideia Original -->
                

                    <!-- Instruções de Como Utilizar -->
                    <div class="bg-green-50 dark:bg-green-900/20 p-4 rounded-lg border border-green-200 dark:border-green-700">
                        <h3 class="text-sm font-semibold text-green-800 dark:text-green-200 mb-3 flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                            </svg>
                            Como utilizar esta funcionalidade
                        </h3>
                        
                        <!-- Aqui será exibido o conteúdo de como utilizar que vem do backend -->
                        <div v-if="selectedWinnerIdea.how_to_use" class="text-xs sm:text-sm text-green-700 dark:text-green-300 whitespace-pre-line">
                            <div v-html="selectedWinnerIdea.how_to_use"></div>
                        </div>
                        
                        <!-- Conteúdo padrão caso não tenha instruções específicas -->
                        <div v-else class="text-xs sm:text-sm text-green-700 dark:text-green-300">
                            <p class="mb-2">🎉 <strong>Parabéns!</strong> Esta funcionalidade foi implementada com base na sua sugestão!</p>
                            <p class="mb-2">📍 <strong>Onde encontrar:</strong> A nova funcionalidade está disponível na plataforma.</p>
                            <p class="mb-2">🔧 <strong>Como usar:</strong> Instruções detalhadas serão adicionadas em breve pela nossa equipe.</p>
                            <p>💡 <strong>Dúvidas?</strong> Entre em contato conosco através do WhatsApp ou envie um feedback!</p>
                        </div>
                    </div>

                    <!-- Informações Adicionais -->
                    <div class="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-200 dark:border-blue-700">
                        <h3 class="text-sm font-semibold text-blue-800 dark:text-blue-200 mb-2 flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            Informações da Implementação
                        </h3>
                        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm text-blue-700 dark:text-blue-300">
                            <div class="flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <span><strong>Autor:</strong> {{ selectedWinnerIdea.author }}</span>
                            </div>
                            <div class="flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 002 2z" />
                                </svg>
                                <span><strong>Sugerida em:</strong> {{ formatDate(selectedWinnerIdea.date) }}</span>
                            </div>
                            <div class="flex items-center">
                                <HeartIcon class="h-3 w-3 mr-2 text-red-500" />
                                <span><strong>Votos recebidos:</strong> {{ selectedWinnerIdea.votes }}</span>
                            </div>
                            <div class="flex items-center">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                                </svg>
                                <span><strong>Categoria:</strong> {{ selectedWinnerIdea.category }}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Footer do Modal -->
                <div class="flex flex-col sm:flex-row justify-between items-center gap-3 mt-6 pt-4 border-t border-gray-200 dark:border-dark-eval-3">
                    <div class="text-xs text-gray-500 dark:text-gray-400 text-center sm:text-left">
                        Obrigado por contribuir para o crescimento da Aura! 🚀
                    </div>
                    <div class="flex gap-2">
                        <Button @click="toggleFeedbackModal(true); closeHowToUseModal()"
                            class="bg-purple-600 hover:bg-purple-500 text-white text-xs px-3 py-1.5">
                            💬 Enviar Feedback
                        </Button>
                        <Button @click="closeHowToUseModal"
                            class="bg-gray-200 dark:bg-dark-eval-3 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-dark-eval-2 text-xs px-3 py-1.5">
                            Fechar
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
    transition: opacity 0.3s ease, max-height 0.3s ease;
    max-height: 500px;
    overflow: hidden;
}

.fade-enter-from,
.fade-leave-to {
    opacity: 0;
    max-height: 0;
}
</style>
