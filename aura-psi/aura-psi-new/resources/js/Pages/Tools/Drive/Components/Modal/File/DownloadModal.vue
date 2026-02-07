<script setup>
import Modal from "@/Components/Modal.vue";
import Button from "@/Components/Button.vue";
import { XIcon, ExclamationIcon, DownloadIcon } from "@heroicons/vue/outline";
import { useFileManager } from "../../../composables/File/fileManager";

const { downloadFileManager } = useFileManager();

const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    file: {
        type: Object,
        default: null,
    },
});

const emit = defineEmits(["close"]);

const closeModal = () => {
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
                    <div
                        class="p-3 bg-aura_blue-main dark:bg-aura_blue-dark rounded-lg"
                    >
                        <DownloadIcon class="size-6 text-white" />
                    </div>
                    <div>
                        <h3
                            class="font-semibold text-lg text-slate-900 dark:text-slate-100"
                        >
                            Baixar Arquivo
                        </h3>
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
                        Arquivos enviados não podem ser editados. Apenas
                        download estão disponíveis.
                    </p>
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
                >
                    Cancelar
                </Button>

                <Button
                    @click="downloadFileManager(file)"
                    variant="primary"
                    class="w-full items-center justify-center sm:w-auto"
                >
                    <DownloadIcon class="size-4 mr-2" />
                    Baixar
                </Button>
            </div>
        </div>
    </Modal>
</template>
