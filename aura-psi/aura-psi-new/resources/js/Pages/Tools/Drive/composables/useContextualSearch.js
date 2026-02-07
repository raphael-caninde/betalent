import { ref, computed, watch } from 'vue'
import { useDriveStore } from '../store/driveStore'
import { filterItems } from '../utils/fileUtils'

/**
 * Composable para gerenciar busca contextual baseada na pasta atual
 */
export function useContextualSearch() {
    
    const driveStore = useDriveStore()
    const searchQuery = ref('')

    // =====================================
    // COMPUTED PROPERTIES
    // =====================================

    /**
     * Itens filtrados baseados na busca atual
     */
    const filteredItems = computed(() => {
        return filterItems(driveStore.currentItems, searchQuery.value)
    })

    /**
     * Itens para exibir (filtrados ou todos da pasta atual)
     */
    const displayItems = computed(() => {
        if (searchQuery.value.trim()) {
            return filteredItems.value
        }
        return driveStore.currentItems
    })

    /**
     * Contexto da busca atual
     */
    const searchContext = computed(() => {
        if (!searchQuery.value.trim()) return null
        
        const totalResults = filteredItems.value.length
        const currentFolder = driveStore.currentPath.length > 0 
            ? driveStore.currentPath[driveStore.currentPath.length - 1].name 
            : 'Documentos'
        
        return {
            query: searchQuery.value,
            totalResults,
            currentFolder,
            isInSubfolder: driveStore.currentPath.length > 0,
            hasResults: totalResults > 0
        }
    })

    /**
     * Placeholder contextual para o input de busca
     */
    const searchPlaceholder = computed(() => {
        if (driveStore.currentPath.length > 0) {
            const currentFolder = driveStore.currentPath[driveStore.currentPath.length - 1].name
            return `Buscar em ${currentFolder}...`
        }
        return 'Procure por documentos'
    })

    /**
     * Verifica se há busca ativa
     */
    const hasActiveSearch = computed(() => {
        return searchQuery.value.trim().length > 0
    })

    // =====================================
    // METHODS
    // =====================================

    /**
     * Limpa a busca atual
     */
    const clearSearch = () => {
        searchQuery.value = ''
    }

    /**
     * Busca em toda a estrutura (volta para a raiz)
     */
    const searchInAllDocuments = () => {
        driveStore.resetNavigation()
    }

    /**
     * Executa busca com um termo específico
     */
    const search = (query) => {
        searchQuery.value = query
    }

    // =====================================
    // WATCHERS
    // =====================================

    /**
     * Opcional: Limpar busca quando navegar para pasta diferente
     * Descomente se quiser esse comportamento
     */
    // watch(() => driveStore.currentPath, (newPath, oldPath) => {
    //     if (hasActiveSearch.value && newPath.length !== oldPath.length) {
    //         clearSearch()
    //     }
    // }, { deep: true })

    // =====================================
    // RETURN
    // =====================================

    return {
        // Estado
        searchQuery,
        
        // Computed
        filteredItems,
        displayItems,
        searchContext,
        searchPlaceholder,
        hasActiveSearch,
        
        // Methods
        clearSearch,
        searchInAllDocuments,
        search
    }
}