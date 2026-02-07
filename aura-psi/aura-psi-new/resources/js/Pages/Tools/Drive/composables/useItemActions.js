import { useModalManager } from './useModalManager'
import { router } from '@inertiajs/vue3'

/**
 * Composable para gerenciar ações dos itens (renomear, excluir, download, etc.)
 */
export function useItemActions() {

    const { openModal, closeModal } = useModalManager()

    // =====================================
    // FUNÇÕES DE AÇÃO
    // =====================================

    /**
     * Processa a renomeação de um item
     */
    const updateItemName = (item, newName) => {
        console.log(item, newName)
        
        // router.post(route('tool.drive.rename.file'), {
        //     file: data.file,
        // }, {
        //     onSuccess: () => {
        //         closeRenameModal()
        //     },
        //     onError: (errors) => {
        //         console.error('Erro ao renomear arquivo:', errors)
        //     }
        // })
    }

    /**
     * Inicia o processo de exclusão de um item
     */
    const deleteItem = (item) => {
        // Fecha todos os dropdowns primeiro
        closeAllDropdowns()

        // Pequeno delay para garantir que o dropdown feche
        setTimeout(() => {
            const modalName = item.type === 'file' ? 'deleteFile' : 'deleteFolder'
            openModal(modalName, item)
        }, 100)
    }

    /**
     * Processa a exclusão de um item
     */
    const handleDelete = (item) => {
        // Aqui você pode implementar a lógica de exclusão
        // Por exemplo, fazer uma chamada para a API
        const modalName = item.type === 'file' ? 'deleteFile' : 'deleteFolder'
        closeModal(modalName)

        // Simular exclusão (remover da lista)
    }

    /**
     * Processa o download de um item
     */
    const handleDownload = (item) => {
        // Aqui você pode implementar a lógica de download
        // Por exemplo, fazer uma chamada para a API de download
    }

    /**
     * Fecha todos os dropdowns abertos
     */
    const closeAllDropdowns = () => {
        // Simula tecla ESC para fechar dropdowns
        const escEvent = new KeyboardEvent('keydown', {
            key: 'Escape',
            keyCode: 27,
            bubbles: true
        })

        document.dispatchEvent(escEvent)
    }

    // =====================================
    // RETORNO DO COMPOSABLE
    // =====================================

    return {
        updateItemName,
        deleteItem,
        handleDelete,
        handleDownload,
        closeAllDropdowns
    }
}