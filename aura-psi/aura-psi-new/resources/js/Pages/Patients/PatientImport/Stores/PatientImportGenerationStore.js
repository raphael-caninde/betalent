import { defineStore } from 'pinia'

export const usePatientImportGenerationStore = defineStore('patientImportGeneration', {
    // Estado inicial
    state: () => ({
        isGenerating: false,
        lineImported: 0,
        totalLines: 0,
        success: false
    }),

    // Getters para acessar o estado de forma computada ou direta
    getters: {
        getIsGenerating: (state) => state.isGenerating,
        getLineImported: (state) => state.lineImported,
        getTotalLines: (state) => state.totalLines,
        getSuccess: (state) => state.success,
        
        /**
         * Calcula o progresso da importação como uma porcentagem.
         * @returns {number} O progresso de 0 a 100.
         */
        getImportProgress(state) {
            if (state.totalLines <= 0) return 0
            return Math.round((state.lineImported / state.totalLines) * 100)
        }
    },

    // Ações para modificar o estado
    actions: {
        /**
         * Define o estado de "geração" da importação.
         * @param {boolean} status
         */
        setIsGenerating(status) {
            this.isGenerating = status
            // Se estamos parando a geração, reseta o progresso
            if (!status) {
                this.resetProgress()
            }
        },
        
        /**
         * Atualiza os contadores de progresso da importação.
         * @param {{ imported: number, total: number }} progress
         */
        setImportProgress({ imported, total }) {
            this.lineImported = imported
            this.totalLines = total
        },
        
        /**
         * Marca a importação como concluída com sucesso.
         */
        setImportSuccess() {
            this.success = true
            this.isGenerating = false
        },
        
        /**
         * Reseta apenas os contadores de progresso.
         */
        resetProgress() {
            this.lineImported = 0
            this.totalLines = 0
            this.success = false
        }
    }
})