<script setup>
import { computed, ref, nextTick } from "vue";
import Modal from "@/Components/Modal.vue";
import Button from "@/Components/Button.vue";
import LoadingAnimator from "@/Components/LoadingCard.vue";

import {
    XIcon,
    UploadIcon,
    PaperClipIcon,
    CheckCircleIcon,
    ExclamationCircleIcon,
    DocumentAddIcon,
} from "@heroicons/vue/outline";
import {
    FolderIcon,
    PhotographIcon,
    FilmIcon,
    MusicNoteIcon,
    CodeIcon,
    ArchiveIcon,
    TableIcon,
    DocumentTextIcon,
} from "@heroicons/vue/solid";
import { useFileManager } from "../../../composables/File/fileManager";
import { usePage } from "@inertiajs/vue3";

const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["close", "show-notification"]);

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
const { isLoading, uploadFileManager } = useFileManager();

// --- ESTADO DO COMPONENTE ---
const selectedFiles = ref([]);
const isDragOver = ref(false);
const rejectedFilesCount = ref(0); // Novo estado para arquivos rejeitados

// --- CONFIGURAÇÃO DE TIPOS DE ARQUIVO PERMITIDOS ---
const allowedFileConfig = {
    mimes: [
        "application/pdf",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ],
    extensions: [".pdf", ".docx"],
};

const acceptAttribute = [
    ...allowedFileConfig.mimes,
    ...allowedFileConfig.extensions,
].join(",");

// --- LÓGICA DE AGRUPAMENTO (inalterada) ---
const groupedFiles = computed(() => {
    const folderGroups = new Map();
    const rootFiles = [];
    selectedFiles.value.forEach((file) => {
        if (file.isFolder) {
            const folderName = file.relativePath.substring(
                0,
                file.relativePath.lastIndexOf("/")
            );
            if (!folderGroups.has(folderName)) {
                folderGroups.set(folderName, {
                    id: folderName,
                    isGroup: true,
                    name: folderName,
                    files: [],
                    totalSize: 0,
                    status: "loading",
                    progress: 0,
                });
            }
            const group = folderGroups.get(folderName);
            group.files.push(file);
            group.totalSize += file.size;
            group.status = group.files.every((f) => f.status === "ready")
                ? "ready"
                : "loading";
            group.progress =
                group.files.reduce((acc, f) => acc + f.progress, 0) /
                group.files.length;
        } else {
            rootFiles.push(file);
        }
    });
    return [...rootFiles, ...Array.from(folderGroups.values())];
});

// --- FUNÇÕES PRINCIPAIS ---
const closeModal = () => {
    selectedFiles.value = [];
    isDragOver.value = false;
    rejectedFilesCount.value = 0; // Reseta a contagem
    emit("close");
};

const handleUpload = () => {
    if (selectedFiles.value.length > 0) {
        const filesToUpload = selectedFiles.value.map((f) => f.fileObject);
        uploadFileManager(
            filesToUpload,
            currentFolderContext.value.currentFolderId
        );

        // Não chama closeModal() aqui - deixa o componente pai decidir
        // Apenas limpa os arquivos selecionados
        selectedFiles.value = [];
    }
};

const addProcessedFiles = (filesToAdd) => {
    const existingNames = new Set(
        selectedFiles.value.map((f) => f.relativePath)
    );
    const uniqueNewFiles = filesToAdd.filter(
        (f) => !existingNames.has(f.relativePath)
    );
    if (uniqueNewFiles.length === 0) return;
    uniqueNewFiles.forEach((file) => {
        file.status = "loading";
        file.progress = 0;
    });
    selectedFiles.value.push(...uniqueNewFiles);
    nextTick(() => {
        uniqueNewFiles.forEach((file) => {
            const fileInState = selectedFiles.value.find(
                (f) => f.id === file.id
            );
            if (fileInState) {
                setTimeout(() => {
                    fileInState.progress = 100;
                    setTimeout(() => {
                        fileInState.status = "ready";
                    }, 500);
                }, 100);
            }
        });
    });
};

// --- LÓGICA DE VALIDAÇÃO E UPLOAD ---
const isValidFileType = (file) => {
    const fileMime = file.type;
    const fileExt = `.${file.name.split(".").pop().toLowerCase()}`;

    // Se não tiver tipo (ex: em pastas), confia na extensão
    if (!fileMime) {
        return allowedFileConfig.extensions.includes(fileExt);
    }

    // Checa por MIME type exato ou com wildcard (ex: 'image/*')
    if (
        allowedFileConfig.mimes.some((mime) =>
            mime.endsWith("/*")
                ? fileMime.startsWith(mime.slice(0, -1))
                : mime === fileMime
        )
    ) {
        return true;
    }
    // Checa por extensão como fallback
    return allowedFileConfig.extensions.includes(fileExt);
};

const triggerFileInput = (isDirectory = false) => {
    rejectedFilesCount.value = 0; // Reseta antes de nova seleção
    const input = document.createElement("input");
    input.type = "file";
    input.multiple = true;
    if (isDirectory) {
        input.webkitdirectory = true;
    } else {
        input.accept = acceptAttribute; // Aplica o filtro no seletor de arquivos
    }
    input.onchange = (event) => {
        const allFiles = Array.from(event.target.files);
        const validFiles = allFiles.filter(isValidFileType);

        const rejectedCount = allFiles.length - validFiles.length;
        rejectedFilesCount.value = rejectedCount;

        // Emite notificação se houver arquivos rejeitados
        if (rejectedCount > 0) {
            const fileText =
                rejectedCount === 1 ? "arquivo foi" : "arquivos foram";
            emit("show-notification", {
                type: "error",
                title: "Arquivos não suportados",
                message: `${rejectedCount} ${fileText} ignorado${
                    rejectedCount === 1 ? "" : "s"
                }. Apenas arquivos PDF e DOCX são permitidos.`,
            });
        }

        const filesToProcess = validFiles.map((file) => ({
            fileObject: file,
            id: Date.now() + Math.random(),
            name: file.name,
            relativePath: file.webkitRelativePath || file.name,
            isFolder: !!file.webkitRelativePath?.includes("/"),
            size: file.size,
            type: file.type,
        }));
        addProcessedFiles(filesToProcess);
        document.body.removeChild(input);
    };
    document.body.appendChild(input);
    input.click();
};

const selectFiles = () => triggerFileInput(false);
const selectFolder = () => triggerFileInput(true);

const handleDrop = async (event) => {
    event.preventDefault();
    isDragOver.value = false;
    rejectedFilesCount.value = 0;
    const items = Array.from(event.dataTransfer.items);

    const processEntry = async (entry, path = "") => {
        if (entry.isFile) {
            const file = await new Promise((resolve) => entry.file(resolve));
            return [{ fileObject: file, constructedPath: path + file.name }];
        }
        if (entry.isDirectory) {
            const reader = entry.createReader();
            const entries = await new Promise((resolve) =>
                reader.readEntries(resolve)
            );
            let subFiles = [];
            for (const subEntry of entries) {
                subFiles.push(
                    ...(await processEntry(subEntry, `${path}${entry.name}/`))
                );
            }
            return subFiles;
        }
        return [];
    };

    const entryPromises = items
        .filter(
            (i) => i.kind === "file" && typeof i.webkitGetAsEntry === "function"
        )
        .map((i) => i.webkitGetAsEntry())
        .filter(Boolean)
        .map((e) => processEntry(e));
    const filesArrays = await Promise.all(entryPromises);

    const allDroppedItems = filesArrays.flat();
    const validDroppedItems = allDroppedItems.filter((item) =>
        isValidFileType(item.fileObject)
    );

    const rejectedCount = allDroppedItems.length - validDroppedItems.length;
    rejectedFilesCount.value = rejectedCount;

    // Emite notificação se houver arquivos rejeitados no drag & drop
    if (rejectedCount > 0) {
        const fileText = rejectedCount === 1 ? "arquivo foi" : "arquivos foram";
        emit("show-notification", {
            type: "error",
            title: "Arquivos não suportados",
            message: `${rejectedCount} ${fileText} ignorado${
                rejectedCount > 1 ? "s" : ""
            }. Apenas arquivos PDF e DOCX são permitidos.`,
        });
    }

    const filesToProcess = validDroppedItems.map((item) => ({
        fileObject: item.fileObject,
        id: Date.now() + Math.random(),
        name: item.fileObject.name,
        relativePath: item.constructedPath,
        isFolder: item.constructedPath.includes("/"),
        size: item.fileObject.size,
        type: item.fileObject.type,
    }));
    if (filesToProcess.length > 0) addProcessedFiles(filesToProcess);
};

// ... (funções de remover e formatar inalteradas)
const removeFile = (fileId) => {
    selectedFiles.value = selectedFiles.value.filter((f) => f.id !== fileId);
};
const removeGroup = (folderName) => {
    selectedFiles.value = selectedFiles.value.filter(
        (f) => !f.relativePath.startsWith(`${folderName}/`)
    );
};
const totalSize = computed(() =>
    formatFileSize(
        selectedFiles.value.reduce((acc, file) => acc + file.size, 0)
    )
);
const formatFileSize = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

// --- FUNÇÕES AUXILIARES DE ÍCONE (com correções) ---
const getFileIcon = (file) => {
    const type = file.type;
    const name = file.name.toLowerCase();
    if (type.startsWith("image/")) return PhotographIcon;
    if (type.startsWith("video/")) return FilmIcon;
    if (type.startsWith("audio/")) return MusicNoteIcon;
    if (type.includes("pdf")) return DocumentTextIcon;
    if (type.includes("zip") || name.endsWith(".rar") || name.endsWith(".7z"))
        return ArchiveIcon;
    if (
        type.includes("spreadsheet") ||
        name.endsWith(".xlsx") ||
        name.endsWith(".csv")
    )
        return TableIcon;
    if (
        type.startsWith("text/") ||
        name.endsWith(".docx") ||
        name.endsWith(".doc")
    )
        return DocumentTextIcon;
    return DocumentIcon;
};

const getFileIconClass = (file) => {
    const type = file.type;
    const name = file.name.toLowerCase();
    if (type.startsWith("image/")) return "text-purple-500";
    if (type.startsWith("video/")) return "text-rose-500";
    if (type.includes("pdf")) return "text-red-500";
    if (type.includes("zip") || name.endsWith(".rar") || name.endsWith(".7z"))
        return "text-amber-500";
    if (
        type.includes("spreadsheet") ||
        name.endsWith(".xlsx") ||
        name.endsWith(".csv")
    )
        return "text-green-500";
    if (name.endsWith(".docx") || name.endsWith(".doc")) return "text-blue-500";
    return "text-slate-500";
};
</script>

<template>
    <Modal :show="show" max-width="4xl" @close="closeModal">
        <div class="p-2">
            <div class="grid grid-cols-1 md:grid-cols-2 min-h-[500px]">
                <div
                    class="p-6 flex flex-col items-center justify-center text-center bg-slate-50 dark:bg-slate-800/50 rounded-l-lg"
                    @dragover.prevent="isDragOver = true"
                    @dragleave.prevent="isDragOver = false"
                    @drop="handleDrop"
                >
                    <div
                        class="w-full border-2 border-dashed rounded-xl p-8 transition-colors"
                        :class="
                            isDragOver
                                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20'
                                : 'border-slate-300 dark:border-slate-600'
                        "
                    >
                        <div
                            class="flex justify-center items-center h-16 w-16 mx-auto bg-slate-200 dark:bg-slate-700 rounded-full"
                        >
                            <UploadIcon
                                class="size-8 text-slate-500 dark:text-slate-400"
                            />
                        </div>
                        <h3
                            class="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100"
                        >
                            Arraste e solte para enviar
                        </h3>
                        <p
                            class="mt-2 text-xs text-indigo-600 dark:text-indigo-400 font-medium"
                        >
                            Apenas arquivos PDF e DOCX são aceitos
                        </p>
                        <div class="mt-6 space-y-3">
                            <Button
                                @click="selectFiles"
                                variant="secondary"
                                class="w-full justify-center shadow-none"
                            >
                                <DocumentAddIcon class="size-5 mr-2" />Carregar
                                Arquivos
                            </Button>
                        </div>
                    </div>
                </div>

                <div v-if="!isLoading" class="p-6 flex flex-col">
                    <div class="flex items-center justify-between">
                        <h3
                            class="text-lg font-semibold text-slate-900 dark:text-slate-100"
                        >
                            Fila de Upload
                        </h3>
                        <Button
                            @click="closeModal"
                            variant="secondary"
                            class="shadow-none"
                            :icon-only="true"
                        >
                            <XIcon class="size-5" />
                        </Button>
                    </div>

                    <!-- Current Folder Context -->
                    <div
                        class="mt-4 flex items-center gap-2 px-3 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700"
                    >
                        <span
                            class="flex flex-row items-center justify-start gap-2 text-sm text-gray-600 dark:text-gray-300"
                        >
                            Será criado em:
                            <FolderIcon
                                class="size-4 text-amber-500 dark:text-amber-400"
                            />
                            <span
                                v-if="currentFolderContext.isRoot"
                                class="font-medium text-gray-900 dark:text-gray-100"
                                >{{ currentFolderContext.folder.name }}</span
                            >
                            <span
                                v-else
                                class="text-xs text-gray-500 dark:text-gray-400"
                            >
                                {{ currentFolderContext.path }}
                            </span>
                        </span>
                    </div>

                    <div
                        v-if="selectedFiles.length === 0"
                        class="flex-1 flex flex-col items-center justify-center text-center"
                    >
                        <div
                            class="p-4 bg-slate-100 dark:bg-slate-800 rounded-full"
                        >
                            <PaperClipIcon
                                class="size-8 text-slate-400 dark:text-slate-500"
                            />
                        </div>
                        <p
                            class="mt-4 font-medium text-slate-700 dark:text-slate-300"
                        >
                            Nenhum arquivo selecionado
                        </p>
                        <p class="text-sm text-slate-500 dark:text-slate-400">
                            Seus arquivos aparecerão aqui.
                        </p>
                    </div>

                    <div v-else class="flex-1 flex flex-col min-h-0">
                        <div
                            v-if="rejectedFilesCount > 0"
                            class="mt-4 p-3 flex items-start gap-3 text-sm text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-900/20 rounded-lg"
                        >
                            <ExclamationCircleIcon
                                class="size-5 flex-shrink-0 text-amber-500 dark:text-amber-400"
                            />
                            <div class="flex-1">
                                <strong
                                    >{{ rejectedFilesCount }}
                                    {{
                                        rejectedFilesCount > 1
                                            ? "arquivos foram ignorados"
                                            : "arquivo foi ignorado"
                                    }}</strong
                                >
                                <p class="text-xs">
                                    Apenas arquivos PDF e DOCX são permitidos.
                                </p>
                            </div>
                            <button @click="rejectedFilesCount = 0">
                                <XIcon class="size-4" />
                            </button>
                        </div>

                        <div
                            class="flex items-baseline justify-between mt-4 border-b border-slate-200 dark:border-slate-700 pb-3"
                        >
                            <p
                                class="text-sm font-medium text-slate-600 dark:text-slate-300"
                            >
                                {{
                                    selectedFiles.length +
                                    (selectedFiles.length > 1
                                        ? " itens"
                                        : " item")
                                }}
                                • {{ totalSize }}
                            </p>
                            <button
                                @click="selectedFiles = []"
                                class="text-sm font-medium text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
                            >
                                Limpar tudo
                            </button>
                        </div>

                        <div
                            class="mt-4 -mr-4 pr-4 space-y-3 overflow-y-auto h-[280px]"
                        >
                            <div
                                v-for="item in groupedFiles"
                                :key="item.id"
                                class="p-3 bg-slate-50 dark:bg-slate-800 rounded-lg"
                            >
                                <div class="flex items-start gap-4">
                                    <div class="flex-shrink-0">
                                        <component
                                            :is="
                                                item.isGroup
                                                    ? FolderIcon
                                                    : getFileIcon(item)
                                            "
                                            :class="[
                                                'size-6',
                                                item.isGroup
                                                    ? 'text-indigo-500'
                                                    : getFileIconClass(item),
                                            ]"
                                        />
                                    </div>

                                    <div class="flex-1 min-w-0">
                                        <p
                                            class="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate"
                                            :title="item.name"
                                        >
                                            {{ item.name }}
                                        </p>

                                        <div
                                            v-if="item.status === 'ready'"
                                            class="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-medium mt-1"
                                        >
                                            <CheckCircleIcon
                                                class="size-3.5"
                                            />Pronto para importar
                                        </div>

                                        <p
                                            v-else
                                            class="text-xs text-slate-500 dark:text-slate-400 mt-1"
                                        >
                                            {{
                                                item.isGroup
                                                    ? `${
                                                          item.files.length
                                                      } arquivos •
                                            ${formatFileSize(item.totalSize)}`
                                                    : formatFileSize(item.size)
                                            }}
                                        </p>

                                        <div
                                            v-if="item.status !== 'ready'"
                                            class="mt-2 w-full bg-slate-200 dark:bg-slate-700 rounded-full h-1.5"
                                        >
                                            <div
                                                class="h-1.5 rounded-full transition-all duration-500 ease-out"
                                                :class="
                                                    item.status === 'ready'
                                                        ? 'bg-emerald-500'
                                                        : 'bg-indigo-500'
                                                "
                                                :style="{
                                                    width: item.progress + '%',
                                                }"
                                            ></div>
                                        </div>
                                    </div>

                                    <button
                                        @click="
                                            item.isGroup
                                                ? removeGroup(item.name)
                                                : removeFile(item.id)
                                        "
                                        class="text-slate-400 hover:text-red-500 dark:hover:text-red-400"
                                    >
                                        <XIcon class="size-4" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div
                        class="mt-auto pt-6 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3"
                    >
                        <Button
                            variant="secondary"
                            @click="closeModal"
                            class="shadow-none"
                            >Cancelar</Button
                        >

                        <Button
                            variant="primary"
                            @click="handleUpload"
                            :disabled="selectedFiles.length === 0"
                        >
                            Enviar
                            {{
                                selectedFiles.length > 0
                                    ? `(${selectedFiles.length})`
                                    : ""
                            }}
                        </Button>
                    </div>
                </div>

                <LoadingAnimator v-else :is-loading="isLoading" />
            </div>
        </div>
    </Modal>
</template>
