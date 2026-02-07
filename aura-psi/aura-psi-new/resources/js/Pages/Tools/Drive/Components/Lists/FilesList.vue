<script setup>
import { ref, nextTick } from "vue";
import GridList from "../Lists/Grid/GridList.vue";
import TableList from "../Lists/Table/TableList.vue";
import DownloadModal from "../Modal/File/DownloadModal.vue";
import { useModalManager } from "../../composables/useModalManager";

defineProps({
    items: {
        type: Array,
        required: true,
    },
    viewMode: {
        type: String,
        default: "grid",
    },
});

// Referência para o componente TableList
const tableListRef = ref(null);

const { modals, selectedItem, closeModal } = useModalManager();

// Função para resetar scroll da tabela
const resetTableScroll = () => {
    nextTick(() => {
        if (tableListRef.value && tableListRef.value.resetScroll) {
            tableListRef.value.resetScroll();
        }
    });
};

// Expor função para componente pai
defineExpose({
    resetTableScroll,
});
</script>

<template>
    <!-- Grid View -->
    <GridList v-if="viewMode === 'grid'" :items="items" />

    <!-- Table View -->
    <TableList v-else :items="items" ref="tableListRef" />

    <DownloadModal
        :show="modals.downloadFile"
        :file="selectedItem"
        @close="closeModal('downloadFile')"
    />
</template>
