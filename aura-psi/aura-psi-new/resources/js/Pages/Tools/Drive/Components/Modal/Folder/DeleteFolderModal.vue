<script setup>
import { useForm } from "@inertiajs/vue3";
import Modal from "@/Components/Modal.vue";
import Button from "@/Components/Button.vue";
import {
    XIcon,
    TrashIcon,
    ExclamationIcon,
    DownloadIcon,
} from "@heroicons/vue/outline";
import { FolderIcon } from "@heroicons/vue/solid";
import { useFolderManager } from "../../../composables/Folder/folderManager";

const { deleteFolderManager, downloadFolderManager } = useFolderManager();

const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    folder: {
        type: Object,
        default: null,
    },
});

const emit = defineEmits(["close"]);

// Form
const form = useForm({});

const closeModal = () => {
    form.reset();
    form.clearErrors();
    emit("close");
};
</script>

<template>
    <Modal :show="show" max-width="lg" @close="closeModal">
        <div class="p-6 flex flex-col">
            <!-- Cabeçalho -->
            <div
                class="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-700"
            >
                <div class="flex items-center justify-start gap-4">
                    <div class="p-3 bg-red-100 dark:bg-red-900/20 rounded-lg">
                        <TrashIcon
                            class="size-6 text-red-600 dark:text-red-400"
                        />
                    </div>
                    <div>
                        <h3
                            class="font-semibold text-lg text-slate-900 dark:text-slate-100"
                        >
                            Excluir Pasta
                        </h3>
                        <p class="text-sm text-slate-500 dark:text-slate-400">
                            Esta ação não pode ser desfeita.
                        </p>
                    </div>
                </div>
                <Button
                    @click="closeModal"
                    variant="secondary"
                    class="shadow-none"
                    :icon-only="true"
                >
                    <XIcon class="size-5" />
                </Button>
            </div>

            <!-- Aviso de perigo -->
            <div
                class="mt-4 flex items-start gap-3 px-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800"
            >
                <ExclamationIcon
                    class="size-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0"
                />
                <div class="flex-1">
                    <p
                        class="text-sm font-medium text-red-800 dark:text-red-300"
                    >
                        Atenção!
                    </p>
                    <p class="text-sm text-red-700 dark:text-red-400 mt-1">
                        A pasta e todo o seu conteúdo serão permanentemente
                        excluídos e não poderão ser recuperados.
                    </p>
                </div>
            </div>

            <!-- Conteúdo Principal -->
            <div class="mt-6 space-y-4">
                <!-- Informações da pasta -->
                <div class="space-y-2">
                    <h4 class="font-medium text-slate-900 dark:text-slate-100">
                        Pasta a ser excluída:
                    </h4>

                    <div
                        class="flex items-center gap-3 p-4 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                    >
                        <FolderIcon
                            class="size-8 text-amber-500 dark:text-amber-400"
                        />
                        <div class="flex-1 min-w-0">
                            <p
                                class="font-medium text-slate-900 dark:text-slate-100 truncate"
                            >
                                {{ folder?.name }}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Download Option -->
                <div
                    class="p-4 border border-gray-200 dark:border-gray-600 rounded-xl"
                >
                    <div
                        class="flex flex-col sm:flex-row items-center justify-between gap-4"
                    >
                        <div class="flex items-center gap-3">
                            <div>
                                <p
                                    class="text-sm font-medium text-gray-800 dark:text-gray-200"
                                >
                                    Fazer download antes de excluir?
                                </p>
                                <p
                                    class="text-xs text-gray-600 dark:text-gray-300"
                                >
                                    Salve uma cópia local da pasta em formato
                                    ZIP
                                </p>
                            </div>
                        </div>
                        <Button
                            @click="downloadFolderManager(folder)"
                            variant="primary"
                            class="w-full items-center justify-center sm:w-auto"
                        >
                            <DownloadIcon class="size-4 mr-2" />
                            Baixar
                        </Button>
                    </div>
                </div>
            </div>

            <!-- Ações -->
            <div
                class="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3"
            >
                <Button
                    variant="secondary"
                    @click="closeModal"
                    class="shadow-none"
                    :disabled="form.processing"
                >
                    Cancelar
                </Button>
                <Button
                    variant="danger"
                    @click="deleteFolderManager(folder.id)"
                >
                    Excluir Pasta
                </Button>
            </div>
        </div>
    </Modal>
</template>
