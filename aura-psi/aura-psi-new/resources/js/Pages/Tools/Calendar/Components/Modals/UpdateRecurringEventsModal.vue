<script setup>
// Ícones de ação
import { XIcon, PencilAltIcon, CalendarIcon, ArrowRightIcon, RefreshIcon } from '@heroicons/vue/outline';
import Modal from '@/Components/Modal.vue';
import Button from '@/Components/Button.vue';

// Props: nome do paciente (se quiser personalizar mensagem ou logs futuros)
const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    patient_name: {
        type: String,
        default: null
    },
    event: {
        type: Object,
        default: () => ({})
    }
})

// Emits para os três tipos de atualização (UX clara no template)
const emit = defineEmits(['close', 'update-this', 'update-future', 'update-all']);

// Importa o store para verificar se deve mostrar a opção "Todas as sessões do mês"
import { useCalendarStore } from '../../Stores/calendarStore';
import { computed } from 'vue';

const store = useCalendarStore();

// Verifica se deve mostrar a opção "Todas as sessões do mês"
const shouldShowUpdateAllOption = computed(() => {
    if (!props.event || !props.event.id) return false;
    
    // Pega todos os eventos do mesmo paciente no mês atual
    const patientMonthEvents = store.getPatientMonthEvents(props.event.patient_id);
    
    // Se o paciente tem apenas 1 evento no mês, não mostra a opção
    if (patientMonthEvents.length <= 1) return false;
    
    // Ordena os eventos do paciente por data e hora para encontrar o primeiro do mês
    const sortedPatientEvents = patientMonthEvents.sort((a, b) => {
        const dateA = new Date(`${a.date}T${a.time || '00:00'}`);
        const dateB = new Date(`${b.date}T${b.time || '00:00'}`);
        return dateA - dateB;
    });
    
    // Verifica se o evento atual é o primeiro do mês para este paciente
    const isFirstEventOfMonth = sortedPatientEvents[0].id === props.event.id;
    
    // Só mostra se for o primeiro evento do mês E se há outros eventos do mesmo paciente
    return isFirstEventOfMonth && patientMonthEvents.length > 1;
});

// Wrappers para deixar o template limpo
const closeModal = () => emit('close');
const updateThis = () => emit('update-this');
const updateFuture = () => emit('update-future');
const updateAll = () => emit('update-all');
</script>

<template>
    <Modal :show="show" @close="closeModal" maxWidth="xl">
        <div class="p-6 bg-white dark:bg-dark-eval-1 rounded-lg">
            <!-- Cabeçalho com ícone, título e botão fechar -->
            <div class="flex justify-between items-start mb-4">
                <div class="flex items-center gap-4">
                    <div class="flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-xl bg-indigo-100 dark:bg-indigo-500/20">
                        <PencilAltIcon class="h-6 w-6 text-aura_blue-main dark:text-aura_blue-light" aria-hidden="true" />
                    </div>
                    <div>
                        <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">
                            Reagendar Sessão
                        </h2>
                        <p class="text-sm text-gray-500 dark:text-gray-400">
                            Escolha abaixo quais sessões deseja reagendar.
                        </p>
                    </div>
                </div>
                <Button @click="closeModal" variant="secondary" class="shadow-none" :icon-only="true">
                    <XIcon class="size-5 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200" />
                </Button>
            </div>

            <!-- Opções de atualização de recorrência -->
            <div class="mt-6 space-y-4">
                <!-- Apenas esta sessão -->
                <button @click="updateThis" class="w-full text-left flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-dark-eval-3 hover:bg-gray-50 dark:hover:bg-dark-eval-2 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-dark-eval-1">
                    <CalendarIcon class="w-6 h-6 text-aura_blue-main flex-shrink-0" />
                    <div>
                        <strong class="font-semibold text-gray-800 dark:text-gray-200">Apenas esta sessão</strong>
                        <p class="text-sm text-gray-600 dark:text-gray-400">As outras sessões não serão alteradas.</p>
                    </div>
                </button>

                <!-- Esta e futuras sessões -->
                <button @click="updateFuture" class="w-full text-left flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-dark-eval-3 hover:bg-gray-50 dark:hover:bg-dark-eval-2 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-dark-eval-1">
                    <ArrowRightIcon class="w-6 h-6 text-aura_blue-main flex-shrink-0" />
                    <div>
                        <strong class="font-semibold text-gray-800 dark:text-gray-200">Esta sessão e sessões futuras</strong>
                        <p class="text-sm text-gray-600 dark:text-gray-400">As sessões passadas serão mantidas como estavam.</p>
                    </div>
                </button>

                <!-- Todas as sessões do mês - só mostra se for o primeiro evento do mês do paciente E se há outros eventos -->
                <button 
                    v-if="shouldShowUpdateAllOption"
                    @click="updateAll" 
                    class="w-full text-left flex items-center gap-4 p-4 rounded-lg border border-gray-200 dark:border-dark-eval-3 hover:bg-gray-50 dark:hover:bg-dark-eval-2 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 dark:focus:ring-offset-dark-eval-1"
                >
                    <RefreshIcon class="w-6 h-6 text-aura_blue-main flex-shrink-0" />
                    <div>
                        <strong class="font-semibold text-gray-800 dark:text-gray-200">Todas as sessões deste mês</strong>
                        <p class="text-sm text-gray-600 dark:text-gray-400">A alteração ocorrerá para todas as sessões deste mês.</p>
                    </div>
                </button>
            </div>
        </div>
    </Modal>
</template>
