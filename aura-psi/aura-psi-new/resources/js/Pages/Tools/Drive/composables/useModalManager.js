import { ref, reactive } from "vue";

// =====================================
// ESTADO GLOBAL COMPARTILHADO
// =====================================
let globalModalState = null;

/**
 * Composable para gerenciar o estado dos modais do Drive
 * Centraliza o controle de abertura/fechamento e dados dos modais
 * Usa um padrão singleton para compartilhar estado entre componentes
 */
export function useModalManager() {
    // Se já existe uma instância global, retorna ela
    if (globalModalState) {
        return globalModalState;
    }

    // =====================================
    // ESTADO DOS MODAIS (CRIADO UMA ÚNICA VEZ)
    // =====================================

    const modals = reactive({
        add: false,
        createFile: false,
        uploadFile: false,
        renameFile: false,
        deleteFile: false,
        downloadFile: false,
        createFolder: false,
        updateFolder: false,
        deleteFolder: false,
        renameFolder: false,
    });

    // =====================================
    // ITEM SELECIONADO
    // =====================================

    const selectedItem = ref(null);

    // =====================================
    // FUNÇÕES DE CONTROLE DINÂMICAS
    // =====================================

    /**
     * Abre um modal específico
     * @param {string} modalName - Nome do modal (ex: 'add', 'createFile', 'renameFolder')
     * @param {object} item - Item selecionado (opcional)
     * @param {object} options - Opções adicionais
     */
    const openModal = (modalName, item = null, options = {}) => {
        // Fecha outros modais se especificado
        if (options.closeOthers !== false) {
            closeAllModals();
        }

        // Define o item selecionado se fornecido
        if (item) {
            selectedItem.value = item;
        }

        // Abre o modal especificado
        if (modals.hasOwnProperty(modalName)) {
            modals[modalName] = true;
        }

        // Lógica especial para modais que fecham o modal 'add'
        const modalsFromAdd = ["createFile", "uploadFile", "createFolder"];
        if (modalsFromAdd.includes(modalName)) {
            modals.add = false;
        }
    };

    /**
     * Fecha um modal específico
     * @param {string} modalName - Nome do modal
     * @param {object} options - Opções adicionais
     */
    const closeModal = (modalName, options = {}) => {
        if (modals.hasOwnProperty(modalName)) {
            modals[modalName] = false;
        }

        // Limpa o item selecionado se especificado
        if (options.clearSelection !== false) {
            selectedItem.value = null;
        }

        // Retorna ao modal 'add' se especificado
        if (options.returnToAdd) {
            modals.add = true;
        }
    };

    /**
     * Fecha todos os modais
     */
    const closeAllModals = () => {
        Object.keys(modals).forEach((key) => {
            modals[key] = false;
        });
        selectedItem.value = null;
    };

    /**
     * Verifica se um modal está aberto
     * @param {string} modalName - Nome do modal
     * @returns {boolean}
     */
    const isModalOpen = (modalName) => {
        return modals[modalName] || false;
    };

    /**
     * Alterna o estado de um modal
     * @param {string} modalName - Nome do modal
     * @param {object} item - Item selecionado (opcional)
     */
    const toggleModal = (modalName, item = null) => {
        if (isModalOpen(modalName)) {
            closeModal(modalName);
        } else {
            openModal(modalName, item);
        }
    };

    // =====================================
    // RETORNO DO COMPOSABLE
    // =====================================

    const modalAPI = {
        // Estado dos modais
        modals,
        selectedItem,

        // Funções principais
        openModal,
        closeModal,
        closeAllModals,
        isModalOpen,
        toggleModal,

        // Computed properties para compatibilidade (se necessário)
        get showAddModal() {
            return modals.add;
        },
        get showCreateFileModal() {
            return modals.createFile;
        },
        get showUploadFileModal() {
            return modals.uploadFile;
        },
        get showRenameFileModal() {
            return modals.renameFile;
        },
        get showDeleteFileModal() {
            return modals.deleteFile;
        },
        get showDownloadFileModal() {
            return modals.downloadFile;
        },
        get showCreateFolderModal() {
            return modals.createFolder;
        },
        get showUpdateFolderModal() {
            return modals.updateFolder;
        },
        get showDeleteFolderModal() {
            return modals.deleteFolder;
        },
        get showRenameFolderModal() {
            return modals.renameFolder;
        },
    };

    // Armazena a instância global
    globalModalState = modalAPI;

    return modalAPI;
}
