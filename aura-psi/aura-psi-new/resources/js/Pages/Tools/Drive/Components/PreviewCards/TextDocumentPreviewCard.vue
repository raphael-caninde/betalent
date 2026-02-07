<script setup>
import { computed } from "vue";
import { DocumentTextIcon, DocumentIcon } from "@heroicons/vue/solid";

const props = defineProps({
    item: { type: Object, required: true },
});

// Determina o tipo de documento e cor baseado na extensão
const documentType = computed(() => {
    const name = props.item.name || "";
    const extension = name.split(".").pop()?.toLowerCase();

    switch (extension) {
        case "pdf":
            return { color: "red", icon: DocumentTextIcon, label: "PDF" };
        case "doc":
        case "docx":
        case "html":
            return { color: "blue", icon: DocumentIcon, label: "DOC" };
        case "txt":
            return { color: "slate", icon: DocumentIcon, label: "TXT" };
        default:
            return { color: "slate", icon: DocumentIcon, label: "DOC" };
    }
});

// Texto truncado para preview
const previewText = computed(() => {
    const text = props.item.previewContent?.text || "";
    if (text.length > 120) {
        return text.slice(0, 117) + "...";
    }
    return text;
});

// Título truncado
const previewTitle = computed(() => {
    const title =
        props.item.previewContent?.title || props.item.name || "Documento";
    if (title.length > 25) {
        return title.slice(0, 22) + "...";
    }
    return title;
});
</script>

<template>
    <div class="group relative inline-block select-none">
        <!-- Efeito de brilho ao passar o mouse -->
        <div
            class="absolute inset-0 rounded-xl blur-lg opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            :class="[`bg-${documentType.color}-400 bg-opacity-20`]"
        ></div>

        <!-- Container principal do documento -->
        <div
            class="relative w-[180px] h-[150px] will-change-transform transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-active:scale-[0.99]"
        >
            <!-- Sombra do documento -->
            <div
                class="absolute inset-0 rounded-lg translate-y-[1px] translate-x-[1px]"
                :class="`bg-${documentType.color}-200/40 dark:bg-${documentType.color}-800/40`"
            ></div>

            <!-- Corpo principal do documento -->
            <div
                class="absolute inset-0 rounded-lg bg-white shadow-lg overflow-hidden"
            >
                <!-- Área de conteúdo do documento -->
                <div
                    class="absolute top-0 left-0 right-0 bottom-0 p-4 overflow-hidden"
                >
                    <!-- Título -->
                    <div
                        v-if="previewTitle"
                        class="text-sm font-semibold text-slate-800 mb-1 leading-tight"
                    >
                        {{ previewTitle }}
                    </div>

                    <!-- Linhas de texto simuladas -->
                    <div class="space-y-0.5">
                        <div
                            v-if="previewText"
                            class="text-4xs text-slate-600 leading-tight"
                        >
                            {{ previewText }}
                        </div>
                    </div>
                </div>
            </div>

            <!-- Efeito de brilho que se move ao passar o mouse -->
            <div
                class="absolute -inset-[1px] rounded-lg overflow-hidden pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500"
            >
                <div
                    class="absolute inset-0 -translate-x-full group-hover:translate-x-full duration-1000 ease-out"
                    :class="`bg-gradient-to-r from-transparent via-${documentType.color}-200/50 to-transparent`"
                ></div>
            </div>
        </div>
    </div>
</template>
