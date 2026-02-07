import { ref } from "vue";
import { useDriveStore } from "../store/driveStore";
import { useNotifications } from "@/utils/notifications";
import { useFileManager } from "./File/fileManager";

// ESTADO COMPARTILHADO (Singleton)
// Estas variáveis são criadas apenas uma vez e compartilhadas por todos os componentes.
const isDragging = ref(false);
const draggedItem = ref(null);
const dragOverFolder = ref(null);

/**
 * Composable para gerenciar funcionalidade de drag and drop com estado compartilhado.
 */
export function useDragAndDrop() {
    // As dependências continuam dentro para serem instanciadas conforme necessário.
    const driveStore = useDriveStore();
    const { showNotification } = useNotifications();
    const { moveFileToFolderManager } = useFileManager();

    const dragOptions = {
        effectAllowed: "move",
        dropEffect: "move",
    };

    /**
     * Verifica se um item pode ser arrastado
     */
    const canDragItem = (item) => {
        return item && item.type === "file";
    };

    /**
     * Verifica se uma pasta pode receber drops
     */
    const canDropOnFolder = (folder) => {
        if (!isDragging.value || !draggedItem.value) return false;
        return (
            folder &&
            folder.type === "folder" &&
            folder.id !== draggedItem.value.id
        );
    };

    /**
     * Inicia o drag de um item
     */
    const startDrag = (event, item) => {
        if (!canDragItem(item)) {
            event.preventDefault();
            return false;
        }

        isDragging.value = true;
        draggedItem.value = item;

        event.dataTransfer.effectAllowed = dragOptions.effectAllowed;
        event.dataTransfer.setData(
            "application/json",
            JSON.stringify({
                id: item.id,
                name: item.name,
                type: item.type,
            })
        );

        return true;
    };

    /**
     * Finaliza o drag
     */
    const endDrag = () => {
        isDragging.value = false;
        draggedItem.value = null;
        dragOverFolder.value = null;
    };

    /**
     * Permite drop em uma pasta
     */
    const allowDrop = (event, targetFolder) => {
        if (!canDropOnFolder(targetFolder)) {
            return false;
        }

        event.preventDefault();
        event.dataTransfer.dropEffect = dragOptions.dropEffect;

        return true;
    };

    /**
     * Gerencia quando o item entra na área de drop
     */
    const dragEnter = (event, targetFolder) => {
        if (!canDropOnFolder(targetFolder)) return;

        dragOverFolder.value = targetFolder;
        event.currentTarget.classList.add("drag-over");
    };

    /**
     * Gerencia quando o item sai da área de drop de forma inteligente
     */
    const dragLeave = (event) => {
        const el = event.currentTarget;
        const relatedTarget = event.relatedTarget;

        // Se o mouse ainda estiver dentro do elemento (movendo-se para um filho), não faz nada.
        if (relatedTarget && el.contains(relatedTarget)) {
            return;
        }

        // Se o mouse realmente saiu, limpa o estado.
        dragOverFolder.value = null;
        el.classList.remove("drag-over");
    };

    /**
     * Executa o drop do item na pasta
     */
    const drop = (event, targetFolder) => {
        event.preventDefault();

        if (!allowDrop(event, targetFolder)) {
            endDrag();
            return false;
        }

        try {
            const dragData = JSON.parse(
                event.dataTransfer.getData("application/json")
            );

            if (dragData && draggedItem.value) {
                moveItemToFolder(draggedItem.value, targetFolder);
            }
        } catch (error) {
            console.error("Erro ao processar drop:", error);
            showNotification(
                "Erro",
                "Ocorreu um erro ao soltar o arquivo.",
                "error"
            );
        } finally {
            // Garante que o estado seja limpo após o drop, com sucesso ou erro.
            endDrag();
        }
    };

    /**
     * Move um item para uma pasta específica
     */
    const moveItemToFolder = (item, targetFolder) => {
        try {
            if (item.type === "file") {
                moveFileToFolderManager(item, targetFolder);
                return true;
            }
            return false;
        } catch (error) {
            console.error("Erro ao mover item:", error);
            return false;
        }
    };

    // Expõe todas as funções e estados necessários para os componentes
    return {
        isDragging,
        draggedItem,
        dragOverFolder,
        startDrag,
        endDrag,
        allowDrop,
        dragEnter,
        dragLeave,
        drop,
        canDragItem,
        canDropOnFolder,
        moveItemToFolder,
    };
}
