<script setup>
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue';
import { ArrowRightIcon, DocumentTextIcon, EyeIcon, SearchIcon, BookOpenIcon, BookmarkIcon, FilterIcon } from '@heroicons/vue/outline';
import Input from '@/Components/FormComponentes/Input.vue';
import FilterButtons from '@/Components/FilterButtons.vue';
import { ref, computed, onMounted } from 'vue';
import { router } from '@inertiajs/vue3';
const props = defineProps({
    documents: {
        type: Object,
        default: []
    }
})

const searchTerm = ref("");
const typeFilter = ref("todos"); // novo: filtro por tipo (todos, prontuario, registro_sessao)

// Opções para o filtro de tipo de documento
const filterOptions = [
    { value: 'todos', label: 'Todos', icon: FilterIcon },
    { value: 'prontuario', label: 'Prontuários', icon: DocumentTextIcon },
    { value: 'registro_sessao', label: 'Registros', icon: BookmarkIcon }
];

// Agrupar documentos por data
const groupedDocs = computed(() => {
    const grouped = {};

    // Verificando se props.documents é um objeto
    if (typeof props.documents === 'object' && props.documents !== null) {
        Object.entries(props.documents).forEach(([_, doc]) => {
            const rawDate = new Date(doc.created_at);
            const date = rawDate.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
            
            if (!grouped[date]) {
                grouped[date] = [];
            }
            grouped[date].push(doc);
        });
    }

    // Ordenar as datas (do mais recente para o mais antigo)
    return Object.entries(grouped)
        .sort(([dateA], [dateB]) => {
            // Convertendo datas no formato DD/MM/YYYY para objetos Date
            const [dayA, monthA, yearA] = dateA.split('/');
            const [dayB, monthB, yearB] = dateB.split('/');
            
            return new Date(yearB, monthB - 1, dayB) - new Date(yearA, monthA - 1, dayA);
        })
        .reduce((acc, [date, docs]) => {
            acc[date] = docs;
            return acc;
        }, {});
});

// Função de filtragem de documentos com base no termo de busca e tipo
const filteredDocs = computed(() => {
    // Primeiro, filtra por tipo se não for "todos"
    let typeFiltered = groupedDocs.value;
    
    if (typeFilter.value !== "todos") {
        const filtered = {};
        Object.entries(groupedDocs.value).forEach(([date, docs]) => {
            // Filtra documentos pelo tipo selecionado
            const filteredDocList = docs.filter(doc => doc.type === typeFilter.value);
            
            if (filteredDocList.length) {
                filtered[date] = filteredDocList;
            }
        });
        typeFiltered = filtered;
    }
    
    // Se não há termo de busca, retorna os docs filtrados apenas por tipo
    if (!searchTerm.value) return typeFiltered;

    // Filtra por termo de busca nos docs já filtrados por tipo
    const lowerCaseSearchTerm = searchTerm.value.toLowerCase();
    const filtered = {};
    
    Object.entries(typeFiltered).forEach(([date, docs]) => {
        // Filtra por data
        if (date.toLowerCase().includes(lowerCaseSearchTerm)) {
            filtered[date] = docs;
        } else {
            // Filtra por título ou nome do paciente
            const filteredDocList = docs.filter(doc => 
                doc.title.toLowerCase().includes(lowerCaseSearchTerm) || 
                (doc.patient && doc.patient.name && doc.patient.name.toLowerCase().includes(lowerCaseSearchTerm))
            );
            
            if (filteredDocList.length) {
                filtered[date] = filteredDocList;
            }
        }
    });

    return filtered;
});

const sanitizedContent = (content) => {
    // Criar um container para a preview
    const preview = document.createElement('div');
    
    // Remove o ```html e ``` e limita o número de caracteres em uma única operação
    const cleanedContent = content.replace(/```html|```/g, '').substring(0, 500);
    preview.innerHTML = cleanedContent;
    
    // Função para aplicar estilos com base no tipo de elemento
    function applyStyles(element) {
        if (!element || !element.tagName) return;
        
        switch (element.tagName) {
            case 'P':
                element.style.fontSize = '8px';
                element.classList.add('leading-relaxed');
                break;
            case 'H1':
                element.style.fontSize = '16px';
                element.classList.replace('py-3', 'py-0')
                break;
            case 'H2':
                element.style.fontSize = '16px';
                element.classList.replace('py-2', 'py-0');
                element.classList.replace('pt-3', 'pt-0');
                break;
            case 'H3':
                element.style.fontSize = '10px';
                break;
            case 'UL':
                element.style.fontSize = '10px';
                break;
            case 'LI':
                element.style.fontSize = '10px';
                break;
            case 'OL':
                element.style.fontSize = '10px';
                break;
            case 'A':
                if(element.textContent == ''){
                    element.textContent = element.href;
                }
                break;
        }
    }
    
    // Função para processar recursivamente todos os nós do DOM
    function processNode(node) {
        // Se for nó de texto vazio (só espaços), podemos removê-lo
        if (node.nodeName === '#text' && node.nodeValue.trim() === '') {
            node.parentNode?.removeChild(node);
            return;
        }
        
        // Aplicar estilos ao nó atual
        applyStyles(node);
        
        // Processar todos os nós filhos (se houver)
        if (node.childNodes && node.childNodes.length > 0) {
            // Converter para array para evitar problemas ao modificar a coleção durante a iteração
            Array.from(node.childNodes).forEach(childNode => {
                processNode(childNode);
            });
        }
    }
    
    // Processar todos os nós de primeiro nível
    Array.from(preview.childNodes).forEach(node => {
        processNode(node);
    });
    
    return preview.innerHTML;
};

function formattedCreatedAt(date){
    const parsedDate = new Date(date);
    const now = new Date();

    // Calcula a diferença em milissegundos
    const diffInMs = now - parsedDate;
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInDays / 365);

    // Lógica para exibir o tempo apropriado
    if (diffInMinutes < 60) {
        return `Criado(a) há ${diffInMinutes} minuto${diffInMinutes > 1 ? 's' : ''}`;
    } else if (diffInHours < 24) {
        return `Criado(a) há ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`;
    } else if (diffInDays < 30) {
        return `Criado(a) há ${diffInDays} dia${diffInDays > 1 ? 's' : ''}`;
    } else if (diffInDays < 365) {
        return `Criado(a) há ${diffInMonths} mês${diffInMonths > 1 ? 'es' : ''}`;
    } else {
        return `Criado(a) há ${diffInYears} ano${diffInYears > 1 ? 's' : ''}`;
    }
}

function seeDocument(doc){
    if (doc.type === 'prontuario') {
        router.visit(route('documents.show.prontuario', doc.id));
    } else {
        router.visit(route('documents.show.appointmentNote', doc.id));
    }
}
</script>

<template>
    <div class="flex flex-col md:flex-row gap-2 items-start">
        <InputIconWrapper class="w-full md:flex-1">
            <template #icon>
                <SearchIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
            </template>
            <Input 
                withIcon 
                v-model="searchTerm" 
                type="text"
                shadow="none"
                placeholder="Busque por título, paciente ou data da sessão"
                class="rounded-xl py-3.5 block w-full bg-transparent dark:bg-transparent"
            />
        </InputIconWrapper>
        
        <!-- Filtro por tipo de documento -->
        <FilterButtons
            v-model="typeFilter"
            :options="filterOptions"
        />
    </div>

    <div v-if="searchTerm || typeFilter !== 'todos'" class="mt-2">
        <p class="text-sm text-gray-600 dark:text-gray-400">
            <template v-if="searchTerm && typeFilter !== 'todos'">
                Resultados com <span class="text-indigo-600 font-semibold">"{{ searchTerm }}"</span> 
                em <span class="text-indigo-600 font-semibold">{{ typeFilter === 'prontuario' ? 'Prontuários' : 'Registros de Sessão' }}</span>
            </template>
            <template v-else-if="searchTerm">
                Resultados com <span class="text-indigo-600 font-semibold">"{{ searchTerm }}"</span>
            </template>
            <template v-else>
                Exibindo <span class="text-indigo-600 font-semibold">{{ typeFilter === 'prontuario' ? 'Prontuários' : 'Registros de Sessão' }}</span>
            </template>
        </p>
    </div>

    <div v-if="Object.keys(filteredDocs).length > 0" class="w-full space-y-6 mt-4">
        <div v-for="(docs, date) in filteredDocs" :key="date" class="space-y-4">
            <h3 class="text-md text-gray-600 dark:text-gray-400">
                {{ date }}
            </h3>
            <div class="w-full grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div v-for="doc in docs" :key="doc.id">
                    <!-- Preview do prontuário -->
                    <div class="w-full space-y-4 shadow-md rounded-xl cursor-pointer hover:shadow-none transition duration-300
                    hover:bg-gray-100 dark:hover:bg-dark-eval-1" @click="seeDocument(doc)">
                        <!-- Card de Preview -->
                        <div class="w-full rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                            <!-- Mini preview do conteudo -->
                            <div class="pt-4 px-4 bg-transparent">
                                <div class="bg-white dark:bg-dark-eval-1 shadow-lg rounded-t-lg p-4 h-[150px] overflow-hidden" v-html="sanitizedContent(doc.note_content)"></div>
                            </div>

                            <!-- Footer com informações -->
                            <div class="w-full border-t border-gray-200 dark:border-gray-900 bg-white
                            dark:bg-dark-eval-1 p-4 space-y-4" id="card-footer">
                                <div class="flex items-center flex-row space-y-3 sm:space-y-0">
                                    <div class="w-full sm:w-fit flex items-center justify-start gap-3">
                                        <div class="p-2 rounded-md" :class="{
                                            'bg-gray-100 dark:bg-gray-700': doc.type === 'registro_sessao', 
                                            'bg-indigo-100 dark:bg-aura_blue-main': doc.type === 'prontuario'
                                        }">
                                            <BookmarkIcon v-if="doc.type === 'registro_sessao'" class="w-5 h-5 text-gray-600 dark:text-gray-400" />
                                            <DocumentTextIcon v-if="doc.type === 'prontuario'" class="w-5 h-5 text-indigo-600 dark:text-white" />
                                        </div>
                                        <div class="space-y-1">
                                            <h3 class="text-sm font-medium text-gray-900 dark:text-gray-100 line-clamp-1">
                                                {{ doc.title }}
                                            </h3>
                                            <p class="text-xs text-gray-500 dark:text-gray-400">
                                                {{ formattedCreatedAt(doc.created_at) }}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                                <!-- <div class="w-full flex items-center justify-end">
                                    <button @click="seeDocument(doc)"
                                    class="px-4 py-2 bg-aura_blue-main hover:bg-indigo-500 text-white text-sm font-medium rounded-lg 
                                    transition duration-300 flex items-center gap-2 shadow-sm hover:shadow-indigo-500/20">
                                        Ver documento
                                        <ArrowRightIcon class="size-4 text-white" />
                                    </button>
                                </div> -->
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <div v-else class="w-full flex items-center justify-center mt-4">
        <p class="text-sm text-gray-600 dark:text-gray-400">
            Nenhum documento encontrado.
        </p>
    </div>
</template>
