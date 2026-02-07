<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue';
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import { BookmarkIcon, DocumentTextIcon, DownloadIcon, PencilIcon, TrashIcon } from '@heroicons/vue/outline';
import { ref, computed } from 'vue';
import ModalDownloadDocument from '../Components/ModalDownloadDocument.vue';
import ModalDeleteDocument from '../Components/ModalDeleteDocument.vue';
import { router } from '@inertiajs/vue3';
import { toast } from 'vue3-toastify';
import DOMPurify from 'dompurify';

const props = defineProps({
    appointmentNote: {
        type: Object,
        required: true
    }
});

const showDownloadModal = ref(false);
function openDownloadModal() {
    return showDownloadModal.value = true;
}

const editAppointmentNote = () => {
    router.visit(route('documents.edit.appointmentNote', { appointment_note: props.appointmentNote }));
}

const closeModal = () => {
    showDownloadModal.value = false;
}

const showDeleteModal = ref(false);
const openDestroyModal = () => {
    showDeleteModal.value = true;
}

const destroyNote = () => {
    router.delete(route('documents.destroy.appointmentNote', { appointment_note: props.appointmentNote }), {
        onSuccess: () => {
            toast.success('Anotação deletada com sucesso');
        },
        onError: () => {
            toast.error('Erro ao deletar a anotação');
        }
    });
}
const closeDeleteModal = () => {
    showDeleteModal.value = false;
}

const sanitizedContent = computed(() => {
    if (!props.appointmentNote?.note_content) return '';
    return DOMPurify.sanitize(props.appointmentNote.note_content, {
        ALLOWED_TAGS: ['p', 'h1', 'h2', 'h3', 'ul', 'ol', 'li', 'a', 'strong', 'em', 'u', 'br'],
        ALLOWED_ATTR: ['href', 'target', 'rel', 'class'],
    });
});
</script>

<template>
    <AuthenticatedLayout :title="appointmentNote.title">
        <template #header>
            <div class="max-w-3xl mx-auto space-y-4">
                <div class="w-full flex items-center justify-between">
                    <RedirectBackButton type="left" :outline="false" :route="route('documents.index')" />

                    <div class="flex items-center justify-end space-x-3">
                        <button @click="openDownloadModal()" class="rounded-xl px-4 py-2 bg-transparent hover:bg-gray-200 dark:hover:bg-dark-eval-2 text-gray-500 dark:text-gray-400 transition-all duration-300">
                            <DownloadIcon class="size-6"/>
                        </button>

                        <button @click="editAppointmentNote()" class="rounded-xl px-4 py-2 bg-transparent hover:bg-gray-200 dark:hover:bg-dark-eval-2 text-gray-500 dark:text-gray-400 transition-all duration-300">
                            <PencilIcon class="size-6"/>
                        </button>

                        <button @click="openDestroyModal()" class="rounded-xl px-4 py-2 bg-transparent hover:bg-gray-200 dark:hover:bg-dark-eval-2 text-gray-500 dark:text-gray-400 transition-all duration-300">
                            <TrashIcon class="size-6"/>
                        </button>
                    </div>
                </div>
            </div>
        </template>

        <div class="max-w-3xl mx-auto space-y-2">
            <div class="w-full bg-white dark:bg-dark-eval-1 rounded-xl shadow-md px-6 pt-4 pb-5 space-y-4">
                <div class="w-full flex items-center justify-start space-x-3">
                    <div class="p-3 rounded-md bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300">
                        <BookmarkIcon class="size-6"/>
                    </div>
                    <div class="flex flex-col">
                        <p class="text-sm sm:text-base font-bold sm:font-semibold text-gray-800 dark:text-white">
                            {{ appointmentNote.title }}
                        </p>
                        <div class="flex flex-row items-center justify-start space-x-2">
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                Criado em: {{ new Date(appointmentNote.created_at).toLocaleDateString('pt-BR', { 
                                    hour: '2-digit', 
                                    minute: '2-digit',
                                    day: '2-digit', 
                                    month: '2-digit', 
                                    year: 'numeric', 
                                }) }}
                            </p>
                        </div>
                    </div>
                </div>
                
                <div class="w-full h-full border-t pt-3 border-gray-200 dark:border-gray-700 space-y-1" v-html="sanitizedContent"></div>
            </div>
        </div>

        <ModalDownloadDocument :showDownloadModal="showDownloadModal" @closeModal="closeModal()" :document="appointmentNote" />
        <ModalDeleteDocument :showDeleteModal="showDeleteModal" @closeModal="closeDeleteModal()" @destroy="destroyNote()" />
    </AuthenticatedLayout>
</template>