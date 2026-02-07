/**
 * Utilitários para gerenciar scroll em componentes do Drive
 */

/**
 * Reseta o scroll horizontal de um container
 * @param {HTMLElement} container - Elemento container para resetar o scroll
 */
export const resetHorizontalScroll = (container) => {
    if (container) {
        container.scrollLeft = 0
    }
}

/**
 * Reseta o scroll horizontal da tabela em dispositivos móveis
 * @param {string} viewMode - Modo de visualização atual ('grid' ou 'list')
 */
export const resetTableScroll = (viewMode) => {
    // Verifica se está em dispositivo móvel e no modo lista
    if (window.innerWidth <= 768 && viewMode === 'list') {
        // Busca diretamente no DOM
        const tableContainer = document.querySelector('.overflow-x-auto')
        if (tableContainer) {
            resetHorizontalScroll(tableContainer)
        }
    }
}

/**
 * Scroll suave para um elemento específico
 * @param {HTMLElement} element - Elemento para fazer scroll
 * @param {Object} options - Opções de scroll
 */
export const smoothScrollTo = (element, options = {}) => {
    if (element) {
        element.scrollIntoView({
            behavior: 'smooth',
            block: 'nearest',
            inline: 'nearest',
            ...options
        })
    }
}