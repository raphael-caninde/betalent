<script setup>
import Button from '@/Components/Button.vue';
import Label from '@/Components/FormComponentes/Label.vue';
import Modal from '@/Components/Modal.vue';
import { DownloadIcon, DocumentIcon } from '@heroicons/vue/outline';
import { router, useForm } from '@inertiajs/vue3';
import { toast } from 'vue3-toastify';
import axios from 'axios';
import { ref } from 'vue';

const emit = defineEmits(['closeModal', 'download']);

const props = defineProps({
    showDownloadModal: {
        type: Boolean,
        required: true
    },
    document: {
        type: Object,
        required: true
    }
});

const closeModal = () => {
    emit('closeModal');
}

const downloadForm = useForm({
    id: props.document.id,
    title: props.document.title,
    content: props.document.note_content,
    document_type: 'PDF',
});

const isLoading = ref(false);
const success = ref(false);
const downloadUrl = ref('');
function downloadDocument() {
    isLoading.value = true;
    axios.post(route('documents.download'), {
        id: props.document.id,
        title: props.document.title,
        content: props.document.note_content,
        document_type: downloadForm.document_type,
    }).then(response => {
        console.log(response);

        if (response.data.success) {
            success.value = true;
            isLoading.value = false;
            toast.success('Documento gerado com sucesso');
            downloadUrl.value = response.data.download_url;

            // após 2 minutos, o arquivo será removido do storage no back e o sucesso e o loading e link serão removidos
            setTimeout(() => {
                success.value = false;
                isLoading.value = false;
                downloadUrl.value = '';
            }, 120000); // 2 minutos em milissegundos (120000ms)

        } else {
            success.value = false;
            isLoading.value = false;
            toast.error('Erro ao gerar o documento');
        }
    });


}

function getDownloadUrl() {
    // Verifica se é um dispositivo móvel
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
    console.log(isMobile);
    if (isMobile) {
        // Em dispositivos móveis, inicia o download diretamente
        const link = document.createElement('a');
        link.href = downloadUrl.value;
        link.download = `documento_${props.document.title}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    } else {
        // Em desktop, abre em uma nova guia
        window.open(downloadUrl.value, '_blank');
    }
}

function clearDownloadUrl() {
    downloadUrl.value = '';
    success.value = false;
    isLoading.value = false;
}
</script>

<template>
    <Modal :show="showDownloadModal" @close="closeModal">
        <div class="w-full h-full space-y-4 p-4 sm:p-4">
            <div class="w-full flex flex-row items-start sm:items-center justify-start space-x-3">
                <div class="p-2 sm:p-3 rounded-md bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-400">
                    <DownloadIcon class="size-5 sm:size-6" />
                </div>
                <div class="flex flex-col">
                    <p class="text-sm sm:text-base font-bold sm:font-semibold text-gray-800 dark:text-white">
                        Download do documento
                    </p>
                    <div class="flex flex-row items-center justify-start space-x-2">
                        <p class="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
                            Baixe o documento em seu dispositivo.
                        </p>
                    </div>
                </div>
            </div>

            <!-- Divider -->
            <div class="w-full h-px bg-gray-200 dark:bg-gray-700"></div>

            <!-- Breve descrição -->
            <p class="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                Sabemos que a segurança deste documento é imprescindível. Usamos tecnologias modernas e validadas por
                entidades de segurança para mantê-lo seguro.
            </p>

            <p class="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                No entanto, entendemos e respeitamos a sua escolha de não deixar este documento aqui.
            </p>

            <!-- Tipo do documento -->
            <div class="space-y-2">
                <Label class="text-sm sm:text-base">Escolha o formato que deseja baixar:</Label>
                <select
                    @change="clearDownloadUrl()"
                    class="bg-transparent border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 
                dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                    v-model="downloadForm.document_type">
                    <option value="PDF" class="text-gray-600 dark:text-gray-400">PDF</option>
                    <!-- <option value="DOCX" class="text-gray-600 dark:text-gray-400">DOCX (Google Docs)</option> -->
                    <option value="DOCX" class="text-gray-600 dark:text-gray-400">WORD (Microsoft Word)</option>
                </select>
            </div>

            <!-- Download -->
            <div
                class="w-full flex flex-col sm:flex-row items-stretch sm:items-center justify-end space-y-2 sm:space-y-0 sm:space-x-3">
                <Button class="w-full sm:w-auto" @click="downloadDocument()" :disabled="isLoading">
                    <div class="w-full flex items-center justify-center gap-2">
                        <div v-if="isLoading"
                            class="size-4 sm:size-5 rounded-full border-2 border-gray-300 border-t-primary-500 animate-spin">
                        </div>
                        <DocumentIcon v-show="success && !isLoading" class="size-4 sm:size-5" />
                        {{ isLoading ? 'Aguarde...' : 'Gerar' }}
                    </div>
                </Button>
                <Button class="w-full sm:w-auto" variant="secondary" v-if="success" @click="getDownloadUrl()"
                    :disabled="isLoading">
                    <div class="w-full flex items-center justify-center gap-2">
                        <DownloadIcon class="size-4 sm:size-5 text-green-500" />
                        Baixar
                    </div>
                </Button>
            </div>
        </div>
    </Modal>
</template>
