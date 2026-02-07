<script setup>
import Button from "@/Components/Button.vue";
import Modal from "@/Components/Modal.vue";
import {
    XIcon,
    FolderAddIcon,
    DocumentAddIcon,
    UploadIcon,
    FolderIcon,
} from "@heroicons/vue/outline";
import { computed } from "vue";
import { usePage } from "@inertiajs/vue3";

const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits([
    "close",
    "create-folder",
    "create-file",
    "upload-file",
]);

const page = usePage();

const currentFolderContext = computed(() => {
    const folder = page.props.currentFolder || {
        id: null,
        name: "Raiz",
        parent: null,
    };
    return {
        currentFolderId: folder.id,
        folder: folder,
        isRoot: page.props.isRoot,
        path: folder.name || "Raiz",
    };
});

const closeModal = () => {
    emit("close");
};

const handleCreateFolder = () => {
    emit("create-folder");
    closeModal();
};

const handleCreateFile = () => {
    emit("create-file");
    closeModal();
};

const handleUploadFile = () => {
    emit("upload-file");
    closeModal();
};
</script>

<template>
    <Modal :show="show" max-width="xl" @close="closeModal">
        <div class="p-6 space-y-6">
            <!-- Header -->
            <div class="flex items-center justify-between">
                <div class="flex items-center justify-start gap-3">
                    <div class="flex flex-col items-start">
                        <div
                            class="font-medium text-gray-900 dark:text-gray-100"
                        >
                            Crie ou importe do seu dispositivo
                        </div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">
                            O que deseja fazer?
                        </div>
                    </div>
                </div>
                <Button
                    @click="closeModal"
                    variant="secondary"
                    class="shadow-none"
                    iconOnly
                >
                    <XIcon class="size-5" />
                </Button>
            </div>

            <!-- Current Folder Context -->
            <div
                class="flex items-center gap-3 px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
            >
                <FolderIcon class="size-6 text-gray-500 dark:text-gray-400" />
                <div class="flex flex-col">
                    <span class="text-sm text-gray-600 dark:text-gray-300">
                        Você está em:
                        <span
                            class="font-medium text-gray-900 dark:text-gray-100"
                            >{{ currentFolderContext.folder.name }}</span
                        >
                    </span>
                    <span
                        v-if="!currentFolderContext.isRoot"
                        class="text-xs text-gray-500 dark:text-gray-400"
                    >
                        {{ currentFolderContext.path }}
                    </span>
                </div>
            </div>

            <!-- Options -->
            <div class="space-y-3">
                <button
                    @click="handleCreateFolder"
                    class="w-full flex items-center gap-3 p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-yellow-300 hover:bg-yellow-50 dark:hover:border-yellow-400 dark:hover:bg-yellow-400/20 transition-all group duration-300"
                >
                    <div
                        class="flex-shrink-0 p-2 bg-yellow-100 dark:bg-yellow-400/30 rounded-lg group-hover:bg-yellow-200 dark:group-hover:bg-yellow-400/50 transition-colors duration-300"
                    >
                        <FolderAddIcon
                            class="size-5 text-yellow-600 dark:text-yellow-400"
                        />
                    </div>
                    <div class="text-left">
                        <div
                            class="font-medium text-gray-900 dark:text-gray-100"
                        >
                            Nova pasta
                        </div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">
                            Criar uma nova pasta para organizar arquivos
                        </div>
                    </div>
                </button>

                <button
                    @click="handleCreateFile"
                    class="w-full flex items-center gap-3 p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-300 hover:bg-indigo-50 dark:hover:border-indigo-600 dark:hover:bg-indigo-900/20 transition-all group duration-300"
                >
                    <div
                        class="flex-shrink-0 p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg group-hover:bg-indigo-200 dark:group-hover:bg-aura_blue-main/50 transition-colors duration-300"
                    >
                        <DocumentAddIcon
                            class="size-5 text-indigo-600 dark:text-indigo-400"
                        />
                    </div>
                    <div class="text-left">
                        <div
                            class="font-medium text-gray-900 dark:text-gray-100"
                        >
                            Criar novo arquivo
                        </div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">
                            Criar um novo documento em branco
                        </div>
                    </div>
                </button>

                <button
                    @click="handleUploadFile"
                    class="w-full flex items-center gap-3 p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-indigo-300 hover:bg-indigo-50 dark:hover:border-indigo-600 dark:hover:bg-indigo-900/20 transition-all group duration-300"
                >
                    <div
                        class="flex-shrink-0 p-2 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg group-hover:bg-indigo-200 dark:group-hover:bg-aura_blue-main/50 transition-colors duration-300"
                    >
                        <UploadIcon
                            class="size-5 text-indigo-600 dark:text-indigo-400"
                        />
                    </div>
                    <div class="text-left">
                        <div
                            class="font-medium text-gray-900 dark:text-gray-100"
                        >
                            Importar do meu dispositivo
                        </div>
                        <div class="text-sm text-gray-500 dark:text-gray-400">
                            Faça upload de pastas e arquivos do seu dispositivo
                        </div>
                    </div>
                </button>
            </div>
        </div>
    </Modal>
</template>
