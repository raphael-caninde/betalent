<script setup>
import { watch } from "vue";
import { useForm, usePage } from "@inertiajs/vue3";
import Modal from "@/Components/Modal.vue";
import Button from "@/Components/Button.vue";
import { XIcon, PencilIcon } from "@heroicons/vue/outline";
import { FolderIcon } from "@heroicons/vue/solid";
import Input from "@/Components/FormComponentes/Input.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import { useFolderManager } from "../../../composables/Folder/folderManager";
import { computed } from "vue";

const { isLoading, renameFolderManager } = useFolderManager();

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
    name: props.folder?.name || "",
});

// Watch para atualizar o nome quando a pasta mudar
watch(
    () => props.folder,
    (newFolder) => {
        if (newFolder) {
            form.name = newFolder.name;
        }
    },
    { immediate: true }
);

// Watch para limpar quando o modal fechar
watch(
    () => props.show,
    (show) => {
        if (show && props.folder) {
            form.name = props.folder.name;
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

        // Call the rename function from composable
        renameFolderManager(props.folder, form.name.trim());
    } catch (error) {
        // Handle error - you might want to show it in the form
        form.setError("name", error.message || "Erro ao renomear arquivo");
    } finally {
        form.processing = false;
    }
};

const getFolderInfo = () => {
    if (!props.folder) return null;

    const info = [];
    if (props.folder.items_count !== undefined) {
        info.push(`${props.folder.items_count} itens`);
    }
    if (props.folder.size) {
        info.push(props.folder.size);
    }

    return info.length > 0 ? info.join(" • ") : null;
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
                            Renomear Pasta
                        </h3>
                        <p class="text-sm text-slate-500 dark:text-slate-400">
                            Digite o novo nome para a pasta.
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

            <!-- Current Folder Context -->
            <div
                class="mt-4 flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
            >
                <FolderIcon class="size-4 text-gray-500 dark:text-gray-400" />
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

            <!-- Informações da pasta -->
            <div
                v-if="getFolderInfo()"
                class="mt-4 flex items-center gap-2 px-3 py-2 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800"
            >
                <FolderIcon class="size-4 text-amber-600 dark:text-amber-400" />
                <span class="text-sm text-amber-700 dark:text-amber-300">
                    {{ getFolderInfo() }}
                </span>
            </div>

            <!-- Conteúdo Principal -->
            <div class="mt-6 space-y-3">
                <Label for="folderName">Nome da pasta</Label>

                <!-- Input com ícone integrado -->
                <div class="relative">
                    <InputIconWrapper>
                        <template #icon>
                            <FolderIcon class="size-5 text-amber-500" />
                        </template>
                        <Input
                            withIcon
                            id="folderName"
                            v-model="form.name"
                            type="text"
                            placeholder="Ex: Projetos de 2025"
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
                    Escolha um novo nome para a pasta. Evite caracteres
                    especiais.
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
                    :disabled="form.processing && isLoading"
                    :class="{ 'opacity-25 cursor-not-allowed': isLoading }"
                >
                    Renomear Pasta
                </Button>
            </div>
        </div>
    </Modal>
</template>
