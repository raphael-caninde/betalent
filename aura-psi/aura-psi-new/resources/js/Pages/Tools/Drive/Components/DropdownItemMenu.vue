<script setup>
import {
    DotsVerticalIcon,
    PencilIcon,
    TrashIcon,
    EyeIcon,
    DownloadIcon,
    ArchiveIcon,
} from "@heroicons/vue/outline";
import { useDropdownManager } from "../composables/useDropdownManager";
import { onUnmounted, nextTick, ref, computed } from "vue";
import { useModalManager } from "../composables/useModalManager";
import { router } from "@inertiajs/vue3";
import { useFileManager } from "../composables/File/fileManager";
import { useFolderManager } from "../composables/Folder/folderManager";

const props = defineProps({
    item: {
        type: Object,
        required: true,
    },
    triggerClass: {
        type: String,
        default:
            "p-1.5 rounded-lg bg-white dark:bg-dark-eval-1 border border-slate-200/50 dark:border-slate-600/50 transition-all duration-200 hover:bg-gray-100 dark:hover:bg-dark-eval-3",
    },
    position: {
        type: String,
        default: "bottom-right", // 'bottom-right', 'bottom-left', 'top-right', 'top-left'
    },
});

const emit = defineEmits(["item-action"]);

const { openModal } = useModalManager();
const { downloadFileManager } = useFileManager();
const { downloadFolderManager } = useFolderManager();

// Gerenciamento do dropdown - ID mais único incluindo timestamp
const dropdownId = `dropdown-${props.item.id}-${Date.now()}-${Math.random()
    .toString(36)
    .substr(2, 9)}`;
const {
    registerDropdown,
    unregisterDropdown,
    toggleDropdown,
    isDropdownOpen,
    cleanupOrphanDropdowns,
} = useDropdownManager();
const dropdownRef = ref(null);

// Registra o dropdown
registerDropdown(dropdownId);

// Estado reativo do dropdown
const isOpen = computed(() => isDropdownOpen(dropdownId));
const dropdownPosition = ref({ top: "0px", left: "0px" });

// Handler para ações do dropdown
const handleAction = (action, itemType) => {
    // Emite o evento para o componente pai
    emit("item-action", { action, item: props.item });

    // Executa ações locais se necessário
    if (itemType === "file") {
        switch (action) {
            case "preview":
                router.get(route("tool.drive.get.file", props.item));
                break;
            // case 'archive':
            //     archiveFile(props.item)
            //     break
            case "rename":
                openModal("renameFile", props.item);
                break;
            case "download":
                downloadFileManager(props.item);
                break;
            case "delete":
                openModal("deleteFile", props.item);
                break;
        }
    }

    if (itemType === "folder") {
        switch (action) {
            case "rename":
                openModal("renameFolder", props.item);
                break;
            // case 'archive':
            //     archiveFolderManager(props.item)
            //     break
            case "download":
                downloadFolderManager(props.item);
                break;
            case "delete":
                openModal("deleteFolder", props.item);
                break;
        }
    }

    // Fecha o dropdown após a ação
    toggleDropdown(dropdownId);
};

// Calcula a posição do dropdown baseado na prop position
const calculatePosition = (triggerRect) => {
    const menuWidth = 192; // w-48 = 192px
    const menuHeight = 200; // altura estimada do menu
    const offset = 8;

    let top, left;

    switch (props.position) {
        case "bottom-left":
            top = triggerRect.bottom + offset;
            left = triggerRect.left;
            break;
        case "top-right":
            top = triggerRect.top - menuHeight - offset;
            left = triggerRect.right - menuWidth;
            break;
        case "top-left":
            top = triggerRect.top - menuHeight - offset;
            left = triggerRect.left;
            break;
        case "bottom-right":
        default:
            top = triggerRect.bottom + offset;
            left = triggerRect.right - menuWidth;
            break;
    }

    // Ajustes para não sair da viewport
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    // Ajuste horizontal
    if (left < 10) left = 10;
    if (left + menuWidth > viewportWidth - 10)
        left = viewportWidth - menuWidth - 10;

    // Ajuste vertical
    if (top < 10) top = 10;
    if (top + menuHeight > viewportHeight - 10)
        top = viewportHeight - menuHeight - 10;

    return { top: `${top}px`, left: `${left}px` };
};

// Handler para toggle do dropdown
const handleDropdownToggle = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isOpen.value) {
        // Calcular posição antes de abrir
        await nextTick();
        const rect = event.currentTarget.getBoundingClientRect();
        dropdownPosition.value = calculatePosition(rect);
    }

    toggleDropdown(dropdownId);
};

// Cleanup ao desmontar
onUnmounted(() => {
    // Remove o dropdown do registro
    unregisterDropdown(dropdownId);
    // Limpa dropdowns órfãos
    cleanupOrphanDropdowns();
});
</script>

<template>
    <div class="relative inline-block" @click.stop>
        <!-- Trigger Button -->
        <button
            @click="handleDropdownToggle"
            :class="[triggerClass, { 'bg-transparent': isOpen }]"
            title="Mais opções"
        >
            <slot name="trigger">
                <DotsVerticalIcon
                    class="size-4 text-slate-600 dark:text-slate-400"
                />
            </slot>
        </button>

        <!-- Dropdown Menu (teleportado para o body) -->
        <teleport to="body">
            <!-- Overlay -->
            <div
                v-if="isOpen"
                class="fixed inset-0 z-40"
                @click="toggleDropdown(dropdownId)"
            ></div>

            <!-- Menu -->
            <transition
                enter-active-class="transition ease-out duration-200"
                enter-from-class="transform opacity-0 scale-95"
                enter-to-class="transform opacity-100 scale-100"
                leave-active-class="transition ease-in duration-100"
                leave-from-class="transform opacity-100 scale-100"
                leave-to-class="transform opacity-0 scale-95"
            >
                <div
                    v-show="isOpen"
                    ref="dropdownRef"
                    class="fixed z-50 w-48 bg-white dark:bg-dark-eval-1 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg py-1"
                    :style="dropdownPosition"
                    @click.stop
                >
                    <!-- Slot para conteúdo customizado -->
                    <slot
                        name="content"
                        :item="item"
                        :handleAction="handleAction"
                    >
                        <!-- Visualizar (apenas para arquivos) -->
                        <button
                            v-if="item?.type === 'file' && item.is_platform"
                            @click="handleAction('preview', item.type)"
                            class="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-eval-3 transition-colors duration-150"
                        >
                            <EyeIcon class="size-4" />
                            Visualizar
                        </button>

                        <!-- Renomear -->
                        <!-- <button @click="handleAction('archive', item.type)"
                            class="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-eval-3 transition-colors duration-150">
                            <ArchiveIcon class="size-4" />
                            Arquivar
                        </button> -->

                        <!-- Renomear -->
                        <button
                            @click="handleAction('rename', item.type)"
                            class="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-eval-3 transition-colors duration-150"
                        >
                            <PencilIcon class="size-4" />
                            Renomear
                        </button>

                        <!-- Baixar -->
                        <button
                            @click="handleAction('download', item.type)"
                            class="flex items-center gap-3 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-eval-3 transition-colors duration-150"
                        >
                            <DownloadIcon class="size-4" />
                            {{
                                item.type === "folder"
                                    ? "Baixar pasta (ZIP)"
                                    : "Baixar"
                            }}
                        </button>

                        <!-- Excluir -->
                        <button
                            @click="handleAction('delete', item.type)"
                            class="flex items-center gap-3 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-150"
                        >
                            <TrashIcon class="size-4" />
                            Excluir
                        </button>
                    </slot>
                </div>
            </transition>
        </teleport>
    </div>
</template>
