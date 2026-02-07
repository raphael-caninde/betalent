<script setup>
import { ref, onBeforeUnmount, watch } from "vue";
import { useEditor, EditorContent } from "@tiptap/vue-3";
import StarterKit from "@tiptap/starter-kit";
import Underline from "@tiptap/extension-underline";
import Link from "@tiptap/extension-link";
import {
    AnOutlinedOrderedList,
    AnOutlinedUnorderedList,
    ByLink,
    BxUnlink,
    LuRedo2,
    LuUndo2,
    AkTextAlignLeft,
    AkTextAlignRight,
    AkTextAlignCenter,
} from "@kalimahapps/vue-icons";
import TextAlign from "@tiptap/extension-text-align";

const props = defineProps({
    content: {
        type: String,
        default: "",
    },
    placeholder: {
        type: String,
        default: "Comece a escrever aqui...",
    },
    editable: {
        type: Boolean,
        default: true,
    },
});

const emit = defineEmits(["update:content"]);

// Instância do Editor TipTap
const editor = useEditor({
    content: props.content,
    editable: props.editable,
    extensions: [
        StarterKit,
        Underline,
        Link.configure({
            openOnClick: true,
        }),
        TextAlign.configure({
            types: ["heading", "paragraph"],
        }),
    ],
    editorProps: {
        attributes: {
            class: "prose prose-slate dark:prose-invert max-w-none focus:outline-none",
            "data-placeholder": props.placeholder,
        },
    },
    onUpdate: ({ editor }) => {
        // Emite o conteúdo atualizado para o componente pai
        emit("update:content", editor.getHTML());
    },
});

// Observa mudanças no conteúdo vindo do componente pai
watch(
    () => props.content,
    (newContent) => {
        if (editor.value && editor.value.getHTML() !== newContent) {
            editor.value.commands.setContent(newContent);
        }
    }
);

// Observa mudanças na propriedade editable
watch(
    () => props.editable,
    (newEditable) => {
        if (editor.value) {
            editor.value.setEditable(newEditable);
        }
    }
);

// Funções da barra de ferramentas
const toggleBold = () => {
    if (editor.value) {
        editor.value.chain().focus().toggleBold().run();
    }
};

const toggleItalic = () => {
    if (editor.value) {
        editor.value.chain().focus().toggleItalic().run();
    }
};

const toggleUnderline = () => {
    if (editor.value) {
        editor.value.chain().focus().toggleUnderline().run();
    }
};

const toggleBulletList = () => {
    if (editor.value) {
        editor.value.chain().focus().toggleBulletList().run();
    }
};

const toggleOrderedList = () => {
    if (editor.value) {
        editor.value.chain().focus().toggleOrderedList().run();
    }
};

const toggleHeading = (level) => {
    if (editor.value) {
        editor.value.chain().focus().toggleHeading({ level }).run();
    }
};

const printDocument = () => {
    window.print();
};

// Garante que o editor seja destruído para evitar memory leaks
onBeforeUnmount(() => {
    if (editor.value) {
        editor.value.destroy();
    }
});

// Expõe métodos para o componente pai
defineExpose({
    getContent: () => editor.value?.getHTML() || "",
    setContent: (content) => editor.value?.commands.setContent(content),
    focus: () => editor.value?.commands.focus(),
    editor,
});

const toggleSetLink = () => {
    if (!editor.value) return;

    const previousUrl = editor.value.getAttributes("link").href;
    const url = window.prompt("URL do link:", previousUrl);

    if (url === null) {
        return;
    }

    if (url === "") {
        editor.value.chain().focus().extendMarkRange("link").unsetLink().run();
        return;
    }

    editor.value
        .chain()
        .focus()
        .extendMarkRange("link")
        .setLink({ href: url, target: "_blank" })
        .run();
};

const toggleUnsetLink = () => {
    if (editor.value) {
        editor.value.chain().focus().extendMarkRange("link").unsetLink().run();
    }
};

const toggleUndo = () => {
    if (editor.value) {
        editor.value.chain().focus().undo().run();
    }
};

const toggleRedo = () => {
    if (editor.value) {
        editor.value.chain().focus().redo().run();
    }
};

const toggleLeftText = () => {
    if (editor.value) {
        editor.value.chain().focus().setTextAlign("left").run();
    }
};

const toggleRightText = () => {
    if (editor.value) {
        editor.value.chain().focus().setTextAlign("right").run();
    }
};

const toggleCenterText = () => {
    if (editor.value) {
        editor.value.chain().focus().setTextAlign("center").run();
    }
};
</script>

<template>
    <div class="space-y-4">
        <!-- Barra de Ferramentas do Editor -->
        <div
            v-if="editor && editable"
            class="flex w-full items-center gap-1 rounded-xl bg-white p-2 shadow-sm dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
        >
            <!-- Cabeçalhos -->
            <div class="flex items-center gap-1">
                <button
                    @click="toggleHeading(1)"
                    :class="{
                        'bg-slate-200 dark:bg-slate-700': editor.isActive(
                            'heading',
                            { level: 1 }
                        ),
                    }"
                    class="rounded-lg px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    title="Título 1"
                >
                    H1
                </button>
                <button
                    @click="toggleHeading(2)"
                    :class="{
                        'bg-slate-200 dark:bg-slate-700': editor.isActive(
                            'heading',
                            { level: 2 }
                        ),
                    }"
                    class="rounded-lg px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    title="Título 2"
                >
                    H2
                </button>
                <button
                    @click="toggleHeading(3)"
                    :class="{
                        'bg-slate-200 dark:bg-slate-700': editor.isActive(
                            'heading',
                            { level: 3 }
                        ),
                    }"
                    class="rounded-lg px-3 py-2 text-sm font-bold text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    title="Título 3"
                >
                    H3
                </button>
            </div>

            <div class="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-2"></div>

            <!-- Formatação de texto -->
            <button
                @click="toggleBold"
                :class="{
                    'bg-slate-200 dark:bg-slate-700': editor.isActive('bold'),
                }"
                class="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Negrito"
            >
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    class="size-4"
                >
                    <path
                        fill-rule="evenodd"
                        d="M4 3a1 1 0 0 1 1-1h6a4.5 4.5 0 0 1 3.274 7.587A4.75 4.75 0 0 1 11.25 18H5a1 1 0 0 1-1-1V3Zm2.5 5.5v-4H11a2 2 0 1 1 0 4H6.5Zm0 2.5v4.5h4.75a2.25 2.25 0 0 0 0-4.5H6.5Z"
                        clip-rule="evenodd"
                    />
                </svg>
            </button>

            <button
                @click="toggleItalic"
                :class="{
                    'bg-slate-200 dark:bg-slate-700': editor.isActive('italic'),
                }"
                class="rounded-lg p-2 italic text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Itálico"
            >
                I
            </button>

            <button
                @click="toggleUnderline"
                :class="{
                    'bg-slate-200 dark:bg-slate-700':
                        editor.isActive('underline'),
                }"
                class="rounded-lg p-2 underline text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Sublinhado"
            >
                S
            </button>

            <div class="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-2"></div>

            <button
                @click="toggleLeftText"
                :class="{
                    'bg-slate-200 dark:bg-slate-700': editor.isActive({
                        textAlign: 'left',
                    }),
                }"
                class="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Alinhar à esquerda"
            >
                <AkTextAlignLeft class="size-4" />
            </button>

            <button
                @click="toggleCenterText"
                :class="{
                    'bg-slate-200 dark:bg-slate-700': editor.isActive({
                        textAlign: 'center',
                    }),
                }"
                class="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Alinhar ao centro"
            >
                <AkTextAlignCenter class="size-4" />
            </button>

            <button
                @click="toggleRightText"
                :class="{
                    'bg-slate-200 dark:bg-slate-700': editor.isActive({
                        textAlign: 'right',
                    }),
                }"
                class="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Alinhar à direita"
            >
                <AkTextAlignRight class="size-4" />
            </button>

            <div class="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-2"></div>

            <!-- Listas -->
            <button
                @click="toggleBulletList"
                :class="{
                    'bg-slate-200 dark:bg-slate-700':
                        editor.isActive('bulletList'),
                }"
                class="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Lista com marcadores"
            >
                <AnOutlinedUnorderedList class="size-4" />
            </button>

            <button
                @click="toggleOrderedList"
                :class="{
                    'bg-slate-200 dark:bg-slate-700':
                        editor.isActive('orderedList'),
                }"
                class="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Lista numerada"
            >
                <AnOutlinedOrderedList class="size-4" />
            </button>

            <button
                @click="toggleSetLink"
                :class="{
                    'bg-slate-200 dark:bg-slate-700': editor.isActive('link'),
                }"
                class="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Adicionar/Editar Link"
            >
                <ByLink class="size-4" />
            </button>

            <button
                @click="toggleUnsetLink"
                :disabled="!editor.isActive('link')"
                class="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Remover Link"
            >
                <BxUnlink class="size-4" />
            </button>

            <div class="h-6 w-px bg-slate-200 dark:bg-slate-700 mx-2"></div>

            <button
                @click="toggleUndo"
                :disabled="!editor?.can().undo()"
                class="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Desfazer"
            >
                <LuUndo2 class="size-4" />
            </button>

            <button
                @click="toggleRedo"
                :disabled="!editor?.can().redo()"
                class="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed"
                title="Refazer"
            >
                <LuRedo2 class="size4" />
            </button>

            <!-- Ações -->
            <!-- <button
                @click="printDocument"
                class="rounded-lg p-2 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                title="Imprimir"
            >
                <PrinterIcon class="size-4" />
            </button> -->
        </div>

        <!-- Área de Edição -->
        <div
            class="w-full rounded-xl bg-white p-6 shadow-lg dark:bg-slate-800 border border-slate-200 dark:border-slate-700 min-h-[80vh]"
        >
            <EditorContent :editor="editor" />
        </div>
    </div>
</template>

<style>
/* Estilos para o placeholder e aparência do editor TipTap */
.tiptap p.is-editor-empty:first-child::before {
    content: attr(data-placeholder);
    float: left;
    color: #adb5bd;
    pointer-events: none;
    height: 0;
}

/* Estilos para melhorar a aparência do editor */
.tiptap {
    outline: none;
}

.tiptap h1 {
    font-size: 2rem;
    font-weight: bold;
    margin-bottom: 1rem;
    margin-top: 1rem;
}

.tiptap h2 {
    font-size: 1.5rem;
    font-weight: bold;
    margin-bottom: 0.75rem;
    margin-top: 1.25rem;
}

.tiptap ul,
.tiptap ol {
    margin-bottom: 1rem;
    padding-left: 1.5rem;
}

.tiptap ul {
    list-style-type: disc;
    padding-left: 1rem;
}

.tiptap ol {
    list-style-type: decimal;
    padding-left: 1rem;
}

.tiptap li {
    margin-bottom: 0.25rem;
}

.tiptap strong {
    font-weight: bold;
}

.tiptap em {
    font-style: italic;
}

.tiptap a {
    color: #3b82f6;
    text-decoration: underline;
    cursor: pointer;
}

/* Estilos para modo escuro */
.dark .tiptap {
    color: #f1f5f9;
}

.dark .tiptap h1,
.dark .tiptap h2 {
    color: #f8fafc;
}
</style>
