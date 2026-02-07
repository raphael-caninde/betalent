<script setup>
import Modal from "@/Components/Modal.vue";
import { computed, watch, ref } from "vue";
import { usePage, router } from "@inertiajs/vue3";
import InputError from "@/Components/FormComponentes/InputError.vue";
import { toast } from "vue3-toastify";
import {
    CalendarIcon,
    ClockIcon,
    CheckCircleIcon,
    InformationCircleIcon,
    XIcon,
    PencilIcon,
    UserIcon,
    TrashIcon,
} from "@heroicons/vue/outline";
import { calculateDuration, complexFormatDate } from "@/Composables/AuraUtils";
import Button from "@/Components/Button.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import Checkbox from "@/Components/FormComponentes/Checkbox.vue";
import Label from "@/Components/FormComponentes/Label.vue";

// Props e Emits
const props = defineProps({
    show: Boolean,
    session: Object,
});

const emit = defineEmits(["close", "sessionUpdated"]);

// Estado
const errors = computed(() => usePage().props.errors);
const reschedule = ref(props.session?.calendar ?? false);
const rescheduleSessionData = ref({});
const processingReschedule = ref(false);
const processingToggleDone = ref(false);
const processingDelete = ref(false);
const activeTab = ref('dados');
const shouldNotifyReschedule = ref(true);

// Computed para verificar se houve mudanças na data ou horário
const hasScheduleChanges = computed(() => {
    if (!props.session || !rescheduleSessionData.value) return false;
    
    return props.session.date !== rescheduleSessionData.value.date || 
           props.session.start_time !== rescheduleSessionData.value.start_time;
});

// Constantes
const STATUS_CONFIG = {
    processing: { text: "Pendente", style: "bg-yellow-200 dark:bg-yellow-600 text-yellow-700 dark:text-yellow-100" },
    pending: { text: "Presença não confirmada", style: "bg-yellow-200 dark:bg-yellow-600 text-yellow-700 dark:text-yellow-100" },
    confirmed: { text: "Confirmada", style: "bg-emerald-200 dark:bg-emerald-600 text-emerald-700 dark:text-emerald-100" },
    cancelled: { text: "Cancelada", style: "bg-red-200 dark:bg-red-600 text-red-700 dark:text-red-100" },
    done: { text: "Realizada", style: "bg-indigo-200 text-indigo-700 dark:text-indigo-900" },
};

// Watchers
watch(() => props.session, (newSession) => {
    if (!newSession) return;

    rescheduleSessionData.value = {
        id: newSession.id,
        date: newSession.date,
        old_date: props.session.date,
        old_start_time: props.session.start_time,
        start_time: newSession.start_time,
        end_time: newSession.end_time,
        automatic_reminder: newSession.automatic_reminder,
        notify_at: newSession.notify_at,
        patient: newSession.patient,
        payment_automatic_reminder: (props.session.payment && props.session.payment.automatic_reminder) ? true : false,
        notify_payment_at: (props.session.payment) ? props.session.payment.notify_payment_at : null,
        payment_follow_up_date: (props.session.payment && props.session.payment.automatic_reminder) ? props.session.payment.payment_follow_up_date : null,
        payment: newSession.payment,
        status: newSession.status,
        calendar: newSession.calendar,
        observation: newSession.observation || '',
        shouldNotifyReschedule: newSession.shouldNotifyReschedule,
    };

}, { immediate: true });

const handleReschedule = () => {
    processingReschedule.value = true;

    if (rescheduleSessionData.value.automatic_reminder == false) {
        rescheduleSessionData.value.notify_at = null;
    }

    let old_reschedule_data = rescheduleSessionData.value;

    let confirmMessage = 'Salvar alterações?';
    let confirmReschedule = true;

    if(hasScheduleChanges.value) {
        confirmMessage = shouldNotifyReschedule.value 
            ? 'Tem certeza que deseja reagendar a sessão? Seu paciente será notificado sobre a nova data e horário.'
            : 'Tem certeza que deseja reagendar a sessão? O paciente NÃO será notificado sobre a mudança.';

        confirmReschedule = confirm(confirmMessage);
    }

    if (confirmReschedule) {
        router.visit(route("sessions.reschedule", props.session.id), {
            method: "put", 
            data: {
                ...rescheduleSessionData.value,
                should_notify: shouldNotifyReschedule.value
            },
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                toast.success("Sessão reagendada com sucesso");
                emit("close");
                processingReschedule.value = false;
            },
            onError: (response) => {
                toast.error("Ocorreu um erro. Tente novamente.");
                processingReschedule.value = false;
                rescheduleSessionData.value = old_reschedule_data;
            },
            onFinish: () => {
                processingReschedule.value = false;
            }
        });
    } else {
        processingReschedule.value = false;
    }
};

const toggleSessionDone = (sessionId, status) => {
    processingToggleDone.value = true;
    router.visit(route("sessions.toggleDone", sessionId), {
        method: "put",
        data: { status },
        preserveScroll: true,
        preserveState: false,
        onSuccess: () => {
            toast.success("Sessão reagendada com sucesso");
            emit("close");
        },
        onError: () => {
            toast.error("Ocorreu um erro. Tente novamente.");
        },
        onFinish: () => {
            processingToggleDone.value = false;
        }
    });
};

const getNotifyStatusTitle = (status) => {
    switch (status) {
        case "processing":
            return "Notificação em processamento";
        case "done":
            return "Notificação enviada com sucesso";
        case "failed":
            return "Falha ao enviar notificação";
        default:
            return "";
    }
};

function closeModal() {
    emit("close");
}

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
    max: 1000,
    allowBlank: false,
    minimumNumberOfCharacters: 0,
    shouldRound: true,
    focusOnRight: false,
}

const handleDeleteSession = () => {
    if (confirm('Tem certeza que deseja excluir a sessão? O pagamento atrelado à ela também será excluído.')) {
        processingDelete.value = true;
        router.visit(route("sessions.destroy", props.session.id), {
            method: "delete",
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                toast.success("Sessão excluída com sucesso!");
                emit("close");
                processingDelete.value = false;
            },
            onError: () => {
                toast.error("Erro ao excluir a sessão. Tente novamente.");
                processingDelete.value = false;
            },
            onFinish: () => {
                processingDelete.value = false;
            }
        });
    }
};
</script>

<template>
    <Modal :show="show" @close="closeModal" :closeable="false" maxWidth="2xl">
        
        <div class="bg-white dark:bg-dark-eval-1 rounded-lg shadow p-4 space-y-4">
            <!-- Cabeçalho -->
            <header class="flex justify-between items-center">
                <div class="flex items-center gap-4">
                    <div class="p-3 rounded-xl bg-gray-200 dark:bg-gray-700">
                        <CalendarIcon class="size-6 text-gray-600 dark:text-gray-300" />
                    </div>
                    <div >
                      <div class="flex items-center gap-2">
                        <span class="text-sm text-gray-500 dark:text-gray-400">#{{ props.session.id }}</span>
                        <h2 class="text-base font-semibold text-gray-800 dark:text-gray-100">
                            {{ complexFormatDate(props.session.date) }}
                        </h2>
                      </div>
                        <p class="text-sm text-gray-500 dark:text-gray-400">
                            {{ props.session.start_time }} - {{ props.session.end_time }}
                        </p>
                        <p v-if="props.session.payment" class="text-sm text-gray-500 dark:text-gray-400">
                            <span class="text-green-600 dark:text-green-400" v-if="props.session.payment.status === 'paid'">
                                O pagamento desta sessão está confirmado.
                            </span>
                    
                        </p>
                        <p v-if="props.session.payment && props.session.payment.status === 'paid'" class="text-sm text-gray-500 dark:text-gray-400">
                           Se deseja enviar uma nova cobrança, você deve editar o pagamento.
                        </p>
                        <p v-if="props.session.payment && !props.session.payment.automatic_reminder" class="text-sm text-gray-500 dark:text-gray-400">
                            Cobrança automática desativada
                        </p>
                    </div>
                </div>
                <button @click="$emit('close')"
                    class="bg-transparent hover:bg-gray-100 dark:hover:bg-dark-eval-2 p-2 rounded-full">
                    <XIcon class="size-5 text-gray-600 dark:text-gray-400" />
                </button>
            </header>

            <div class="border-t border-gray-200 dark:border-gray-600"></div>

            <div v-if="!reschedule && session.calendar" class="w-full space-y-4" id="appointment_info">
                <!-- Detalhes da Sessão -->
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <!-- Informações do Paciente -->
                    <div class="row-span-2 sm:row-span-1 w-full space-y-2">
                        <p class="text-sm text-gray-600 dark:text-gray-300">Paciente</p>
                        <div class="w-full flex items-center justify-start space-x-2">
                            <UserIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
                            <p class="text-sm text-gray-600 dark:text-gray-300">{{ props.session.patient.name }}</p>
                        </div>
                    </div>

                    <!-- Data da sessão -->
                    <div class="w-full space-y-2">
                        <p class="text-sm text-gray-600 dark:text-gray-300">Data</p>
                        <div class="w-full flex items-center justify-start space-x-2">
                            <CalendarIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
                            <p class="text-sm text-gray-600 dark:text-gray-300">{{ complexFormatDate(props.session.date,
                                false, false) }}</p>
                        </div>
                    </div>

                    <!-- Horário de início da sessão -->
                    <div class="w-full space-y-2">
                        <p class="text-sm text-gray-600 dark:text-gray-300">Horário</p>
                        <div class="w-full flex items-center justify-start space-x-2">
                            <ClockIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
                            <p class="text-sm text-gray-600 dark:text-gray-300">{{ props.session.start_time }}</p>
                        </div>
                    </div>

                    <!-- Duração da sessão -->
                    <div class="w-full space-y-2">
                        <p class="text-sm text-gray-600 dark:text-gray-300">Duração</p>
                        <div class="w-full flex items-center justify-start space-x-2">
                            <ClockIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
                            <p class="text-sm text-gray-600 dark:text-gray-300">{{
                                calculateDuration(props.session.start_time, props.session.end_time) }}</p>
                        </div>
                    </div>

                    <!-- Observações -->
                    <div v-if="props.session.observation" class="w-full space-y-2">
                        <p class="text-sm text-gray-600 dark:text-gray-300">Observações</p>
                        <div class="w-full p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                            <p class="text-sm text-gray-600 dark:text-gray-300">{{ props.session.observation }}</p>
                        </div>
                    </div>
                </div>

                <!-- Status da sessão -->
                <div class="w-full space-y-3 py-4 border-y border-gray-200 dark:border-gray-600">
                    <div
                        class="w-full flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-x-2 sm:space-y-0">
                        <div class="flex items-center justify-start space-x-2">
                            <InformationCircleIcon class="size-5 text-gray-400" />
                            <p class="whitespace-nowrap text-sm text-gray-600 dark:text-gray-300">Status da sessão:</p>
                        </div>

                        <span class="text-center inline-block px-3 py-1 text-sm font-medium rounded-lg"
                            :class="[STATUS_CONFIG[props.session.status].style]">
                            {{ STATUS_CONFIG[props.session.status].text }}
                        </span>
                    </div>
                </div>

                <!-- Informações Adicionais (Lembrete / Pagamento) -->
                <div v-if="session.status !== 'cancelled' && session.status !== 'done'"
                    class="grid grid-cols-1 md:grid-cols-2 gap-8"
                    :class="{ 'hidden': session.status !== 'cancelled' && session.status !== 'done' }">
                    <div v-if="props.session.automatic_reminder" class="flex items-center space-x-3">
                        <CalendarIcon class="w-6 h-6 text-gray-700 dark:text-gray-200" />
                        <div>
                            <p class="text-sm text-gray-600 dark:text-gray-300">Lembrete</p>
                            <span class="inline-block px-3 py-1 text-xs font-medium rounded-full"
                                :class="[STATUS_CONFIG[props.session.notify_status].style]">
                                {{ STATUS_CONFIG[props.session.notify_status].text }}
                            </span>
                        </div>
                    </div>
                    <div v-if="props.session.payment && props.session.payment.automatic_reminder"
                        class="flex items-center space-x-3">
                        <ClockIcon class="w-6 h-6 text-gray-700 dark:text-gray-200" />
                        <div>
                            <p class="text-sm text-gray-600 dark:text-gray-300">Pagamento</p>
                            <div>
                                <span v-if="props.session.payment_status === 'pending'"
                                    class="inline-block px-3 py-1 text-xs bg-red-100 text-red-800 rounded-full font-medium">
                                    Pendente
                                </span>
                                <span v-else-if="props.session.payment_status === 'paid'"
                                    class="inline-block px-3 py-1 text-xs bg-green-100 text-green-800 rounded-full font-medium">
                                    Pago
                                </span>
                                <span v-else-if="props.session.payment_status === 'cancelled'"
                                    class="inline-block px-3 py-1 text-xs bg-gray-200 text-gray-700 rounded-full font-medium">
                                    Cancelado
                                </span>
                            </div>
                        </div>
                    </div>
                    <div v-else
                        class="w-auto mb-4 rounded-xl p-3 border-2 border-gray-200 border-dashed dark:border-gray-500">
                        <p class="w-full text-start text-sm text-gray-500 dark:text-gray-400">
                            Confirmação de presença desativada
                        </p>
                    </div>
                </div>
            </div>

            <transition name="fade">
                <!-- FORMULÁRIO DE REAGENDAMENTO -->
                <div v-if="reschedule || !session.calendar" class="space-y-4">

                    <div 
                        class="p-4 mb-4 text-sm text-blue-800 rounded-lg bg-blue-50 dark:bg-gray-800 dark:text-blue-400"
                        role="alert">
                        A mensagem de reagendamento será enviada para o paciente ao atualizar a data ou horário de
                        início da sessão e ao habilitar a opção "Notificar paciente"
                    </div>

                    <!-- Tabs -->
                    <div class="border-b border-gray-200 dark:border-gray-700">
                        <nav class="-mb-px flex space-x-4" aria-label="Tabs">
                            <button
                                @click="activeTab = 'dados'"
                                :class="[
                                    activeTab === 'dados'
                                        ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300',
                                    'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm'
                                ]"
                            >
                                Dados da Sessão
                            </button>
                            <button
                                @click="activeTab = 'observacoes'"
                                :class="[
                                    activeTab === 'observacoes'
                                        ? 'border-indigo-500 text-indigo-600 dark:text-indigo-400'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300',
                                    'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm'
                                ]"
                            >
                                Observações
                            </button>
                        </nav>
                    </div>

                    <!-- Tab Dados -->
                    <div v-show="activeTab === 'dados'" class="space-y-4">
                        <div class="grid grid-cols-1 gap-4">
                            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <!-- Paciente -->
                                <div class="">
                                    <Label>Paciente</Label>
                                    <InputIconWrapper>
                                        <template #icon>
                                            <UserIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
                                        </template>
                                        <Input withIcon disabled type="text" v-model="props.session.patient.name"
                                            class="w-full text-gray-600 dark:text-gray-300 cursor-not-allowed" />
                                    </InputIconWrapper>
                                </div>
                                <!-- Valor da sessão -->
                                <div v-if="rescheduleSessionData.payment" class="">
                                    <Label>Valor da sessão</Label>

                                    <money3 v-model="rescheduleSessionData.payment.value" v-bind="config" class="
                                    py-2.5 border-gray-300 rounded-md text-sm w-full text-gray-600
                                    focus:border-gray-300 focus:ring focus:ring-indigo-500 focus:ring-offset-1 focus:ring-offset-white
                                    dark:border-gray-600 dark:bg-transparent dark:placeholder-gray-400 dark:text-white dark:focus:ring-offset-dark-eval-1
                                    px-4"></money3>

                                    <InputError v-if="errors.value" :message="errors.value" />
                                </div>
                            </div>

                            <!-- Data -->
                            <div class="space-y-2">
                                <Label>Nova Data</Label>

                                <Input type="date" v-model="rescheduleSessionData.date"
                                    class="w-full text-gray-600 dark:text-gray-300" :disabled="processingReschedule" />

                                <InputError v-if="errors.date" :message="errors.date" />
                            </div>

                            <!-- Horário de Início/Fim -->
                            <div class="w-full grid grid-cols-2 gap-4">
                                <div class="space-y-2">
                                    <Label>Início</Label>

                                    <Input type="time" v-model="rescheduleSessionData.start_time"
                                        class="w-full text-gray-600 dark:text-gray-300" :disabled="processingReschedule" />

                                    <InputError v-if="errors.start_time" :message="errors.start_time" />
                                </div>

                                <!-- Fim -->
                                <div class="space-y-2">
                                    <Label>Fim</Label>
                                    <Input type="time" v-model="rescheduleSessionData.end_time"
                                        class="w-full text-gray-600 dark:text-gray-300" :disabled="processingReschedule" />

                                    <InputError v-if="errors.end_time" :message="errors.end_time" />
                                </div>
                            </div>

                            <!-- Switch de Notificação -->
                            <div class="flex items-center justify-between">
                                <div class="flex flex-col">
                                    <span class="text-sm font-medium text-gray-700 dark:text-gray-300">Notificar paciente</span>
                                    <span class="text-xs text-gray-500 dark:text-gray-400">O paciente será notificado sobre a mudança de horário</span>
                                </div>
                                <button 
                                    type="button" 
                                    @click="shouldNotifyReschedule = !shouldNotifyReschedule"
                                    :class="[
                                        shouldNotifyReschedule ? 'bg-aura_blue-main' : 'bg-gray-200',
                                        'relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:ring-offset-2'
                                    ]"
                                    role="switch" 
                                    :aria-checked="shouldNotifyReschedule"
                                >
                                    <span 
                                        :class="[
                                            shouldNotifyReschedule ? 'translate-x-5' : 'translate-x-0',
                                            'pointer-events-none relative inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out'
                                        ]"
                                    >
                                        <span
                                            :class="[
                                                shouldNotifyReschedule ? 'opacity-0 duration-100 ease-out' : 'opacity-100 duration-200 ease-in',
                                                'absolute inset-0 flex h-full w-full items-center justify-center transition-opacity'
                                            ]"
                                            aria-hidden="true"
                                        >
                                            <XIcon class="h-3 w-3 text-gray-400" />
                                        </span>
                                        <span
                                            :class="[
                                                shouldNotifyReschedule ? 'opacity-100 duration-200 ease-in' : 'opacity-0 duration-100 ease-out',
                                                'absolute inset-0 flex h-full w-full items-center justify-center transition-opacity'
                                            ]"
                                            aria-hidden="true"
                                        >
                                            <CheckCircleIcon class="h-3 w-3 text-indigo-600" />
                                        </span>
                                    </span>
                                </button>
                            </div>
                        </div>

                        <!-- Confirmação de presença -->
                        <div class="space-y-4">
                            <div class="flex items-center space-x-2">
                                <Checkbox v-model="rescheduleSessionData.automatic_reminder"
                                    :checked="rescheduleSessionData.automatic_reminder" />

                                <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    Confirmação de presença automática
                                </label>
                            </div>

                            <div v-show="rescheduleSessionData.automatic_reminder" class="space-y-2">
                                <Input type="datetime-local" id="notify_at" v-model="rescheduleSessionData.notify_at"
                                    class="w-full text-gray-600 dark:text-gray-300" required />

                                <InputError v-if="errors.notify_at" :message="errors.notify_at" />
                            </div>
                        </div>

                        <!-- Pagamento -->
                        <div v-if="rescheduleSessionData.payment && rescheduleSessionData.payment.status !== 'paid'" class="space-y-2">
                            <div class="flex items-center space-x-2">
                                <Checkbox v-model="rescheduleSessionData.payment_automatic_reminder"
                                    :checked="rescheduleSessionData.payment_automatic_reminder" />
                                <Label>Lembrete de pagamento</Label>
                            </div>

                            <div v-if="rescheduleSessionData.payment_automatic_reminder" class="space-y-2">
                                <Input type="datetime-local" id="notify_payment_at"
                                    v-model="rescheduleSessionData.payment.notify_payment_at"
                                    class="w-full text-gray-600 dark:text-gray-300" required />

                                <InputError v-if="errors.notify_payment_at" :message="errors.notify_payment_at" />
                            </div>
                        </div>
                    </div>

                    <!-- Tab Observações -->
                    <div v-show="activeTab === 'observacoes'" class="space-y-4">
                        <div class="space-y-2">
                            <Label>Observações da Sessão</Label>
                            <textarea
                                v-model="rescheduleSessionData.observation"
                                rows="6"
                                class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:border-gray-600 dark:bg-transparent dark:text-gray-300 dark:focus:border-indigo-500"
                                placeholder="Insira observações sobre a sessão..."
                                :disabled="processingReschedule"
                            ></textarea>
                            <InputError v-if="errors.observation" :message="errors.observation" />
                        </div>
                    </div>

                    <!-- BOTÕES DO FORM DE REAGENDAMENTO -->
                    <div class="flex items-center justify-end space-x-2 mt-4">
                        <!-- Fechar (caso não exista calendário) -->
                        <Button v-if="reschedule && session.calendar" @click="reschedule = false"
                            :disabled="processingReschedule || processingToggleDone" variant="secondary"
                            class="shadow-none">
                            Cancelar edição
                        </Button>

                        <!-- Confirmar Reagendamento -->
                        <Button @click="handleReschedule" :disabled="processingReschedule" variant="primary">
                            <template v-if="processingReschedule">
                                <div class="flex items-center justify-center gap-2">
                                    <img src="/img/loading-spinner.svg" class="size-5 animate-spin" />
                                    <span>Aguarde...</span>
                                </div>
                            </template>
                            <template v-else>
                                <span>Confirmar</span>
                            </template>
                        </Button>
                    </div>
                </div>
            </transition>

            <!-- BOTÕES DE AÇÃO (quando não está reagendando e existe calendário) -->
            <div v-if="!reschedule && session.calendar" class="flex items-center justify-end space-x-2">
                <!-- Editar -->
                <Button @click="reschedule = true" :disabled="processingReschedule" variant="secondary"
                    class="shadow-none">
                    <template v-if="processingReschedule">
                        <div class="flex items-center justify-center gap-2">
                            <img src="/img/loading-spinner.svg" class="w-4 h-4" />
                            <span>Editando...</span>
                        </div>
                    </template>
                    <template v-else>
                        <div class="flex items-center justify-center gap-2">
                            <PencilIcon class="size-4" />
                            <span>Editar</span>
                        </div>
                    </template>
                </Button>

                <!-- Deletar -->
                <Button @click="handleDeleteSession" :disabled="processingDelete" variant="danger"
                    class="shadow-none">
                    <template v-if="processingDelete">
                        <div class="flex items-center justify-center gap-2">
                            <img src="/img/loading-spinner.svg" class="w-4 h-4" />
                            <span>Excluindo...</span>
                        </div>
                    </template>
                    <template v-else>
                        <div class="flex items-center justify-center gap-2">
                            <TrashIcon class="size-4" />
                            <span>Excluir</span>
                        </div>
                    </template>
                </Button>

                <!-- Marcar como Realizada -->
                <Button v-if="props.session.status !== 'done' && props.session.status !== 'cancelled'"
                    :disabled="processingToggleDone" @click="toggleSessionDone(props.session.id, 'done')"
                    variant="primary">

                    <template v-if="processingToggleDone">
                        <div class="flex items-center justify-center gap-2">
                            <img src="/img/loading-spinner.svg" class="w-4 h-4" />
                            <span>Aguarde...</span>
                        </div>
                    </template>

                    <template v-else>
                        <div class="flex items-center justify-center gap-2">
                            <CheckCircleIcon class="size-4" />
                            <span>Realizada</span>
                        </div>
                    </template>
                </Button>

                <button v-else-if="props.session.status === 'done'" :disabled="processingToggleDone" class="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md
                bg-red-600 hover:bg-red-700 text-white transition-colors duration-300
                disabled:opacity-50" @click="toggleSessionDone(props.session.id, 'pending')">

                    <template v-if="processingToggleDone">
                        <img src="/img/loading-spinner.svg" class="w-4 h-4" />
                        <span>Aguarde...</span>
                    </template>

                    <template v-else>
                        <XIcon class="w-4 h-4" />
                        <span>Não realizada</span>
                    </template>
                </button>
            </div>
        </div>
    </Modal>
</template>
