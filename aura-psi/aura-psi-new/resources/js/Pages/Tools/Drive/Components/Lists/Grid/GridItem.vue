<script setup>
import FolderPreviewCard from "../../PreviewCards/FolderPreviewCard.vue";
import TextDocumentPreviewCard from "../../PreviewCards/TextDocumentPreviewCard.vue";
import DropdownItemMenu from "../../DropdownItemMenu.vue";
import { FolderIcon } from "@heroicons/vue/solid";
import { useFileIcons } from "../../../composables/File/useFileIcons";
import { useDragAndDrop } from "../../../composables/useDragAndDrop";
import { getPreviewType } from "../../../utils/fileUtils";
import { router } from "@inertiajs/vue3";
import { useModalManager } from "../../../composables/useModalManager";
import { useTextTruncation } from "@/Composables/useTextTruncation";
import { computed } from "vue";

const { getFileIcon, getFileIconClass } = useFileIcons();
const {
    isDragging,
    dragOverFolder,
    startDrag,
    endDrag,
    allowDrop,
    dragEnter,
    dragLeave,
    drop,
    canDragItem, // CORREÇÃO: Importado para consistência
    canDropOnFolder,
} = useDragAndDrop();

const { openModal } = useModalManager();
const { truncateForCard } = useTextTruncation();

const props = defineProps({
    item: {
        type: Object,
        required: true,
    },
    viewMode: {
        type: String,
        default: "grid",
    },
});

const emit = defineEmits(["item-action"]);

// Handler para ações do dropdown
const handleItemAction = (actionData) => {
    emit("item-action", actionData);
};

// Handlers de drag and drop
const handleDragStart = (event) => {
    // CORREÇÃO: Usando a função do composable para consistência
    if (canDragItem(props.item)) {
        startDrag(event, props.item);
    } else {
        event.preventDefault();
    }
};

const handleDragEnd = (event) => {
    endDrag(event);
};

const handleDragOver = (event) => {
    if (canDropOnFolder(props.item)) {
        allowDrop(event, props.item);
    }
};

const handleDragEnter = (event) => {
    if (canDropOnFolder(props.item)) {
        dragEnter(event, props.item);
    }
};

const handleDragLeave = (event) => {
    if (canDropOnFolder(props.item)) {
        dragLeave(event, props.item);
    }
};

const handleDrop = (event) => {
    if (canDropOnFolder(props.item)) {
        drop(event, props.item);
    }
};

// Handler para prevenir clique durante drag
const handleClick = (event) => {
    if (props.item.type === "file") {
        event.preventDefault();
        event.stopPropagation();

        if (props.item.is_platform) {
            return router.get(route("tool.drive.get.file", props.item));
        }

        openModal("downloadFile", props.item);
    }
};

const displayName = computed(() => {
    let name = props.item.name;

    if (props.item.type === "file" && props.item.is_platform) {
        name = name.replace(/\.html$/i, ".docx");
    }

    // Usa um limite mais restritivo para cards (20 caracteres)
    return truncateForCard(name, 20);
});
</script>

<template>
    <div class="group relative border shadow-sm border-slate-200 dark:border-slate-700 rounded-xl hover:shadow-lg hover:border-indigo-500 dark:hover:border-indigo-500 transition-all duration-200 cursor-pointer flex flex-col overflow-hidden aspect-[4/3]"
        :class="{
            'opacity-50 scale-95': isDragging && item.type === 'file',
            'ring-2 ring-indigo-500 ring-opacity-50 bg-indigo-50 dark:bg-indigo-900/20':
                dragOverFolder && dragOverFolder.id === item.id,
            'cursor-grab': canDragItem(item),
            'cursor-grabbing': isDragging && item.type === 'file',
        }" :draggable="canDragItem(item)" @dragstart="handleDragStart($event, item)"
        @dragend="handleDragEnd($event, item)" @dragover="handleDragOver($event, item)"
        @dragenter="handleDragEnter($event, item)" @dragleave="handleDragLeave($event, item)"
        @drop="handleDrop($event, item)" @click="handleClick">
        <div class="absolute inset-0 w-full h-full flex items-center justify-center px-4 pt-4 bg-transparent">
            <FolderPreviewCard v-if="getPreviewType(item) === 'folder'" :item="item" />
            <TextDocumentPreviewCard v-else-if="getPreviewType(item) === 'document'" :item="item" />
            <component v-else :is="getFileIcon(item)" :class="[
                'size-16 text-slate-200 dark:text-slate-700',
                getFileIconClass(item),
            ]" />
        </div>

        <div
            class="relative mt-auto w-full p-3 bg-white dark:bg-dark-eval-1 border-t border-slate-200/50 dark:border-slate-700/50">
            <div class="w-full flex items-center justify-between">
                <div class="flex items-center gap-3">
                    <div
                        class="flex-shrink-0 p-2 bg-transparent rounded-lg border border-gray-200 dark:border-gray-600">
                        <component :is="item.type === 'folder'
                            ? FolderIcon
                            : getFileIcon(item)
                            " :class="[
                                'size-5',
                                item.type === 'folder'
                                    ? 'text-amber-400'
                                    : getFileIconClass(item),
                            ]" />
                    </div>
                    <div class="flex-1 min-w-0">
                        <h4 class="font-semibold text-sm text-slate-800 dark:text-slate-200 truncate"
                            :title="item.name">
                            {{ displayName }}
                        </h4>
                        <p class="text-xs text-slate-500 dark:text-slate-400">
                            {{ item.lastModified }}
                        </p>
                    </div>
                </div>

                <!-- Dropdown de menu (três pontos) -->
                <div class="absolute top-2 right-2 z-10">
                    <DropdownItemMenu :item="item" position="bottom-right" @item-action="handleItemAction" />
                </div>
            </div>
        </div>
    </div>
</template>
