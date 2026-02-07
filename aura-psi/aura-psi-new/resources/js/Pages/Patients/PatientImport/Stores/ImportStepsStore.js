import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { toast } from 'vue3-toastify'

export const useImportStepsStore = defineStore('importSteps', () => {
    // --- STATE (sem persistência) ---
    const state = ref({
        currentStep: 1,
        step1Done: false,
        step2Done: false,
    })

    // --- GETTERS ---
    const currentStep = computed(() => state.value.currentStep)
    const isStep1Done = computed(() => state.value.step1Done)
    const isStep2Done = computed(() => state.value.step2Done)

    // --- ACTIONS ---
    function goToStep(step) {
        if (step === 2 && !state.value.step1Done) {
            toast.info('Primeiro, baixe o modelo para continuar.')
            return
        }
        if (step === 3 && (!state.value.step1Done || !state.value.step2Done)) {
            toast.info('Conclua as instruções para poder enviar o arquivo.')
            return
        }
        state.value.currentStep = step
    }

    function completeStep1() {
        state.value.step1Done = true
        goToStep(2) // mantém auto avanço se quiser o mesmo comportamento
    }

    function completeStep2() {
        state.value.step2Done = true
        goToStep(3) // mantém auto avanço
    }

    function resetSteps() {
        state.value.currentStep = 1
        state.value.step1Done = false
        state.value.step2Done = false
    }

    return {
        currentStep,
        isStep1Done,
        isStep2Done,
        goToStep,
        completeStep1,
        completeStep2,
        resetSteps,
    }
})
