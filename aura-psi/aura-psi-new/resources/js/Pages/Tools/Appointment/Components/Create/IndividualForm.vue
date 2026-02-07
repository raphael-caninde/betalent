<script setup>
import { CalendarIcon, XIcon, SearchIcon, ArrowRightIcon, CurrencyDollarIcon, ClockIcon } from '@heroicons/vue/outline';
import { router, useForm } from '@inertiajs/vue3';
import Label from '@/Components/FormComponentes/Label.vue';
import Input from '@/Components/FormComponentes/Input.vue';
import { onMounted, ref, watch } from 'vue';
import { toast } from 'vue3-toastify';
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue';
import { computed } from 'vue';
import { formatDate } from '@/Composables/AuraUtils';

const props = defineProps({
    show: {
        type: Boolean,
        default: false
    },
    patients: {
        type: Array,
        default: []
    }
});

const emit = defineEmits(['close']);
const currentStep = ref(1); // 1: Paciente, 2: Configurações, 3: Datas, 4: Confirmação
const searchQuery = ref('')
const selectedPatient = ref(null)

// Opções de recorrência para as sessões
const recurrenceOptions = [
    { id: 'weekly', label: 'Semanal' },
    { id: 'biweekly', label: 'Quinzenal' },
    { id: 'monthly', label: 'Mensal' },
    { id: 'custom', label: 'Personalizado' }
];

const filteredPatients = computed(() => {
    const query = searchQuery.value.toLowerCase().trim()
    if (!query) return props.patients

    return props.patients.filter(patient =>
        patient.name.toLowerCase().includes(query) || (patient.phone && patient.phone.toLowerCase().includes(query))
    )
})

const form = useForm({
    patient_id: null,
    appointment_type: 'individual',
    default_start_time: '',
    default_end_time: '',
    recurrence: 'weekly', // Adicionado: tipo de recorrência padrão
    session_price: '', // Adicionado: valor da sessão
    appointments: [{
        date: '',
        start_time: '',
        end_time: '',
    }],
    google_calendar_sync_enabled: false,
    meet_conference: false,
    sync_with_finance: false,
    automatic_reminder: false,
});

function closeIndividualSessions() {
    currentStep.value = 1;
    form.reset();
    emit('close');
}

function nextStep() {
    if (currentStep.value === 1 && !form.patient_id) {
        toast.error('Selecione um paciente para continuar');
        return;
    }
    
    // Validação da etapa de configurações
    if (currentStep.value === 2) {
        if (!form.recurrence) {
            toast.error('Selecione a recorrência das sessões');
            return;
        }
        if (!form.session_price) {
            toast.error('Informe o valor da sessão');
            return;
        }
    }
    
    // Validação da etapa de datas (nova)
    if (currentStep.value === 3) {
        // Verificar se todas as sessões têm data e horário definidos
        const invalidSessions = form.appointments.filter(
            appointment => !appointment.date || !appointment.start_time
        );
        
        if (form.appointments.length === 0) {
            toast.error('Adicione pelo menos uma sessão para continuar');
            return;
        }
        
        if (invalidSessions.length > 0) {
            toast.error(`Preencha a data e horário de todas as sessões (${invalidSessions.length} pendentes)`);
            return;
        }
        
        // Verificar se as sessões com confirmação automática têm data de confirmação
        const invalidConfirmations = form.appointments.filter(
            appointment => appointment.auto_confirm_presence && !appointment.confirm_datetime
        );
        
        if (invalidConfirmations.length > 0) {
            toast.error(`Defina a data de confirmação para todas as sessões com confirmação automática (${invalidConfirmations.length} pendentes)`);
            return;
        }
    }
    
    if (currentStep.value < 4) { // Agora são 4 etapas
        currentStep.value++;
    }
}

function prevStep() {
    if (currentStep.value > 1) {
        currentStep.value--;
    }
}

function addAppointment() {
    // Se for a primeira sessão ou se a primeira sessão já tiver data,
    // adicione normalmente
    if (form.appointments.length === 0 || form.appointments[0].date) {
        form.appointments.push({
            date: '',
            start_time: form.default_start_time || '',
            end_time: form.default_end_time || '',
            automatic_reminder: form.automatic_reminder,
            automatic_reminder_datetime: '',
            sync_with_finance: form.sync_with_finance,
            finance_reminder_datetime: '',
        });
    } else {
        // Se a primeira sessão ainda não tiver data, apenas foque nela
        toast.info('Preencha a data da primeira sessão para continuar');
    }
}

function removeAppointment(index) {
    form.appointments.splice(index, 1);
}

function formattedCreatedAt(date){
    const parsedDate = new Date(date);
    const now = new Date();

    // Calcula a diferença em milissegundos
    const diffInMs = now - parsedDate;
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInDays / 365);

    // Lógica para exibir o tempo apropriado
    if (diffInMinutes < 60) {
        return `Adicionado(a) há ${diffInMinutes} minuto${diffInMinutes > 1 ? 's' : ''}`;
    } else if (diffInHours < 24) {
        return `Adicionado(a) há ${diffInHours} hora${diffInHours > 1 ? 's' : ''}`;
    } else if (diffInDays < 30) {
        return `Adicionado(a) há ${diffInDays} dia${diffInDays > 1 ? 's' : ''}`;
    } else if (diffInDays < 365) {
        return `Adicionado(a) há ${diffInMonths} mês${diffInMonths > 1 ? 'es' : ''}`;
    } else {
        return `Adicionado(a) há ${diffInYears} ano${diffInYears > 1 ? 's' : ''}`;
    }
}

function selectPatient(patient) {
    form.patient_id = patient.id;
    selectedPatient.value = patient;

    form.default_start_time = patient.settings.appointment_start;
    form.default_end_time = patient.settings.appointment_end;
    
    // Se o paciente já tiver um valor de sessão configurado, use-o
    if (patient.settings && patient.settings.value) {
        form.session_price = patient.settings.value;
    }
}

function generateSessionsUntilEndOfMonth() {
    // Verificar se existe pelo menos uma sessão com data definida
    if (!form.appointments[0] || !form.appointments[0].date) {
        return; // Retorna silenciosamente se não houver data definida
    }

    const firstSession = form.appointments[0];
    const firstDate = new Date(firstSession.date);
    const dayOfWeek = firstDate.getDay(); // 0 = domingo, 1 = segunda, etc.
    
    // Se a primeira sessão não tiver horário e houver um horário padrão, use-o
    if (!firstSession.start_time && form.default_start_time) {
        firstSession.start_time = form.default_start_time;
    }
    if (!firstSession.end_time && form.default_end_time) {
        firstSession.end_time = form.default_end_time;
    }
    
    // Verificar se o lembrete automático está ativado na primeira sessão
    const automaticReminderEnabled = form.automatic_reminder;
    
    // Obter a data do último dia do mês
    const lastDayOfMonth = new Date(firstDate.getFullYear(), firstDate.getMonth() + 1, 0);
    
    // Armazenar a primeira sessão
    const primarySession = { ...form.appointments[0] };

    // Limpar as sessões existentes exceto a primeira
    form.appointments = [primarySession];
    
    // Definir o intervalo com base na recorrência
    let intervalDays = 7; // padrão para semanal
    if (form.recurrence === 'biweekly') {
        intervalDays = 14; // quinzenal
    } else if (form.recurrence === 'monthly') {
        intervalDays = 30; // aproximadamente mensal (4 semanas)
    }
    
    // Criar sessões adicionais até o final do mês
    let currentDate = new Date(firstDate);
    currentDate.setDate(currentDate.getDate() + intervalDays); // Começar um intervalo após a primeira sessão
    
    while (currentDate <= lastDayOfMonth) {
        // Formatar a data para YYYY-MM-DD
        const formattedDate = currentDate.toISOString().split('T')[0];
        
        // Configurar a data/hora para o lembrete automático (24h antes)
        let confirmDateTime = '';
        
        if (automaticReminderEnabled) {
            const defaultReminderHour = form.default_start_time.split(':')[0];
            const defaultReminderTime = new Date(currentDate);
            defaultReminderTime.setHours(defaultReminderHour - 3);
            confirmDateTime = defaultReminderTime.toISOString().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }).slice(0, 16);
        }

        let syncWithFinanceDateTime = '';
        if (form.sync_with_finance) {
            const defaultSyncHour = form.default_start_time.split(':')[0];
            const defaultSyncTime = new Date(currentDate);
            defaultSyncTime.setHours(defaultSyncHour - 3);
            syncWithFinanceDateTime = defaultSyncTime.toISOString().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }).slice(0, 16);
        }
        
        // Adicionar nova sessão
        form.appointments.push({
            date: formattedDate,
            start_time: primarySession.start_time || form.default_start_time || '',
            end_time: primarySession.end_time || form.default_end_time || '',
            automatic_reminder: automaticReminderEnabled, // Herda o valor da primeira sessão
            automatic_reminder_datetime: confirmDateTime, // Data de confirmação 24h antes se estiver habilitado
            sync_with_finance: form.sync_with_finance,
            finance_reminder_datetime: syncWithFinanceDateTime,
        });
        
        // Avançar para a próxima data com base no intervalo
        currentDate.setDate(currentDate.getDate() + intervalDays);
    }
    
    // Também verifica e atualiza a data de confirmação da primeira sessão
    if (automaticReminderEnabled && primarySession.date && (primarySession.start_time || form.default_start_time)) {
        const firstSessionDate = new Date(primarySession.date);
        const sessionTime = primarySession.start_time || form.default_start_time;
        
        if (sessionTime) {
            const [hours, minutes] = sessionTime.split(':').map(Number);
            firstSessionDate.setHours(hours, minutes, 0, 0);
        }
        
        // Subtrair 24 horas
        firstSessionDate.setHours(firstSessionDate.getHours() - 24);
    }
    
    // Notification apenas se sessões foram geradas
    if (form.appointments.length > 1) {
        toast.success(`Foram geradas ${form.appointments.length - 1} sessões até o final do mês`);
    }
}

// Adiciona uma sessão vazia ao iniciar
onMounted(() => {
    if (form.appointments.length === 0) {
        form.appointments = [{
            date: '',
            start_time: '',
            end_time: '',
        }];
    }
});

function createIndividualSession() {
    form.post(route('sessions.store'), {
        onSuccess: () => {
            toast.success('Sessões criadas com sucesso!');
            closeIndividualSessions();
        },
        onError: (errors) => {
            console.error('Erros:', errors);
            toast.error('Erro ao criar sessões');
        }
    });
}

// Adicione este watcher para monitorar mudanças na data da primeira sessão
watch(() => form.appointments[0]?.date, (newDate) => {
    if (newDate) {
        // Se o horário padrão do paciente estiver definido, use-o para a primeira sessão
        if (form.default_start_time && !form.appointments[0].start_time) {
            form.appointments[0].start_time = form.default_start_time;

            if (form.automatic_reminder) {
                const defaultReminderHour = form.default_start_time.split(':')[0];
                const defaultReminderTime = new Date(newDate);
                defaultReminderTime.setHours(defaultReminderHour - 3);
                form.appointments[0].automatic_reminder_datetime = defaultReminderTime.toISOString().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }).slice(0, 16);
            }

            if (form.sync_with_finance) {
                const defaultSyncHour = form.default_start_time.split(':')[0];
                const defaultSyncTime = new Date(newDate);
                defaultSyncTime.setHours(defaultSyncHour - 3);
                form.appointments[0].finance_reminder_datetime = defaultSyncTime.toISOString().toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }).slice(0, 16);
            }
        }

        if (form.default_end_time && !form.appointments[0].end_time) {
            form.appointments[0].end_time = form.default_end_time;
        }
        
        // Pequeno delay para garantir que a interface responda bem
        setTimeout(() => {
            generateSessionsUntilEndOfMonth();
        }, 300);
    }
});

// Formatar o valor da sessão para moeda brasileira
function formatCurrency(value) {
    if (!value) return 'R$ 0,00';
    
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(value);
}

// Computed para o valor total das sessões
const totalSessionsValue = computed(() => {
    if (!form.session_price || !form.appointments.length) return 0;
    return form.session_price * form.appointments.length;
});

const config = {
    masked: false,
    prefix: '',
    suffix: '',
    thousands: ',',
    decimal: '.',
    precision: 2,
    disableNegative: false,
    disabled: false,
    min: null,
    max: null,
    allowBlank: false,
    minimumNumberOfCharacters: 0,
    shouldRound: true,
    focusOnRight: false,
}

watch(() => form.automatic_reminder, (newVal) => {
    if (newVal == false) {
        form.appointments.forEach(appointment => {
            appointment.automatic_reminder_datetime = '';
        });
    }
});
</script>

<template>
    <div v-show="show" class="w-full p-4 shadow-md rounded-xl bg-white dark:bg-dark-eval-1 space-y-4">
        <!-- Cabeçalho -->
        <div class="w-full flex items-center justify-between">
            <div class="w-full flex items-center justify-start gap-2">
                <div class="p-2 rounded-md border border-gray-200 dark:border-gray-600 bg-gray-100 dark:bg-dark-eval-1 text-gray-600 dark:text-gray-300">
                    <CalendarIcon class="size-6" />
                </div>
                <div>
                    <p class="text-base font-semibold text-gray-900 dark:text-gray-100">
                        Criando sessões avulsas
                    </p>
                    <p class="text-xs text-gray-600 dark:text-gray-400">
                        Para sessões que não pertencem à um pacote
                    </p>
                </div>
            </div>

            <button @click="closeIndividualSessions" class="text-sm p-2 hover:bg-gray-100 rounded-lg 
            dark:hover:bg-dark-eval-0 text-gray-600 dark:text-gray-400 transition duration-300">
                <XIcon class="size-4" />
            </button>
        </div>

        <!-- Divider -->
        <div class="w-full border-b border-gray-200 dark:border-gray-600"></div>

        <!-- Indicador de progresso -->
        <div class="flex items-center justify-between px-2">
            <div class="flex flex-col items-center">
                <div class="w-8 h-8 rounded-full flex items-center justify-center" 
                    :class="currentStep >= 1 ? 'bg-aura_blue-main text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'">
                    1
                </div>
                <span class="text-xs mt-1" :class="currentStep >= 1 ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-500 dark:text-gray-400'">
                    Paciente
                </span>
            </div>
            
            <div class="flex-1 h-1 mx-2" :class="currentStep >= 2 ? 'bg-aura_blue-main dark:bg-indigo-500' : 'bg-gray-200 dark:bg-gray-700'"></div>
            
            <div class="flex flex-col items-center">
                <div class="w-8 h-8 rounded-full flex items-center justify-center" 
                    :class="currentStep >= 2 ? 'bg-aura_blue-main text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'">
                    2
                </div>
                <span class="text-xs mt-1" :class="currentStep >= 2 ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-500 dark:text-gray-400'">
                    Configurações
                </span>
            </div>
            
            <div class="flex-1 h-1 mx-2" :class="currentStep >= 3 ? 'bg-aura_blue-main dark:bg-indigo-500' : 'bg-gray-200 dark:bg-gray-700'"></div>
            
            <div class="flex flex-col items-center">
                <div class="w-8 h-8 rounded-full flex items-center justify-center" 
                    :class="currentStep >= 3 ? 'bg-aura_blue-main text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'">
                    3
                </div>
                <span class="text-xs mt-1" :class="currentStep >= 3 ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-500 dark:text-gray-400'">
                    Datas
                </span>
            </div>
            
            <div class="flex-1 h-1 mx-2" :class="currentStep >= 4 ? 'bg-aura_blue-main dark:bg-indigo-500' : 'bg-gray-200 dark:bg-gray-700'"></div>
            
            <div class="flex flex-col items-center">
                <div class="w-8 h-8 rounded-full flex items-center justify-center" 
                    :class="currentStep >= 4 ? 'bg-aura_blue-main text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'">
                    4
                </div>
                <span class="text-xs mt-1" :class="currentStep >= 4 ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-500 dark:text-gray-400'">
                    Resumo
                </span>
            </div>
        </div>

        <!-- Divider -->
        <div class="w-full border-b border-gray-200 dark:border-gray-600"></div>

        <!-- Conteúdo do formulário baseado na etapa -->
        <div class="w-full">
            <form @submit.prevent="createIndividualSession" class="w-full space-y-4">
                <!-- Etapa 1: Seleção do Paciente -->
                <div v-if="currentStep === 1" class="space-y-3">
                    <div class="w-full space-y-2">
                        <InputIconWrapper>
                            <template #icon>
                                <SearchIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
                            </template>
                            <Input withIcon v-model="searchQuery" type="text" placeholder="Pesquise pelo nome do paciente"
                            class="rounded-xl block w-full bg-transparent dark:bg-transparent"/>
                        </InputIconWrapper>

                        <div v-if="searchQuery">
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                Resultados com <span class="text-indigo-600 font-semibold">"{{ searchQuery }}"</span>
                            </p>
                        </div>
                    </div>

                    <div v-if="filteredPatients.length > 0">
                        <div v-for="patient in filteredPatients" :key="patient.id"
                            @click="selectPatient(patient)"
                            class="group relative overflow-hidden rounded-xl transition-all
                            duration-300 border border-gray-200 dark:border-gray-600 hover:bg-gray-100
                            dark:hover:bg-dark-eval-2 cursor-pointer"
                            :class="{
                                'bg-indigo-50 dark:bg-indigo-900/20 border-indigo-500': form.patient_id === patient.id,
                                'bg-gray-50 dark:bg-dark-eval-1': form.patient_id !== patient.id
                            }">
                            <div class="px-4 py-2">
                                <!-- Cabeçalho -->
                                <div class="flex items-center justify-between">
                                    <div class="flex items-center gap-3">
                                        <div class="flex flex-col">
                                            <h3 class="text-sm font-semibold" 
                                                :class="{'text-indigo-600 dark:text-indigo-400': form.patient_id === patient.id,
                                                        'text-gray-900 dark:text-white': form.patient_id !== patient.id}">
                                                {{ patient.name }}
                                            </h3>

                                            <div class="text-xs flex items-center text-gray-500 dark:text-gray-400">
                                                {{ formattedCreatedAt(patient.created_at) }}
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Indicador de seleção -->
                                    <div v-if="form.patient_id === patient.id" 
                                        class="flex items-center justify-center w-6 h-6 rounded-full bg-aura_blue-main">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor">
                                            <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                                        </svg>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                
                <!-- Etapa 2: Configurações (NOVA) -->
                <div v-if="currentStep === 2" class="space-y-4">
                    <div class="space-y-4">
                        <!-- Recorrência (alterado para select) -->
                        <div class="space-y-2">
                            <div class="flex items-center gap-2">
                                <ClockIcon class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                <Label for="recurrence" class="text-sm font-medium">Recorrência das sessões</Label>
                            </div>
                            
                            <div class="w-full">
                                <select 
                                    id="recurrence"
                                    v-model="form.recurrence"
                                    class="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"
                                >
                                    <option v-for="option in recurrenceOptions" :key="option.id" :value="option.id">
                                        {{ option.label }}
                                    </option>
                                </select>
                            </div>

                            <p class="text-xs text-gray-500 dark:text-gray-400">
                                Defina com qual frequência as sessões serão realizadas.
                            </p>
                        </div>
                        
                        <!-- Valor da sessão -->
                        <div class="space-y-2">
                            <div class="flex items-center gap-2">
                                <CurrencyDollarIcon class="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
                                <Label class="text-sm font-medium">Valor da sessão</Label>
                            </div>
                            
                            <div class="relative">
                                <money3 v-model="form.session_price" v-bind="config"
                                    class="border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-transparent dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500">
                                </money3>
                            </div>

                            <p class="text-xs text-gray-500 dark:text-gray-400">
                                Este valor será cobrado em cada sessão do paciente.
                            </p>
                        </div>

                        <div class="space-y-2">
                            <label class="inline-flex items-center cursor-pointer">
                                <input v-model="form.automatic_reminder" type="checkbox" value="" class="sr-only peer">
                                <div
                                    class="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600">
                                </div>
                                <span class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">
                                    Mensagem de presença automática
                                </span>
                            </label>
                            <span class="text-sm text-red-500">{{ form.errors.automatic_reminder }}</span>
                        </div>

                        <!-- Sincronizar com o Financeiro -->
                        <div class="space-y-2">
                            <div class="relative">
                                <label class="inline-flex items-center cursor-pointer">
                                    <input v-model="form.sync_with_finance" type="checkbox" value="" class="sr-only peer">
                                    <div
                                        class="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600">
                                    </div>
                                    <span class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">Sincronizar com o Financeiro da Aura</span>
                                </label>
                                <span class="text-sm text-red-500">{{ form.errors.sync_with_finance }}</span>
                            </div>
                        </div>

                        <!-- Sincronizar com o Google Agenda -->
                        <div class="space-y-2">
                            <div class="relative">
                                <label class="inline-flex items-center cursor-pointer">
                                    <input @change="verifyGoogleCalendarSync" v-model="form.google_calendar_sync_enabled" type="checkbox" value="" class="sr-only peer">
                                    <div
                                        class="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600">
                                    </div>
                                    <span class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">Sincronizar com o Google Agenda</span>
                                </label>
                                <span class="text-sm text-red-500">{{ form.errors.google_calendar_sync_enabled }}</span>
                            </div>
                        </div>

                        <!-- Sincronizar com o Google Meet -->
                        <div class="space-y-2">
                            <div class="relative">
                                <div v-show="form.google_calendar_sync_enabled">
                                    <label class="inline-flex items-center cursor-pointer">
                                        <input v-model="form.meet_conference" type="checkbox" value="" class="sr-only peer">
                                        <div class="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                                        <span class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">
                                            Gerar link do Google Meet automaticamente
                                        </span>
                                    </label>
                                    <span class="text-sm text-red-500">{{ form.errors.meet_conference }}</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Etapa 3: Datas das Sessões (movido da etapa 2) -->
                <div v-if="currentStep === 3" class="space-y-4">
                    <!-- Mensagem informativa sobre a geração automática -->
                    <div class="bg-blue-50 dark:bg-blue-900/20 p-3 rounded-xl border border-blue-200 dark:border-blue-800">
                        <div class="flex items-start gap-2">
                            <div class="text-blue-500 mt-0.5">
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                    <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd" />
                                </svg>
                            </div>
                            <div>
                                <p class="text-sm text-blue-700 dark:text-blue-300 font-medium">Geração automática de sessões</p>
                                <p class="text-xs text-blue-600 dark:text-blue-400 mt-1">
                                    Ao adicionar uma data, o sistema automaticamente gerará sessões com recorrência 
                                    {{ form.recurrence === 'weekly' ? 'semanal' : 
                                       form.recurrence === 'biweekly' ? 'quinzenal' : 
                                       form.recurrence === 'monthly' ? 'mensal' : 'personalizada' }} 
                                    até o final do mês.
                                </p>
                            </div>
                        </div>
                    </div>
                    
                    <!-- Lista de sessões -->
                    <div v-if="form.appointments.length > 0" class="space-y-3">
                        <div class="flex items-center justify-between">
                            <h4 class="text-sm font-medium text-gray-700 dark:text-gray-300">Sessões</h4>
                            <span class="text-xs text-gray-500 dark:text-gray-400">
                                {{ form.appointments.length }} {{ form.appointments.length > 1 ? 'sessões' : 'sessão' }}
                            </span>
                        </div>
                        
                        <div v-for="(appointment, index) in form.appointments" :key="index" 
                            class="p-4 border border-gray-300 dark:border-gray-700 rounded-xl space-y-4">
                            <div class="flex justify-between items-center">
                                <h4 class="text-sm font-medium">
                                    Sessão {{ index + 1 }}
                                </h4>
                                <button
                                    v-if="index > 0"
                                    @click="form.appointments.splice(index, 1)"
                                    type="button"
                                    class="text-red-500 hover:text-red-700">
                                    <XIcon class="size-4" />
                                </button>
                            </div>
                            
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div class="space-y-2">
                                    <Label :for="'date-'+index">Data</Label>
                                    <Input type="date" 
                                        :id="'date-'+index" 
                                        v-model="appointment.date" 
                                        class="w-full" />
                                </div>
                                <div class="space-y-2">
                                    <Label :for="'start_time-'+index">Horário</Label>
                                    <Input type="time" 
                                        :id="'start_time-'+index" 
                                        v-model="appointment.start_time" 
                                        class="w-full" />
                                </div>
                            </div>

                           <div class="w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div v-if="form.automatic_reminder" class="space-y-2">
                                <Label>Data e horário da mensagem de confirmação</Label>
                                <Input type="datetime-local" v-model="form.appointments[index].automatic_reminder_datetime" class="w-full" />
                            </div>
                            <div v-if="form.sync_with_finance" class="space-y-2">
                                <Label>Data e horário da mensagem de cobrança</Label>
                                <Input type="datetime-local" v-model="form.appointments[index].finance_reminder_datetime" class="w-full" />
                            </div>
                           </div>
                        </div>
                    </div>
                    
                    <!-- Botão para adicionar sessão manualmente -->
                    <button type="button" 
                        @click="addAppointment"
                        class="w-full p-2 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-xl
                        text-gray-600 dark:text-gray-400 hover:border-indigo-500 dark:hover:border-indigo-500
                        hover:text-indigo-500 dark:hover:text-indigo-500 transition-colors duration-300">
                        + Adicionar sessão
                    </button>
                </div>

                <!-- Etapa 4: Confirmação (movido da etapa 3) -->
                <div v-if="currentStep === 4" class="space-y-4">
                    <div class="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl space-y-4">
                        <div class="space-y-2">
                            <h4 class="font-medium">Resumo das sessões</h4>
                            <div class="space-y-1">
                                <p class="text-sm">
                                    <span class="text-gray-600 dark:text-gray-400">- Paciente: </span>
                                    <span class="font-medium">
                                        {{ props.patients.find(p => p.id === form.patient_id)?.name }}
                                    </span>
                                </p>
                                <p class="text-sm">
                                    <span class="text-gray-600 dark:text-gray-400">- Recorrência: </span>
                                    <span class="font-medium">
                                        {{ form.recurrence === 'weekly' ? 'Semanal' : 
                                           form.recurrence === 'biweekly' ? 'Quinzenal' : 
                                           form.recurrence === 'monthly' ? 'Mensal' : 'Personalizada' }}
                                    </span>
                                </p>
                                <p class="text-sm">
                                    <span class="text-gray-600 dark:text-gray-400">- Valor por sessão: </span>
                                    <span class="font-medium">{{ formatCurrency(form.session_price) }}</span>
                                </p>
                                <p class="text-sm">
                                    <span class="text-gray-600 dark:text-gray-400">- Total de sessões: </span>
                                    <span class="font-medium">{{ form.appointments.length }}</span>
                                </p>
                                <p class="text-sm">
                                    <span class="text-gray-600 dark:text-gray-400">- Valor total: </span>
                                    <span class="font-medium text-green-600 dark:text-green-400">
                                        {{ formatCurrency(totalSessionsValue) }}
                                    </span>
                                </p>
                            </div>
                        </div>

                        <div class="space-y-2">
                            <h5 class="text-sm font-medium">Datas agendadas:</h5>
                            <div class="space-y-1 max-h-48 overflow-y-auto pr-2">
                                <p v-for="(appointment, index) in form.appointments" :key="index" 
                                    class="text-sm text-gray-600 dark:text-gray-400">
                                    - Sessão {{ index + 1 }}: {{ formatDate(appointment.date) }}, às {{ appointment.start_time }}
                                </p>
                            </div>
                        </div>

                        <div class="space-y-2">
                            <h5 class="text-sm font-medium">Mensagem de confirmação automática:</h5>
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                - {{ form.automatic_reminder ? 'Sim' : 'Não' }}
                            </p>
                        </div>

                        <!-- Sincronizar com o Google Agenda -->
                        <div class="space-y-2">
                            <h5 class="text-sm font-medium">Sincronizar com o Google Agenda:</h5>
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                - {{ form.google_calendar_sync_enabled ? 'Sim' : 'Não' }}
                            </p>
                        </div>

                        <!-- Sincronizar com o Google Meet -->
                        <div class="space-y-2">
                            <h5 class="text-sm font-medium">Gerar link do Google Meet automaticamente:</h5>
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                - {{ form.meet_conference ? 'Sim' : 'Não' }}
                            </p>
                        </div>

                        <!-- Sincronizar com o financeiro -->
                        <div class="space-y-2">
                            <h5 class="text-sm font-medium">Sincronizar com o financeiro:</h5>
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                - {{ form.sync_with_finance ? 'Sim' : 'Não' }}
                            </p>
                        </div>

                        <!-- Cobranças automáticas -->
                        <div class="space-y-2">
                            <h5 class="text-sm font-medium">Mensagem de cobrança automática:</h5>
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                - {{ form.sync_with_finance ? 'Sim' : 'Não' }}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Botões de navegação -->
                <div class="pt-3 flex justify-between">
                    <button 
                        type="button"
                        v-if="currentStep > 1" 
                        @click="prevStep" 
                        class="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-xl shaddow-md
                        text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800
                        transition duration-300">
                        Voltar
                    </button>
                    <div v-else></div>

                    <div>
                        <button 
                            type="button"
                            v-if="currentStep < 4" 
                            @click="nextStep" 
                            :disabled="
                                (currentStep === 1 && !form.patient_id) || 
                                (currentStep === 2 && (!form.recurrence || !form.session_price)) ||
                                (currentStep === 3 && (
                                    form.appointments.length === 0 || 
                                    form.appointments.some(a => !a.date || !a.start_time) ||
                                    form.appointments.some(a => a.auto_confirm_presence && !a.confirm_datetime)
                                ))
                            "
                            class="flex items-center justify-center gap-2 px-4 py-2 bg-aura_blue-main text-white rounded-xl shaddow-md hover:bg-aura_blue-dark disabled:opacity-50 disabled:cursor-not-allowed
                            transition duration-300">
                            Próximo
                            <ArrowRightIcon class="size-4" />
                        </button>
                        
                        <button 
                            type="submit"
                            v-else
                            :disabled="form.processing"
                            class="px-4 py-2 bg-green-600 text-white rounded-xl shaddow-md hover:bg-green-700 disabled:opacity-75
                            transition duration-300">
                            {{ form.processing ? 'Criando...' : 'Criar sessões' }}
                        </button>
                    </div>
                </div>
            </form>
        </div>
    </div>
</template>