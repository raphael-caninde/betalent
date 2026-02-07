<script setup>
import GridItem from "./GridItem.vue";
import { router } from "@inertiajs/vue3";
const props = defineProps({
    items: {
        type: Array,
        required: true,
    },
});

// Função para lidar com clique no item
const handleItemClick = (item, event) => {
    // Só navegar se for uma pasta e não houver drag em andamento
    if (item.type === "folder" && !event.defaultPrevented) {
        return router.get(route("tool.drive.folder.content", item.id));
    }
};
</script>

<template>
    <div class="space-y-4">
        <!-- Grid -->
        <div
            class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
        >
            <div
                v-for="item in props.items"
                :key="item.id"
                @click="handleItemClick(item, $event)"
            >
                <GridItem :item="item" view-mode="grid" />
            </div>
        </div>
    </div>
</template>
