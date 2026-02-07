<script setup>
import { BookmarkIcon, DocumentTextIcon } from '@heroicons/vue/outline';
import { ref } from 'vue';

// Dados simulados para a agenda
const docs = ref([
    {
        id: 1,
        title: 'Prontuário de Maria Silva',
        created_at: '15/03/2025, às 09:44',
        type: 'prontuario',
        note_content: '```html\n<h1>Prontuário de Maria Silva</h1>\n```'
    },
    {
        id: 2,
        title: 'Prontuário de João Santos',
        created_at: '15/03/2025, às 18:22',
        type: 'prontuario',
        note_content: '```html\n<h1>Prontuário de João Santos</h1>\n```'
    },
    {
        id: 3,
        title: 'Anotação de Ana Oliveira',
        created_at: '16/03/2025, às 14:13',
        type: 'registro_sessao',
        note_content: '```html\n<h1>Anotação de Ana Oliveira</h1>\n```'
    }
]);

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
</script>

<template>
    <div class="h-full p-4 bg-gray-100 dark:bg-dark-eval-0 border border-gray-200 dark:border-gray-700 rounded-b-2xl">
        <!-- Header da Agenda -->
        <div class="flex justify-between items-center mb-6">
            <div>
                <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                    Documentos
                </h3>
            </div>
        </div>

        <!-- Grid de Documentos -->
        <div class="w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div v-for="doc in docs" :key="doc.id">
                <!-- Preview do prontuário -->
                <div class="w-full space-y-4 shadow-md rounded-xl cursor-pointer hover:shadow-none transition duration-300
                hover:bg-gray-100 dark:hover:bg-dark-eval-1">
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
                                            {{ doc.created_at }}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template> 