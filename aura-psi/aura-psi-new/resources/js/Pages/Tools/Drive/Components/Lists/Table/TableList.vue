<script setup>
import { ref } from "vue";
import { FolderIcon } from "@heroicons/vue/solid";
import { useFileIcons } from "../../../composables/File/useFileIcons";
import { useModalManager } from "../../../composables/useModalManager";
import { useDragAndDrop } from "../../../composables/useDragAndDrop";
import { resetHorizontalScroll } from "../../../utils/scrollUtils";
import DropdownItemMenu from "../../DropdownItemMenu.vue";
import { router } from "@inertiajs/vue3";
import { useTextTruncation } from "@/Composables/useTextTruncation";

// Composables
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
    canDragItem,
    canDropOnFolder,
} = useDragAndDrop();
const { truncateText } = useTextTruncation();

const props = defineProps({
    items: {
        type: Array,
        required: true,
    },
});

// Referência para o container de scroll
const scrollContainerRef = ref(null);

const { openModal } = useModalManager();

// Função para resetar scroll horizontal
const resetScroll = () => {
    resetHorizontalScroll(scrollContainerRef.value);
};

// Função para lidar com clique no item
const handleItemClick = (item, event) => {
    if (item.type === "folder") {
        return router.get(route("tool.drive.folder.content", item.id));
    }

    if (item.type === "file") {
        event.preventDefault();
        event.stopPropagation();

        if (item.is_platform) {
            return router.get(route("tool.drive.get.file", item));
        }

        openModal("downloadFile", item);
    }
};

// Handlers de drag and drop
const handleDragStart = (event, item) => {
    if (canDragItem(item)) {
        startDrag(event, item);
    } else {
        event.preventDefault();
    }
};

const handleDragEnd = (event) => {
    endDrag(event);
};

const handleDragOver = (event, item) => {
    if (canDropOnFolder(item)) {
        allowDrop(event, item);
    }
};

const handleDragEnter = (event, item) => {
    if (canDropOnFolder(item)) {
        dragEnter(event, item);
    }
};

const handleDragLeave = (event, item) => {
    if (canDropOnFolder(item)) {
        dragLeave(event, item);
    }
};

const handleDrop = (event, item) => {
    if (canDropOnFolder(item)) {
        drop(event, item);
    }
};

// Expor função para componente pai
defineExpose({
    resetScroll,
});

const getDisplayName = (item) => {
    let name = item.name;

    if (item.type === "file" && item.is_platform) {
        name = name.replace(/\.html$/i, ".docx");
    }

    // Trunca o nome para tabela (um pouco mais generoso que cards)
    return truncateText(name, 40);
};
</script>

<template>
    <div class="space-y-4">
        <!-- Tabela -->
        <div class="rounded-xl shadow-md">
            <div class="overflow-x-auto overflow-y-visible rounded-xl" ref="scrollContainerRef">
                <table class="w-full min-w-[600px] bg-white dark:bg-dark-eval-2">
                    <!-- Colunas -->
                    <thead class="bg-gray-50 dark:bg-dark-eval-1 sticky top-0 z-10">
                        <tr class="border-b border-slate-200 dark:border-slate-700">
                            <th
                                class="text-left py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-300 w-2/5 min-w-[200px]">
                                Nome
                            </th>
                            <th
                                class="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-300 w-32 min-w-[120px]">
                                Modificado
                            </th>
                            <th
                                class="text-right py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-300 w-24 min-w-[80px]">
                                Tamanho
                            </th>
                            <th
                                class="text-center py-3 px-4 text-xs font-medium text-slate-500 dark:text-slate-300 w-12 min-w-[48px]">
                            </th>
                        </tr>
                    </thead>

                    <!-- Linhas -->
                    <tbody>
                        <tr v-for="item in props.items" :key="item.id"
                            class="group hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors duration-150 cursor-pointer border-b border-slate-100 dark:border-slate-800 last:border-b-0"
                            :class="{
                                'opacity-50':
                                    isDragging && item.type === 'file',
                                'bg-indigo-100 dark:bg-indigo-900/20':
                                    dragOverFolder &&
                                    dragOverFolder.id === item.id,
                                'cursor-grab': canDragItem(item),
                                'cursor-grabbing':
                                    isDragging && item.type === 'file',
                            }" :draggable="canDragItem(item)" @click="handleItemClick(item, $event)"
                            @dragstart="handleDragStart($event, item)" @dragend="handleDragEnd"
                            @dragover="handleDragOver($event, item)" @dragenter="handleDragEnter($event, item)"
                            @dragleave="handleDragLeave($event, item)" @drop="handleDrop($event, item)">
                            <!-- Nome -->
                            <td class="py-3 px-4 relative">
                                <div class="flex items-center gap-3">
                                    <div class="flex-shrink-0">
                                        <component :is="item.type === 'folder'
                                            ? FolderIcon
                                            : getFileIcon(item)
                                            " :class="[
                                                'size-5 transition-colors duration-200',
                                                item.type === 'folder'
                                                    ? dragOverFolder &&
                                                        dragOverFolder.id ===
                                                        item.id
                                                        ? 'text-indigo-500'
                                                        : 'text-amber-500'
                                                    : getFileIconClass(item),
                                            ]" />
                                    </div>
                                    <h4 class="font-medium text-sm text-slate-900 dark:text-gray-100 truncate"
                                        :title="item.name">
                                        {{ getDisplayName(item) }}
                                    </h4>
                                </div>
                            </td>

                            <!-- Data de modificação -->
                            <td class="py-3 px-4 text-right">
                                <p class="text-sm text-slate-600 dark:text-slate-300">
                                    {{ item.lastModified }}
                                </p>
                            </td>

                            <!-- Tamanho do arquivo -->
                            <td class="py-3 px-4 text-right">
                                <p class="text-sm text-slate-600 dark:text-slate-300">
                                    <span v-if="item.size">{{
                                        item.size
                                    }}</span>
                                    <!-- <span
                                        v-else-if="
                                            item.type === 'folder' &&
                                            item.items.length > 0
                                        "
                                    >
                                        {{
                                            item.items.length > 1
                                                ? `${item.items.length} itens`
                                                : `${item.items.length} item`
                                        }}
                                    </span> -->
                                    <span v-else-if="
                                        item.type === 'folder' &&
                                        item.itemCount > 0
                                    ">
                                        {{
                                            item.itemCount > 1
                                                ? `${item.itemCount} itens`
                                                : `${item.itemCount} item`
                                        }}
                                    </span>

                                    <span v-else class="text-slate-400 dark:text-gray-500 italic">
                                        Vazia
                                    </span>
                                </p>
                            </td>

                            <!-- Menu de ações -->
                            <td class="py-3 px-4 text-center relative">
                                <!-- Dropdown de menu (três pontos) -->
                                <div class="absolute top-2 right-2 z-10">
                                    <DropdownItemMenu :item="item" position="bottom-right" />
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</template>

<style scoped>
/* Transições suaves para as linhas */
tr {
    transition: all 0.15s ease-in-out;
}

/* Cursor personalizado durante drag */
.cursor-grab:active {
    cursor: grabbing;
}
</style>
