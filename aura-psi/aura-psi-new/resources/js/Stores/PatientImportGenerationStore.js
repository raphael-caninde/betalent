import { defineStore } from 'pinia';

export const usePatientImportGenerationStore = defineStore('patientImportGeneration', {
    state: () => ({
        is_generating: false,
        message: null,
        progress: 0,
        totalLines: 0,
        lineImported: 0,
        success: false,
    }),
    actions: {
        setIsGenerating(isGenerating) {
            this.is_generating = isGenerating;
        },

        getIsGenerating() {
            return this.is_generating;
        },

        setProgress(progress) {
            this.progress = progress;
        },

        getProgress() {
            return this.progress;
        },

        setTotalLines(totalLines) {
            this.totalLines = totalLines;
        },

        getTotalLines() {
            return this.totalLines;
        },

        setLineImported(lineImported) {
            this.lineImported = lineImported;
        },

        getLineImported() {
            return this.lineImported;
        },

        setSuccess(success) {
            this.success = success;
        },

        getSuccess() {
            return this.success;
        },

        reset() {
            this.is_generating = false;
            this.message = null;
            this.success = false;
            this.progress = 0;
            this.totalLines = 0;
            this.lineImported = 0;
        },
    },
});