import { storeToRefs } from 'pinia'
import { useDriveStore } from '../store/driveStore'

/**
 * Composable para gerenciar a navegação por pastas
 */
export function useNavigation() {
    
    const driveStore = useDriveStore()
    const { currentPath, currentItems, breadcrumbPath, isAtRoot, currentFolderContext, viewMode } = storeToRefs(driveStore)

    // =====================================
    // FUNÇÕES DE NAVEGAÇÃO
    // =====================================

    /**
     * Navega para uma pasta específica
     */
    const navigateToFolder = (folder) => {
        driveStore.navigateToFolder(folder)
    }

    /**
     * Navega para um nível específico do breadcrumb
     */
    const navigateToLevel = (index) => {
        driveStore.navigateToLevel(index)
    }

    /**
     * Volta para a pasta pai
     */
    const navigateBack = () => {
        driveStore.navigateBack()
    }

    /**
     * Reseta a navegação para a raiz
     */
    const resetNavigation = () => {
        driveStore.resetNavigation()
    }

    // =====================================
    // RETORNO DO COMPOSABLE
    // =====================================

    return {
        // Estado do store (reativo via storeToRefs)
        currentPath,
        currentItems,
        breadcrumbPath,
        isAtRoot,
        currentFolderContext,
        viewMode,

        // Funções de navegação
        navigateToFolder,
        navigateToLevel,
        navigateBack,
        resetNavigation,
        
        // Funções de preferências
        setViewMode: driveStore.setViewMode
    }
}