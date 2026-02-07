<script setup>
import { ref, onMounted, onUnmounted } from "vue";
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import {
    PencilIcon,
    DownloadIcon,
    TrashIcon,
    SaveIcon,
    CheckIcon,
} from "@heroicons/vue/outline";
import RedirectBackButton from "@/Pages/Components/RedirectBackButton.vue";
import TextEditor from "./Components/TextEditor.vue";
import { useFileManager } from "./composables/File/fileManager";
import { useModalManager } from "./composables/useModalManager";
import { useFileContent } from "./composables/File/useFileContent";
import RenameFileModal from "./Components/Modal/File/RenameFileModal.vue";
import DeleteFileModal from "./Components/Modal/File/DeleteFileModal.vue";
import Button from "@/Components/Button.vue";
import NotificationCard from "@/Components/NotificationCard.vue";
import { useNotifications } from "@/utils/notifications";

const props = defineProps({
    file: {
        // fake file
        type: Object,
        required: true,
    },
});

// Composables para ações dos arquivos e modais
const {
    isLoading,
    error: fileError,
    updateFileManager,
    downloadFileManager,
} = useFileManager();
const { modals, selectedItem, openModal, closeModal } = useModalManager();
const { notifications, removeNotification } = useNotifications();

// Composable para conteúdo e metadados do arquivo
const {
    fileTitle,
    documentContent,
    isEditableFile,
    updateTitle,
    updateContent,
} = useFileContent(props.file);

// Estados para controle de alterações
const hasUnsavedChanges = ref(false);
const currentContent = ref(documentContent.value);
const isSaving = ref(false);

// Função para lidar com mudanças no conteúdo do editor
const handleContentUpdate = async (newContent) => {
    currentContent.value = newContent;
    hasUnsavedChanges.value = newContent !== documentContent.value;
};

// Função para salvar alterações
const saveChanges = () => {
    if (!hasUnsavedChanges.value) return;

    isSaving.value = true;
    try {
        updateFileManager(props.file, currentContent.value);

        updateContent(currentContent.value);
        hasUnsavedChanges.value = false;
        // Aqui você pode adicionar uma notificação de sucesso se necessário
    } catch (error) {
        console.error("Erro ao salvar:", error);
        // Aqui você pode adicionar uma notificação de erro se necessário
    } finally {
        isSaving.value = false;
    }
};

// Função para lidar com renomeação no front
const onRename = (newName) => {
    updateTitle(newName);
};

// Atalho de teclado para salvar (Ctrl+S)
const handleKeydown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "s") {
        event.preventDefault();
        if (hasUnsavedChanges.value && !isSaving.value) {
            saveChanges();
        }
    }
};

// Adicionar e remover event listener para atalho de teclado
onMounted(() => {
    document.addEventListener("keydown", handleKeydown);
});

onUnmounted(() => {
    document.removeEventListener("keydown", handleKeydown);
});

const getDisplayName = (name) => {
    if (!name) return "";

    return name.replace(/\.html$/i, ".docx");
};
</script>

<template>
    <AuthenticatedLayout :title="fileTitle">
        <template #header>
            <div class="mx-auto max-w-4xl space-y-4">
                <RedirectBackButton :route="route('tool.drive.index')" />

                <h2
                    class="w-full text-center text-xl font-semibold leading-tight text-gray-900 dark:text-gray-100"
                >
                    {{ getDisplayName(fileTitle) }}
                </h2>
                <div class="flex items-center justify-between gap-4">
                    <div class="flex flex-col items-center gap-2">
                        <div
                            class="w-full flex flex-row items-center justify-between"
                        >
                            <span
                                v-if="hasUnsavedChanges && isEditableFile"
                                class="text-xs bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2 py-1 rounded-lg shadow-md"
                            >
                                Alterações não salvas
                            </span>
                            <span
                                v-if="isSaving"
                                class="text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-1 rounded-lg shadow-md"
                            >
                                Salvando...
                            </span>
                        </div>
                    </div>

                    <!-- Ações do arquivo -->
                    <div
                        v-if="hasUnsavedChanges && isEditableFile"
                        class="flex items-center gap-1"
                    >
                        <!-- Botão de salvar (só aparece quando há alterações) -->
                        <Button
                            variant="primary"
                            @click="saveChanges"
                            :disabled="isSaving || isLoading"
                            iconOnly
                            title="Salvar alterações (Ctrl+S)"
                        >
                            <CheckIcon class="size-4" />
                        </Button>
                    </div>

                    <div v-else class="flex items-center gap-1">
                        <Button
                            variant="secondary"
                            @click="openModal('renameFile', file)"
                            class="shadow-none"
                            :disabled="isLoading"
                            iconOnly
                        >
                            <PencilIcon class="size-4" />
                        </Button>

                        <Button
                            variant="secondary"
                            @click="downloadFileManager(file)"
                            class="shadow-none"
                            :disabled="isLoading"
                            iconOnly
                        >
                            <DownloadIcon class="size-4" />
                        </Button>

                        <Button
                            variant="danger"
                            @click="openModal('deleteFile', file)"
                            :disabled="isLoading"
                            iconOnly
                        >
                            <TrashIcon class="size-4" />
                        </Button>
                    </div>
                </div>

                <!-- Modal para renomear arquivo -->
                <RenameFileModal
                    :show="modals.renameFile"
                    :file="selectedItem"
                    @renamed="onRename"
                    @close="closeModal('renameFile')"
                />

                <!-- Modal para excluir arquivo -->
                <DeleteFileModal
                    :show="modals.deleteFile"
                    :file="selectedItem"
                    @close="closeModal('deleteFile')"
                />
            </div>
        </template>

        <div class="mx-auto max-w-4xl">
            <!-- Mensagem de erro -->
            <div
                v-if="fileError"
                class="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg"
            >
                <p class="font-medium">Erro:</p>
                <p class="text-sm">
                    {{
                        typeof fileError === "string"
                            ? fileError
                            : "Ocorreu um erro inesperado"
                    }}
                </p>
            </div>

            <div class="space-y-4">
                <!-- EDITOR PARA ARQUIVOS DOCX/TXT -->
                <template v-if="isEditableFile">
                    <div class="relative">
                        <TextEditor
                            :content="currentContent"
                            :placeholder="`Comece a escrever em ${fileTitle}...`"
                            :editable="!isLoading && !isSaving"
                            @update:content="handleContentUpdate"
                        />
                    </div>
                </template>

                <div class="fixed top-4 right-4 z-50 space-y-2">
                    <NotificationCard
                        v-for="notification in notifications"
                        :key="notification.id"
                        :notification="notification"
                        @remove="removeNotification(notification.id)"
                    />
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
