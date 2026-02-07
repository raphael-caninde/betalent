<script setup>
import { ref, computed, watch, onMounted } from "vue";
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import AddItemModal from "./Components/Modal/AddItemModal.vue";
import CreateFolderModal from "./Components/Modal/Folder/CreateFolderModal.vue";
import CreateFileModal from "./Components/Modal/File/CreateFileModal.vue";
import UploadFileModal from "./Components/Modal/File/UploadFileModal.vue";
import NotificationCard from "@/Components/NotificationCard.vue";
import {
    PlusIcon,
    LockClosedIcon,
    CogIcon,
    SearchIcon,
    ViewGridIcon,
    ViewListIcon,
} from "@heroicons/vue/outline";
import { useNotifications } from "@/utils/notifications";
import { FolderIcon } from "@heroicons/vue/solid";
import FilesList from "./Components/Lists/FilesList.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";

// Composables e Store
import { useDriveAccessManager } from "./composables/Access/driveAccessManager";
import { useDriveStore } from "./store/driveStore";
import { useModalManager } from "./composables/useModalManager";
import { useDragAndDrop } from "./composables/useDragAndDrop";
import { useFileIcons } from "./composables/File/useFileIcons";
import { resetTableScroll } from "./utils/scrollUtils";
import RenameFileModal from "./Components/Modal/File/RenameFileModal.vue";
import DeleteFileModal from "./Components/Modal/File/DeleteFileModal.vue";
import RenameFolderModal from "./Components/Modal/Folder/RenameFolderModal.vue";
import DeleteFolderModal from "./Components/Modal/Folder/DeleteFolderModal.vue";
import { router } from "@inertiajs/vue3";

const props = defineProps({
    items: {
        type: Array,
        default: () => [],
    },
    currentFolder: Object,
    breadcrumb: Array,
    isAtRoot: Boolean,
});

const searchQuery = ref("");

const { lockAccess } = useDriveAccessManager();

// --- SISTEMA DE NOTIFICAÇÕES ---
const { notifications, removeNotification, showNotification } =
    useNotifications();

// --- STORE E COMPOSABLES ---
const driveStore = useDriveStore();
const { modals, selectedItem, openModal, closeModal } = useModalManager();
const { isDragging, draggedItem } = useDragAndDrop();
const { getFileIcon, getFileIconClass } = useFileIcons();

// --- REFERÊNCIAS ---
const filesListRef = ref(null);

// --- WATCHERS ---
// Watch para resetar scroll quando pesquisar
watch(searchQuery, () => {
    resetTableScroll(driveStore.viewMode);
});

// --- HANDLERS DE AÇÕES ---
const handleCreateFolder = () => openModal("createFolder");
const handleCreateFile = () => openModal("createFile");
const handleUploadFile = () => openModal("uploadFile");

const handleNotification = (notification) => {
    showNotification(
        notification.title,
        notification.message,
        notification.type
    );
};

const isInSubfolder = computed(() => props.breadcrumb.length > 0);
const hasItems = computed(() => props.items.length > 0);
const hasFilteredItems = computed(() => filteredItems.value.length > 0);

const filteredItems = computed(() => {
    if (!searchQuery.value.trim()) return props.items;
    const q = searchQuery.value.toLowerCase();
    return props.items.filter((item) => item.name.toLowerCase().includes(q));
});

const searchContext = computed(() => {
    if (!searchQuery.value.trim()) return null;
    return {
        query: searchQuery.value,
        totalResults: filteredItems.value.length,
        currentFolder: props.currentFolder?.name ?? "Documentos",
        isInSubfolder: !!props.currentFolder,
        hasResults: filteredItems.value.length > 0,
    };
});

const searchPlaceholder = computed(() =>
    props.currentFolder?.name
        ? `Buscar em ${props.currentFolder.name}...`
        : "Procure por documentos"
);

const hasActiveSearch = computed(() => searchQuery.value.trim().length > 0);

const searchInAllDocuments = () => router.get(route("tool.drive.index"));
</script>

<template>
    <AuthenticatedLayout title="Documentos">
        <!-- Header -->
        <template #header>
            <div
                class="max-w-6xl mx-auto flex flex-row items-center justify-between"
            >
                <h2
                    class="text-xl font-semibold leading-tight text-gray-900 dark:text-gray-100"
                >
                    Meus Documentos
                </h2>
                <div class="flex items-center gap-4 w-auto">
                    <div class="flex items-center gap-2">
                        <Button
                            @click="lockAccess"
                            variant="secondary"
                            class="shadow-none"
                            iconOnly
                        >
                            <LockClosedIcon class="size-5" />
                        </Button>

                        <Button
                            variant="primary"
                            class="shrink-0"
                            @click="openModal('add')"
                            iconOnly
                        >
                            <PlusIcon class="size-5" />
                        </Button>
                    </div>
                </div>
            </div>
        </template>

        <div class="max-w-6xl mx-auto space-y-4">
            <!-- Search Bar -->
            <div v-if="hasItems" class="space-y-4">
                <div
                    class="w-full flex flex-row items-center justify-between gap-2"
                >
                    <div class="flex-1 w-full sm:max-w-xl relative">
                        <InputIconWrapper>
                            <template #icon>
                                <SearchIcon
                                    aria-hidden="true"
                                    class="size-4 dark:text-gray-400"
                                />
                            </template>
                            <Input
                                withIcon
                                id="document_search"
                                v-model="searchQuery"
                                type="text"
                                shadow="none"
                                class="rounded-xl w-full bg-transparent dark:bg-transparent pr-10"
                                :placeholder="searchPlaceholder"
                                required
                            />
                        </InputIconWrapper>

                        <!-- Botão para limpar busca -->
                        <button
                            v-if="hasActiveSearch"
                            @click="searchQuery = ''"
                            class="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
                            title="Limpar busca"
                        >
                            <svg
                                class="size-4"
                                fill="currentColor"
                                viewBox="0 0 20 20"
                            >
                                <path
                                    fill-rule="evenodd"
                                    d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                                    clip-rule="evenodd"
                                />
                            </svg>
                        </button>
                    </div>

                    <!-- View Toggle Tabs -->
                    <div
                        class="flex items-center border-b border-gray-200 dark:border-gray-700"
                    >
                        <button
                            @click="driveStore.setViewMode('grid')"
                            :class="[
                                'flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors duration-200',
                                driveStore.viewMode === 'grid'
                                    ? 'text-indigo-600 dark:text-indigo-400 border-indigo-600 dark:border-indigo-400'
                                    : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600',
                            ]"
                        >
                            <ViewGridIcon class="size-4" />
                        </button>
                        <button
                            @click="driveStore.setViewMode('list')"
                            :class="[
                                'flex items-center gap-2 px-4 py-2 text-sm font-medium border-b-2 transition-colors duration-200',
                                driveStore.viewMode === 'list'
                                    ? 'text-indigo-600 dark:text-indigo-400 border-indigo-600 dark:border-indigo-400'
                                    : 'text-gray-500 dark:text-gray-400 border-transparent hover:text-gray-700 dark:hover:text-gray-300 hover:border-gray-300 dark:hover:border-gray-600',
                            ]"
                        >
                            <ViewListIcon class="size-4" />
                        </button>
                    </div>
                </div>

                <!-- Search Results Info -->
                <div v-if="searchContext" class="space-y-2">
                    <p class="text-sm text-gray-600 dark:text-gray-400">
                        <span v-if="searchContext.totalResults > 0">
                            {{ searchContext.totalResults }} resultado{{
                                searchContext.totalResults !== 1 ? "s" : ""
                            }}
                            para
                            <span
                                class="text-indigo-600 font-semibold dark:text-indigo-400"
                                >"{{ searchContext.query }}"</span
                            >
                            <span v-if="searchContext.isInSubfolder">
                                em
                                <span class="font-medium">{{
                                    searchContext.currentFolder
                                }}</span>
                            </span>
                        </span>
                        <span v-else>
                            Nenhum resultado para
                            <span
                                class="text-indigo-600 font-semibold dark:text-indigo-400"
                                >"{{ searchContext.query }}"</span
                            >
                            <span v-if="searchContext.isInSubfolder">
                                em
                                <span class="font-medium">{{
                                    searchContext.currentFolder
                                }}</span>
                            </span>
                        </span>
                    </p>
                </div>
            </div>

            <!-- Global Breadcrumb Navigation -->
            <div
                class="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400"
            >
                <!-- Documentos (Raiz) -->
                <button
                    @click="router.get(route('tool.drive.index'))"
                    :class="[
                        'transition-colors',
                        props.isAtRoot
                            ? 'text-gray-900 dark:text-gray-100 font-medium cursor-default'
                            : 'hover:text-indigo-600 dark:hover:text-indigo-400',
                    ]"
                >
                    Documentos
                </button>

                <template
                    v-for="(pathItem, pathIndex) in props.breadcrumb"
                    :key="pathItem.id ?? 'root'"
                >
                    <span class="text-gray-400">/</span>

                    <button
                        v-if="pathIndex < props.breadcrumb.length - 1"
                        @click="
                            router.get(
                                pathItem.id
                                    ? route(
                                          'tool.drive.folder.content',
                                          pathItem.id
                                      )
                                    : route('tool.drive.index')
                            )
                        "
                        class="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                    >
                        {{ pathItem.name }}
                    </button>

                    <span
                        v-else
                        class="text-gray-900 dark:text-gray-100 font-medium"
                    >
                        {{ pathItem.name }}
                    </span>
                </template>
            </div>

            <div v-if="!hasItems" class="text-center py-16">
                <div
                    class="inline-block p-5 bg-slate-100 dark:bg-slate-800 rounded-full"
                >
                    <FolderIcon class="size-12 text-slate-400" />
                </div>
                <h3
                    class="mt-4 text-lg font-medium text-slate-900 dark:text-slate-100"
                >
                    Sua pasta de documentos está vazia
                </h3>
                <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Comece adicionando uma nova pasta ou fazendo o upload de um
                    arquivo.
                </p>
                <div class="mt-6">
                    <Button variant="primary" @click="openModal('add')">
                        <PlusIcon class="size-5 mr-1.5" />
                        Adicionar meu primeiro item
                    </Button>
                </div>
            </div>

            <div v-else>
                <div v-if="hasFilteredItems">
                    <FilesList
                        :items="filteredItems"
                        :view-mode="driveStore.viewMode"
                        ref="filesListRef"
                    />
                </div>

                <div v-else class="text-center py-8">
                    <div
                        class="inline-block p-4 bg-slate-100 dark:bg-slate-800 rounded-full"
                    >
                        <svg
                            class="size-8 text-slate-400"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                        >
                            <path
                                fill-rule="evenodd"
                                d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z"
                                clip-rule="evenodd"
                            />
                        </svg>
                    </div>
                    <h3
                        class="mt-4 text-lg font-medium text-slate-900 dark:text-slate-100"
                    >
                        {{
                            hasActiveSearch
                                ? "Nenhum resultado encontrado"
                                : "Pasta vazia"
                        }}
                    </h3>
                    <p class="mt-1 text-sm text-slate-500 dark:text-slate-400">
                        <span v-if="hasActiveSearch">
                            Não encontramos nenhum arquivo com o termo "{{
                                searchQuery
                            }}"
                            <span v-if="isInSubfolder"> na pasta atual </span>
                        </span>
                        <span v-else>
                            Esta pasta não contém nenhum arquivo ou subpasta
                        </span>
                    </p>

                    <!-- Sugestão para buscar em toda a estrutura -->
                    <div v-if="hasActiveSearch && isInSubfolder" class="mt-4">
                        <button
                            @click="searchInAllDocuments()"
                            class="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300 font-medium"
                        >
                            Buscar em todos os documentos
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Modals -->
        <AddItemModal
            :show="modals.add"
            @close="closeModal('add')"
            @create-folder="handleCreateFolder"
            @create-file="handleCreateFile"
            @upload-file="handleUploadFile"
        />

        <CreateFolderModal
            :show="modals.createFolder"
            @close="closeModal('createFolder', { returnToAdd: true })"
        />
        <CreateFileModal
            :show="modals.createFile"
            @close="closeModal('createFile', { returnToAdd: true })"
        />

        <!-- Modal para renomear arquivo -->
        <RenameFileModal
            :show="modals.renameFile"
            :file="selectedItem"
            @close="closeModal('renameFile')"
        />
        <RenameFolderModal
            :show="modals.renameFolder"
            :folder="selectedItem"
            @close="closeModal('renameFolder')"
        />

        <UploadFileModal
            :show="modals.uploadFile"
            @close="closeModal('uploadFile', { returnToAdd: true })"
            @show-notification="handleNotification"
        />

        <!-- Modal para excluir arquivo -->
        <DeleteFileModal
            :show="modals.deleteFile"
            :file="selectedItem"
            @close="closeModal('deleteFile')"
        />
        <DeleteFolderModal
            :show="modals.deleteFolder"
            :folder="selectedItem"
            @close="closeModal('deleteFolder')"
        />

        <!-- Feedback visual de drag and drop -->
        <div
            v-if="isDragging && draggedItem"
            class="fixed top-4 left-4 z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg px-4 py-2 flex items-center gap-3 pointer-events-none"
        >
            <component
                :is="getFileIcon(draggedItem)"
                :class="['size-5', getFileIconClass(draggedItem)]"
            />
            <span class="text-sm font-medium text-gray-900 dark:text-gray-100">
                Movendo "{{ draggedItem.name }}"
            </span>
        </div>

        <!-- Notificações -->
        <div class="fixed top-4 right-4 z-50 space-y-2">
            <NotificationCard
                v-for="notification in notifications"
                :key="notification.id"
                :notification="notification"
                @remove="removeNotification(notification.id)"
            />
        </div>
    </AuthenticatedLayout>
</template>
