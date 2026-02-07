import { defineStore } from 'pinia';

export const useAppointmentGenerationStore = defineStore('appointmentGeneration', {
    state: () => {
        // Tenta recuperar o estado do localStorage
        const savedState = localStorage.getItem('appointment_generation_state');
        if (savedState) {
            try {
                return JSON.parse(savedState);
            } catch (e) {
                console.error('Erro ao carregar estado salvo:', e);
            }
        }
        
        // Estado padrão
        return {
            is_generating: false,
            patient_id: null,
            selected_patient: null,
            existing_review: false,
            review_data: null,
        };
    },
    actions: {
        setIsGenerating(isGenerating) {
            this.is_generating = isGenerating;
        },  
        setSelectedPatient(patient) {
            this.selected_patient = patient;
            this.patient_id = patient ? patient.id : null;
            this.persistState();
        },
        setExistingReview(existingReview) {
            this.existing_review = existingReview;
            this.persistState();
        },
        setReviewData(reviewData) {
            this.review_data = reviewData;
            this.persistState();
        },
        reset() {
            this.is_generating = false;
            this.patient_id = null;
            this.selected_patient = null;
            this.existing_review = false;
            this.review_data = null;
            localStorage.removeItem('appointment_generation_state');
            //this.persistState();
        },
   

        persistState() {
            try {
                localStorage.setItem('appointment_generation_state', JSON.stringify({
                    is_generating: this.is_generating,
                    patient_id: this.patient_id,
                    selected_patient: this.selected_patient,
                    existing_review: this.existing_review,
                    review_data: this.review_data,
                }));
            } catch (e) {
                console.error('Erro ao salvar estado:', e);
            }
        }
    },
    getters: {
        isGenerating: (state) => state.is_generating,
        patientId: (state) => state.patient_id,
        selectedPatient: (state) => state.selected_patient,
        existingReview: (state) => state.existing_review,
        reviewData: (state) => state.review_data,
        inReviewSession: (state) => state.in_review_session,
    },
});