import { computed } from 'vue'

/**
 * Composable para truncar texto com ellipsis
 */
export function useTextTruncation() {
    /**
     * Trunca texto baseado no número máximo de caracteres
     * @param {string} text - Texto a ser truncado
     * @param {number} maxLength - Número máximo de caracteres (padrão: 30)
     * @param {string} suffix - Sufixo a ser adicionado (padrão: '...')
     * @returns {string} Texto truncado
     */
    const truncateText = (text, maxLength = 30, suffix = '...') => {
        if (!text || typeof text !== 'string') return ''
        
        if (text.length <= maxLength) return text
        
        return text.substring(0, maxLength - suffix.length) + suffix
    }

    /**
     * Cria um computed que trunca texto reativo
     * @param {Ref<string>} textRef - Referência reativa do texto
     * @param {number} maxLength - Número máximo de caracteres
     * @param {string} suffix - Sufixo a ser adicionado
     * @returns {ComputedRef<string>} Texto truncado reativo
     */
    const createTruncatedText = (textRef, maxLength = 30, suffix = '...') => {
        return computed(() => truncateText(textRef.value, maxLength, suffix))
    }

    /**
     * Trunca texto especificamente para dropdowns (mais conservador)
     * @param {string} text - Texto a ser truncado
     * @param {number} maxLength - Número máximo de caracteres (padrão: 25)
     * @returns {string} Texto truncado para dropdown
     */
    const truncateForDropdown = (text, maxLength = 25) => {
        return truncateText(text, maxLength, '...')
    }

    /**
     * Trunca texto para cards/grid items
     * @param {string} text - Texto a ser truncado
     * @param {number} maxLength - Número máximo de caracteres (padrão: 20)
     * @returns {string} Texto truncado para card
     */
    const truncateForCard = (text, maxLength = 20) => {
        return truncateText(text, maxLength, '...')
    }

    return {
        truncateText,
        createTruncatedText,
        truncateForDropdown,
        truncateForCard
    }
}