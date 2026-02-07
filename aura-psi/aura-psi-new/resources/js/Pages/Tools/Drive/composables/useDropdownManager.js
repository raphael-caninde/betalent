import { ref } from 'vue'

// Estado global simples
const openDropdownId = ref(null)
const activeDropdowns = ref(new Set())

export function useDropdownManager() {
    // Registra uma nova instância de dropdown
    const registerDropdown = (id) => {
        activeDropdowns.value.add(id)
        return ref(false)
    }
    
    // Remove uma instância de dropdown
    const unregisterDropdown = (id) => {
        activeDropdowns.value.delete(id)
        if (openDropdownId.value === id) {
            openDropdownId.value = null
        }
    }
    
    // Abre um dropdown específico (fecha todos os outros)
    const openDropdown = (id) => {
        // Só permite abrir se o dropdown estiver registrado
        if (activeDropdowns.value.has(id)) {
            openDropdownId.value = id
        }
    }
    
    // Fecha um dropdown específico
    const closeDropdown = (id) => {
        if (openDropdownId.value === id) {
            openDropdownId.value = null
        }
    }
    
    // Fecha todos os dropdowns
    const closeAllDropdowns = () => {
        openDropdownId.value = null
    }
    
    // Toggle de um dropdown específico
    const toggleDropdown = (id) => {
        // Só permite toggle se o dropdown estiver registrado
        if (!activeDropdowns.value.has(id)) {
            return
        }
        
        if (openDropdownId.value === id) {
            openDropdownId.value = null
        } else {
            openDropdownId.value = id
        }
    }
    
    // Verifica se um dropdown específico está aberto
    const isDropdownOpen = (id) => {
        return openDropdownId.value === id && activeDropdowns.value.has(id)
    }
    
    // Limpa dropdowns órfãos (não registrados)
    const cleanupOrphanDropdowns = () => {
        if (openDropdownId.value && !activeDropdowns.value.has(openDropdownId.value)) {
            openDropdownId.value = null
        }
    }
    
    return {
        registerDropdown,
        unregisterDropdown,
        openDropdown,
        closeDropdown,
        closeAllDropdowns,
        toggleDropdown,
        isDropdownOpen,
        cleanupOrphanDropdowns,
        openDropdownId
    }
}