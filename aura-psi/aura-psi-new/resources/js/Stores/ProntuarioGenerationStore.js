import { defineStore } from 'pinia';
import { toast } from 'vue3-toastify';
import { usePage } from '@inertiajs/vue3';

export const useProntuarioGenerationStore = defineStore('prontuarioGeneration', {
    state: () => {
        return {
            isGenerating: false,
            generatedProntuarioId: null,
            hasGenerated: false,
            selectedNote: null,
            echoChannels: {},
            listenersConfigured: false,
            generationStartTime: null,
            showNotification: false
        };
    },
    actions: {
        startGenerating() {
            // Garantir que o estado esteja limpo antes de iniciar
            this.isGenerating = false;
            this.hasGenerated = false;
            this.generatedProntuarioId = null;
            
            // Pequeno delay para garantir que o estado seja processado
            setTimeout(() => {
                this.isGenerating = true;
                this.hasGenerated = false;
                this.generationStartTime = new Date().toISOString();
            }, 100);
        },
        setProntuarioGenerated(prontuarioId) {
            this.isGenerating = false;
            this.hasGenerated = true;
            this.generatedProntuarioId = prontuarioId;
            this.generationStartTime = null;
        },
        setGenerationStartTime(timestamp) {
            this.generationStartTime = timestamp;
        },
        setShowNotification(show) {
            this.showNotification = show;
        },
        resetState() {
            // Limpa os estados em memória
            this.isGenerating = false;
            this.hasGenerated = false;
            this.generatedProntuarioId = null;
            this.selectedNote = null;
            this.generationStartTime = null;
            this.showNotification = false;
            // Força a limpeza do estado persistido no localStorage
            try {
                // Encontra a chave do localStorage usada pelo Pinia para esta store
                const storeKey = 'prontuarioGeneration';
                const piniaStorageKey = `pinia-${storeKey}`;
                
                // Remove os dados persistidos
                localStorage.removeItem(piniaStorageKey);
                
                console.log("Estado da store de prontuário resetado com sucesso");
            } catch (error) {
                console.error("Erro ao limpar dados persistidos da store:", error);
            }
        },
        setSelectedNote(note) {
            this.selectedNote = note;
        },

    },
    persist: true // Isso fará com que o estado persista no localStorage
}); 