<script setup>
import Modal from "@/Components/Modal.vue";
import Button from "@/Components/Button.vue";
import { XIcon, FolderAddIcon } from "@heroicons/vue/outline";
import { FolderIcon } from "@heroicons/vue/solid";
import Input from "@/Components/FormComponentes/Input.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import LoadingAnimator from "@/Components/LoadingCard.vue";
import { useFolderManager } from "../../../composables/Folder/folderManager";
import { useForm } from "@inertiajs/vue3";
import { usePage } from "@inertiajs/vue3";
import { computed } from "vue";

const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["close", "create"]);
const { isLoading, createFolderManager } = useFolderManager();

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
    name: "",
    parentId: currentFolderContext.value.currentFolderId,
});

const closeModal = () => {
    form.reset();
    emit("close");
};

// // --- HANDLERS DE CRIAÇÃO E UPLOAD ---
// const onFolderCreate = (folderName) => {
//     try {
//         // Tenta usar a função do store primeiro
//         if (typeof driveStore.createFolder === 'function') {
//             const newFolder = driveStore.createFolder(folderName)
//         } else {
//             // Fallback: implementação inline
//             console.warn('Função createFolder não encontrada no store, usando implementação inline')

//             const existingItem = driveStore.currentItems.find(
//                 item => item.name.toLowerCase() === folderName.toLowerCase()
//             )

//             if (existingItem) {
//                 throw new Error(`Já existe um item com o nome "${folderName}" nesta pasta`)
//             }

//             const newFolder = {
//                 id: Date.now(),
//                 type: 'folder',
//                 name: folderName,
//                 lastModified: 'agora',
//                 itemCount: 0,
//                 items: []
//             }

//             // Se estamos na raiz, adiciona ao rootItems
//             if (driveStore.currentPath.length === 0) {
//                 driveStore.rootItems.push(newFolder)
//                 driveStore.currentItems = [...driveStore.rootItems]
//             } else {
//                 // Navega até a pasta atual e adiciona a nova pasta
//                 let targetItems = driveStore.rootItems

//                 for (const pathItem of driveStore.currentPath) {
//                     const folder = targetItems.find(item => item.id === pathItem.id && item.type === 'folder')
//                     if (folder) {
//                         targetItems = folder.items
//                     }
//                 }

//                 targetItems.push(newFolder)
//                 driveStore.currentItems = [...targetItems]
//             }
//         }

//         // Mostra notificação de sucesso
//         showNotification(
//             'Pasta criada com sucesso!',
//             `A pasta "${folderName}" foi criada em ${driveStore.currentFolderContext.name}`,
//             'success'
//         )

//         closeModal('createFolder', { clearSelection: false }) // Não retorna ao AddModal após sucesso
//     } catch (error) {
//         // Mostra notificação de erro específica
//         const errorMessage = error.message || 'Ocorreu um erro ao tentar criar a pasta. Tente novamente.'
//         showNotification(
//             'Erro ao criar pasta',
//             errorMessage,
//             'error'
//         )
//         console.error('Erro ao criar pasta:', error)

//         // Não fecha o modal em caso de erro para permitir correção
//     }
// }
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
                        <FolderAddIcon
                            class="size-6 text-slate-600 dark:text-slate-300"
                        />
                    </div>

                    <div>
                        <h3
                            class="font-semibold text-lg text-slate-900 dark:text-slate-100"
                        >
                            Criar Nova Pasta
                        </h3>
                        <p class="text-sm text-slate-500 dark:text-slate-400">
                            Organize seus arquivos e anotações.
                        </p>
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

                <form
                    @submit.prevent="createFolderManager(form)"
                    class="mt-4 space-y-4"
                >
                    <div class="space-y-3">
                        <Label for="folderName" value="Nome da pasta" />

                        <!-- Input com ícone integrado -->
                        <div class="relative">
                            <InputIconWrapper>
                                <template #icon>
                                    <FolderIcon class="size-5 text-slate-400" />
                                </template>
                                <Input
                                    withIcon
                                    id="folderName"
                                    v-model="form.name"
                                    type="text"
                                    placeholder="Ex: Projetos de 2025"
                                    class="w-full shadow-none"
                                    required
                                />
                            </InputIconWrapper>
                        </div>
                        <p
                            class="text-xs text-slate-500 dark:text-slate-400 pl-1"
                        >
                            Dê um nome à sua nova pasta para começar a
                            organizar.
                        </p>
                    </div>

                    <div
                        class="mt-8 pt-6 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3"
                    >
                        <Button
                            variant="secondary"
                            type="button"
                            @click="closeModal"
                            class="shadow-none"
                        >
                            Cancelar
                        </Button>
                        <Button
                            variant="primary"
                            type="submit"
                            :disabled="!form.name.trim()"
                        >
                            Criar Pasta
                        </Button>
                    </div>
                </form>
            </div>

            <LoadingAnimator v-else :is-loading="isLoading" />
        </div>
    </Modal>
</template>
