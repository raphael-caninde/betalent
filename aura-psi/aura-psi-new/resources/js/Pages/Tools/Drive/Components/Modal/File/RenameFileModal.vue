<script setup>
import { ref, watch } from "vue";
import { useForm, usePage } from "@inertiajs/vue3";
import Modal from "@/Components/Modal.vue";
import Button from "@/Components/Button.vue";
import { XIcon, PencilIcon } from "@heroicons/vue/outline";
import { FolderIcon } from "@heroicons/vue/solid";
import Input from "@/Components/FormComponentes/Input.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import { useFileIcons } from "../../../composables/File/useFileIcons";
import { useFileManager } from "../../../composables/File/fileManager";
import { storeToRefs } from "pinia";
import { useDriveStore } from "../../../store/driveStore";
import LoadingAnimator from "@/Components/LoadingCard.vue";
import { useNotifications } from "@/utils/notifications";
import { computed } from "vue";

const { getFileIcon, getFileIconClass } = useFileIcons();
const { isLoading, renameFileManager } = useFileManager();
const { showError, showSuccess } = useNotifications();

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

const emit = defineEmits(["close", "renamed"]);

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

// Form
const form = useForm({
    name: props.file?.name || "",
});

// Watch para atualizar o nome quando o arquivo mudar
watch(
    () => props.file,
    (newFile) => {
        if (newFile) {
            form.name = newFile.name;
        }
    },
    { immediate: true }
);

// Watch para limpar quando o modal fechar
watch(
    () => props.show,
    (show) => {
        if (show && props.file) {
            form.name = props.file.name;
            form.clearErrors();
        }
    }
);

const closeModal = () => {
    form.reset();
    form.clearErrors();
    emit("close");
};

const handleSubmit = () => {
    if (!form.name.trim()) {
        return;
    }

    try {
        form.processing = true;

        let newName = form.name.trim();

        // 🔹 Substitui espaços por "-"
        newName = newName.replace(/\s+/g, "-");

        // 🔹 Pega extensão original do arquivo
        const originalName = props.file?.name || "";
        const originalExt = originalName.includes(".")
            ? originalName.split(".").pop()
            : null;

        // 🔹 Se o usuário não digitou uma extensão, mantém a original
        if (!newName.includes(".") && originalExt) {
            newName = `${newName}.${originalExt}`;
        }

        // Call the rename function from composable
        renameFileManager(newName);
        emit("renamed", newName);
    } catch (error) {
        form.processing = false;
        showError("Erro ao renomear arquivo", error.message);
    } finally {
        form.processing = false;
    }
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
                    <div class="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <PencilIcon
                            class="size-6 text-slate-600 dark:text-slate-300"
                        />
                    </div>
                    <div>
                        <h3
                            class="font-semibold text-lg text-slate-900 dark:text-slate-100"
                        >
                            Renomear Arquivo
                        </h3>
                        <p class="text-sm text-slate-500 dark:text-slate-400">
                            Digite o novo nome para o arquivo.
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

            <div v-if="!form.processing">
                <!-- Current Folder Context -->
                <div
                    class="mt-4 flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                >
                    <FolderIcon
                        class="size-4 text-gray-500 dark:text-gray-400"
                    />
                    <div class="flex flex-col">
                        <span class="text-sm text-gray-600 dark:text-gray-300">
                            Localização:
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

                <!-- Conteúdo Principal -->
                <div class="mt-6 space-y-3">
                    <Label for="fileName">Nome do arquivo</Label>

                    <!-- Input com ícone integrado -->
                    <div class="relative">
                        <InputIconWrapper>
                            <template #icon>
                                <component
                                    :is="getFileIcon(file)"
                                    :class="['size-5', getFileIconClass(file)]"
                                />
                            </template>
                            <Input
                                withIcon
                                id="fileName"
                                v-model="form.name"
                                type="text"
                                placeholder="Ex: documento-importante.pdf"
                                class="w-full"
                                :error="form.errors.name"
                                @keyup.enter="handleSubmit"
                            />
                        </InputIconWrapper>
                    </div>

                    <p
                        v-if="form.errors.name"
                        class="text-xs text-red-500 dark:text-red-400 pl-1"
                    >
                        {{ form.errors.name }}
                    </p>
                    <p
                        v-else
                        class="text-xs text-slate-500 dark:text-slate-400 pl-1"
                    >
                        Escolha um novo nome para o arquivo. Inclua a extensão
                        se necessário.
                    </p>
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
                        variant="primary"
                        @click="handleSubmit"
                        :disabled="!form.name.trim() || form.processing"
                        :loading="form.processing"
                    >
                        Renomear Arquivo
                    </Button>
                </div>
            </div>

            <LoadingAnimator v-else :is-loading="form.processing" />
        </div>
    </Modal>
</template>
