<script setup>
import { ref, computed, onMounted } from 'vue';
import { 
    PrinterIcon,
    DownloadIcon,
    DocumentIcon,
    EyeIcon,
    ZoomInIcon,
    ZoomOutIcon,
    RefreshIcon
} from '@heroicons/vue/outline';
import Button from '@/Components/Button.vue';

const props = defineProps({
    file: {
        type: Object,
        required: true
    },
    pdfUrl: {
        type: String,
        default: ''
    },
    showToolbar: {
        type: Boolean,
        default: true
    }
});

const emit = defineEmits(['download', 'print', 'openInNewTab']);

// Estado do componente
const isLoading = ref(true);
const hasError = ref(false);
const errorMessage = ref('');
const zoomLevel = ref(100);

// Computed properties
const hasPdfUrl = computed(() => props.pdfUrl && props.pdfUrl !== '#');
const fileName = computed(() => props.file?.name || 'documento.pdf');
const fileSize = computed(() => props.file?.size || 'Tamanho desconhecido');

// URL do iframe com parâmetros de visualização
const iframeUrl = computed(() => {
    if (!hasPdfUrl.value) return '';
    
    // Adiciona parâmetros para melhor visualização
    const url = new URL(props.pdfUrl, window.location.origin);
    url.searchParams.set('zoom', zoomLevel.value);
    url.searchParams.set('view', 'FitH'); // Ajustar à largura
    
    return url.toString();
});

// Funções da barra de ferramentas
const handlePrint = () => {
    if (hasPdfUrl.value) {
        // Abre o PDF em uma nova janela para impressão
        const printWindow = window.open(props.pdfUrl, '_blank');
        if (printWindow) {
            printWindow.onload = () => {
                printWindow.print();
            };
        }
    }
    emit('print', props.file);
};

const handleDownload = () => {
    if (hasPdfUrl.value) {
        // Cria um link temporário para download
        const link = document.createElement('a');
        link.href = props.pdfUrl;
        link.download = fileName.value;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    }
    emit('download', props.file);
};

const handleOpenInNewTab = () => {
    if (hasPdfUrl.value) {
        window.open(props.pdfUrl, '_blank');
    }
    emit('openInNewTab', props.file);
};

const zoomIn = () => {
    if (zoomLevel.value < 200) {
        zoomLevel.value += 25;
    }
};

const zoomOut = () => {
    if (zoomLevel.value > 50) {
        zoomLevel.value -= 25;
    }
};

const resetZoom = () => {
    zoomLevel.value = 100;
};

// Handlers do iframe
const handleIframeLoad = () => {
    isLoading.value = false;
    hasError.value = false;
};

const handleIframeError = () => {
    isLoading.value = false;
    hasError.value = true;
    errorMessage.value = 'Erro ao carregar o arquivo PDF';
};

// Lifecycle
onMounted(() => {
    if (!hasPdfUrl.value) {
        isLoading.value = false;
    }
});
</script>

<template>
    <div class="space-y-4">
        <!-- Barra de Ferramentas do PDF -->
        <div v-if="showToolbar" class="flex w-full items-center justify-between gap-4 rounded-xl bg-white p-3 shadow-sm dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <!-- Informações do arquivo -->
            <div class="flex items-center gap-3">
                <DocumentIcon class="size-5 text-red-500" />
                <div class="flex flex-col">
                    <span class="text-sm font-medium text-slate-700 dark:text-slate-300">
                        {{ fileName }}
                    </span>
                    <span class="text-xs text-slate-500 dark:text-slate-400">
                        {{ fileSize }}
                    </span>
                </div>
            </div>

            <!-- Controles de zoom (apenas se houver PDF) -->
            <div v-if="hasPdfUrl" class="flex items-center gap-2">
                <Button 
                    variant="secondary" 
                    class="shadow-none" 
                    iconOnly
                    @click="zoomOut"
                    :disabled="zoomLevel <= 50"
                    title="Diminuir zoom">
                    <ZoomOutIcon class="size-4" />
                </Button>
                
                <span class="text-sm text-slate-600 dark:text-slate-400 min-w-[3rem] text-center">
                    {{ zoomLevel }}%
                </span>
                
                <Button 
                    variant="secondary" 
                    class="shadow-none" 
                    iconOnly
                    @click="zoomIn"
                    :disabled="zoomLevel >= 200"
                    title="Aumentar zoom">
                    <ZoomInIcon class="size-4" />
                </Button>
                
                <Button 
                    variant="secondary" 
                    class="shadow-none" 
                    iconOnly
                    @click="resetZoom"
                    title="Resetar zoom">
                    <RefreshIcon class="size-4" />
                </Button>
            </div>

            <!-- Ações -->
            <div class="flex items-center gap-2">
                <Button 
                    variant="secondary" 
                    class="shadow-none" 
                    iconOnly
                    @click="handlePrint"
                    title="Imprimir">
                    <PrinterIcon class="size-4" />
                </Button>
                
                <Button 
                    variant="secondary" 
                    class="shadow-none" 
                    iconOnly
                    @click="handleDownload"
                    title="Baixar">
                    <DownloadIcon class="size-4" />
                </Button>
                
                <Button 
                    v-if="hasPdfUrl"
                    variant="secondary" 
                    class="shadow-none" 
                    iconOnly
                    @click="handleOpenInNewTab"
                    title="Abrir em nova aba">
                    <EyeIcon class="size-4" />
                </Button>
            </div>
        </div>

        <!-- Visualizador de PDF -->
        <div class="w-full rounded-xl bg-white shadow-lg dark:bg-slate-800 border border-slate-200 dark:border-slate-700 min-h-[80vh] relative">
            
            <!-- Loading -->
            <div v-if="isLoading && hasPdfUrl" class="absolute inset-0 flex items-center justify-center">
                <div class="flex flex-col items-center gap-4">
                    <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-red-500"></div>
                    <span class="text-sm text-slate-600 dark:text-slate-400">Carregando PDF...</span>
                </div>
            </div>

            <!-- Iframe do PDF -->
            <iframe 
                v-if="hasPdfUrl && !hasError"
                :src="iframeUrl" 
                class="w-full h-[80vh] rounded-xl"
                :class="{ 'opacity-0': isLoading }"
                title="Visualizador de PDF"
                @load="handleIframeLoad"
                @error="handleIframeError">
            </iframe>
            
            <!-- Fallback quando não há URL do PDF ou há erro -->
            <div v-if="!hasPdfUrl || hasError" class="flex flex-col items-center justify-center h-[80vh] text-center p-8">
                <DocumentIcon class="size-16 text-red-500 mb-4" />
                
                <h3 class="text-lg font-semibold text-slate-900 dark:text-slate-100 mb-2">
                    {{ hasError ? 'Erro ao carregar PDF' : 'Arquivo PDF' }}
                </h3>
                
                <p class="text-slate-600 dark:text-slate-400 mb-2">
                    {{ fileName }}
                </p>
                
                <p class="text-slate-600 dark:text-slate-400 mb-6">
                    {{ hasError ? errorMessage : 'A visualização será implementada quando o backend estiver configurado.' }}
                </p>
                
                <div class="flex gap-3">
                    <Button variant="primary" @click="handleDownload">
                        <DownloadIcon class="size-4 mr-2" />
                        Baixar PDF
                    </Button>
                    
                    <Button variant="secondary" @click="handleOpenInNewTab">
                        <EyeIcon class="size-4 mr-2" />
                        Abrir em nova aba
                    </Button>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* Transições suaves */
.opacity-0 {
    opacity: 0;
    transition: opacity 0.3s ease-in-out;
}

/* Estilos para o iframe */
iframe {
    border: none;
    transition: opacity 0.3s ease-in-out;
}

/* Loading spinner */
@keyframes spin {
    to {
        transform: rotate(360deg);
    }
}

.animate-spin {
    animation: spin 1s linear infinite;
}

/* Estilos para botões desabilitados */
button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}
</style>