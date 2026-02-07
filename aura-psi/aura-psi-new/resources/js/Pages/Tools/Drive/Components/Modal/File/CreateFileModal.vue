<script setup>
import { computed, ref } from "vue";
import Modal from "@/Components/Modal.vue";
import Button from "@/Components/Button.vue";
import { XIcon, DocumentAddIcon } from "@heroicons/vue/outline";
import { FolderIcon } from "@heroicons/vue/solid";
import { DocumentTextIcon } from "@heroicons/vue/solid";
import { useFileManager } from "../../../composables/File/fileManager";
import { useForm, usePage } from "@inertiajs/vue3";
import Label from "@/Components/FormComponentes/Label.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import LoadingAnimator from "@/Components/LoadingCard.vue";

import { Editor, EditorContent } from "@tiptap/vue-3";
import StarterKit from "@tiptap/starter-kit";
import { onBeforeUnmount } from "vue";
import { watch } from "vue";

const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["close", "create"]);
const { isLoading, createFileManager } = useFileManager();
const editor = ref(null);

watch(
    () => props.show,
    (val) => {
        if (val && !editor.value) {
            editor.value = new Editor({
                content: "",
                extensions: [StarterKit],
                onUpdate: ({ editor }) => {
                    form.content = editor.getHTML();
                },
            });
        }
    }
);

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

const form = useForm({
    file_name: "nova-anotacao",
    content: editor.value?.getHTML() || "",
    folder_id: currentFolderContext.value.currentFolderId,
});

const closeModal = () => {
    if (editor.value) {
        editor.value.destroy();
        editor.value = null;
    }
    form.reset();
    emit("close");
};

onBeforeUnmount(() => {
    if (editor.value) {
        editor.value.destroy();
    }
});

const handleSubmit = () => {
    if (editor.value) {
        form.content = editor.value.getHTML();
    }
    createFileManager(form);
};
</script>

<template>
    <Modal :show="show" max-width="lg" @close="closeModal">
        <div class="p-6 flex flex-col">
            <div class="flex items-center justify-between pb-4">
                <div class="flex items-center justify-start gap-4">
                    <div class="p-3 bg-slate-100 dark:bg-slate-800 rounded-lg">
                        <DocumentAddIcon
                            class="size-6 text-slate-600 dark:text-slate-300"
                        />
                    </div>
                    <div>
                        <h3
                            class="font-semibold text-lg text-slate-900 dark:text-slate-100"
                        >
                            Novo arquivo
                        </h3>
                        <p class="text-sm text-slate-500 dark:text-slate-400">
                            Crie uma nova anotação em branco.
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

            <div v-if="!isLoading">
                <!-- Current Folder Context -->
                <div
                    class="flex items-center mt-4 gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                >
                    <FolderIcon
                        class="size-4 text-amber-500 dark:text-amber-400"
                    />
                    <div class="flex flex-col">
                        <span class="text-sm text-gray-600 dark:text-gray-300">
                            Você está em:
                            <span
                                class="font-medium text-gray-900 dark:text-gray-100"
                            >
                                {{ currentFolderContext.folder.name }}
                            </span>
                        </span>
                        <span
                            v-if="!currentFolderContext.isRoot"
                            class="text-xs text-gray-500 dark:text-gray-400"
                        >
                            {{ currentFolderContext.path }}
                        </span>
                    </div>
                </div>

                <form @submit.prevent="handleSubmit" class="mt-4 space-y-4">
                    <EditorContent :editor="editor" class="hidden" />
                    <div class="space-y-3">
                        <Label for="fileName" value="Nome do arquivo" />
                        <Input
                            id="fileName"
                            class="w-full shadow-none"
                            v-model="form.file_name"
                            type="text"
                            placeholder="Ex: Ideias para o projeto..."
                            required
                        />
                    </div>

                    <div class="space-y-3">
                        <div
                            class="w-full p-3 flex items-center gap-4 text-left border border-slate-200 dark:border-slate-700 rounded-lg bg-slate-50 dark:bg-slate-800/50"
                        >
                            <div
                                class="flex-shrink-0 p-3 rounded-lg bg-blue-100 dark:bg-blue-900/30"
                            >
                                <DocumentTextIcon
                                    class="size-6 text-blue-500"
                                />
                            </div>
                            <div class="flex-1">
                                <p
                                    class="font-semibold text-slate-800 dark:text-slate-200"
                                >
                                    {{ form.file_name + "." + "docx" }}
                                </p>
                                <p
                                    class="text-sm text-slate-500 dark:text-slate-400"
                                >
                                    Arquivo de anotação padrão (.docx)
                                </p>
                            </div>
                        </div>
                    </div>

                    <div
                        class="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3"
                    >
                        <Button
                            variant="secondary"
                            type="button"
                            @click="closeModal"
                            class="shadow-none"
                            >Cancelar</Button
                        >
                        <Button
                            variant="primary"
                            type="submit"
                            :disabled="!form.file_name.trim()"
                        >
                            Criar
                        </Button>
                    </div>
                </form>
            </div>

            <LoadingAnimator v-else :is-loading="isLoading" />
        </div>
    </Modal>
</template>
