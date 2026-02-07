<script setup>
import { ref, watch, computed } from "vue";
import {
    ChevronLeftIcon,
    ChevronRightIcon,
    XIcon,
    CalendarIcon,
} from "@heroicons/vue/outline";
import Modal from "@/Components/Modal.vue";
import Button from "@/Components/Button.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import Select from "@/Components/FormComponentes/Select.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import InputError from "@/Components/FormComponentes/InputError.vue";
import PatientSearchBar from "../FormFields/PatientSearchBar.vue";
import SelectedPatient from "../FormFields/SelectedPatient.vue";
import ResizableTextArea from "@/Components/FormComponentes/ResizableTextArea.vue";
import LoadingAnimator from "@/Components/LoadingCard.vue";
import { usePage, router } from "@inertiajs/vue3";
import { applyPatientSettings } from "../../Utils/eventUtils";
import { useModalManager } from "../../Composables/modalManager";

const { modalData } = useModalManager();
const user = usePage().props.auth.user;

// Props: data/hora pré-selecionadas e estado de loading vindo do componente pai
const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    isLoading: Boolean,
    selectedDate: Date,
    selectedHour: String,
});

const emit = defineEmits(["close", "save"]);

// Formulário centralizado e reativo
const form = ref({
    patient_id: 0,
    title: "",
    description: "",
    date: "",
    time: "",
    type: "atendimento",
    duration: "50",
    recurrence: "none",
    recurrence_duration: null,
    send_reminder: true,
    send_reminder_at: "24h_before",
    sync_google_calendar: user.google_calendar_sync_enabled === 1 ?? false,
});

// Inicializa o formulário com dados do modal quando disponíveis
watch(
    () => modalData.value,
    (newModalData) => {
        if (newModalData?.date) {
            form.value.date = newModalData.date.toISOString().split("T")[0];
        }
        if (newModalData?.time) {
            form.value.time = newModalData.time;
        }
        if (newModalData?.hour) {
            form.value.time = newModalData.hour;
        }
    },
    { immediate: true, deep: true }
);

// Fallback para props (compatibilidade)
watch(
    () => props.selectedDate,
    (newDate) => {
        if (newDate && form.value.date == "") {
            form.value.date = newDate.toISOString().split("T")[0];
        }
    },
    { immediate: true }
);

watch(
    () => props.selectedHour,
    (newHour) => {
        if (newHour && !form.value.time) {
            form.value.time = newHour;
        }
    },
    { immediate: true }
);

const step = ref(1);
const clientErrorMessage = ref(""); // Erro de validação do lado do cliente
const formErrors = ref({}); // Objeto para armazenar erros de validação do backend

// Observa os erros partilhados pelo Inertia e atualiza o estado local
const pageErrors = computed(() => usePage().props.errors);
watch(pageErrors, (newErrors) => {
    if (newErrors != {}) {
        formErrors.value = newErrors || {};
        step.value = 1;
    }
});

// Validação mínima para permitir avançar de passo
const isStep1Valid = computed(() => {
    return (
        form.value.date &&
        form.value.time &&
        form.value.patient_id > 0 &&
        form.value.title.trim().length > 0 &&
        form.value.type
    );
});

// Opções de "repetir até quando" dinâmicas
const recurrenceOptions = computed(() => {
    const recurrence = form.value.recurrence;
    if (recurrence === "weekly" || recurrence === "biweekly") {
        return [{ value: "end_of_month", label: "Para o mês todo" }];
    } else if (recurrence === "monthly") {
        return [
            { value: "end_of_month", label: "Apenas esse mês" },
            { value: "three_months_after", label: "Por três meses" },
            { value: "twelve_months_after", label: "Até o final do ano" },
        ];
    }
    return [];
});

// Mantém "repetir até quando" sincronizado
watch(
    () => form.value.recurrence,
    (newRecurrence) => {
        if (newRecurrence === "none") {
            form.value.recurrence_duration = null;
        } else {
            if (newRecurrence === "weekly" || newRecurrence === "biweekly") {
                form.value.recurrence_duration = "end_of_month";
            } else if (newRecurrence === "monthly") {
                form.value.recurrence_duration = "end_of_month";
            }
        }
    }
);

// Seleção dinâmica do paciente
const selectedPatientRef = ref({});
const handleSelectedPatient = (selectedPatient) => {
    if (selectedPatient.id !== null && selectedPatient.id > 0) {
        selectedPatientRef.value = selectedPatient;

        const updates = applyPatientSettings(selectedPatient, props);
        Object.assign(form.value, updates);

        if (formErrors.value.patient_id) {
            formErrors.value.patient_id = "";
        }
    }
};

// Permite remover paciente selecionado
const handleDeselection = () => {
    form.value.patient_id = 0;
    selectedPatientRef.value = {};
    form.value.title = "";
};

// Ao fechar, reseta tudo para o estado inicial
const closeModal = () => {
    resetForm();
    step.value = 1;
    clientErrorMessage.value = "";
    formErrors.value = {}; // Limpa os erros do backend

    emit("close");
};

// Dispara evento de salvar
const saveEvent = () => {
    emit("save", { ...form.value });
    // Não reseta aqui - só reseta quando o modal fechar após sucesso
};

// Controle de navegação do wizard/modal
const nextStep = () => {
    if (!isStep1Valid.value) {
        clientErrorMessage.value =
            "Por favor, preencha todos os campos obrigatórios antes de avançar.";
        return;
    }
    clientErrorMessage.value = "";
    step.value = 2;
};
const prevStep = () => {
    step.value = 1;
    clientErrorMessage.value = "";
};

// Reseta formulário para estado inicial
const resetForm = () => {
    form.value = {
        patient_id: 0,
        title: "",
        description: "",
        date: "",
        time: "",
        type: "atendimento",
        duration: "50",
        recurrence: "none",
        recurrence_duration: null,
        send_reminder: true,
        send_reminder_at: "24h_before",
        sync_google_calendar: user.google_calendar_sync_enabled === 1 ?? false,
    };
};

watch(
    () => form.value.send_reminder,
    (newValue, oldValue) => {
        // Quando muda de false para true
        if (!oldValue && newValue) {
            const patientSetting =
                selectedPatientRef.value.appointment_setting?.send_reminder_at;
            form.value.send_reminder_at = patientSetting || "24h_before";
        }
        // Quando muda de true para false
        else if (oldValue && !newValue) {
            form.value.send_reminder_at = "";
        }
    }
);
</script>

<template>
    <Modal :show="show" @close="closeModal" maxWidth="xl">
        <div class="p-6 space-y-4">
            <!-- Cabeçalho -->
            <div class="flex justify-between items-center">
                <h3 class="text-xl font-semibold text-gray-800 dark:text-white">
                    {{
                        step === 1
                            ? "Adicionar Sessão"
                            : "Recorrência e Configurações"
                    }}
                </h3>
                <Button
                    @click="closeModal"
                    variant="secondary"
                    :icon-only="true"
                    class="rounded-full !p-2 hover:bg-gray-100 shadow-none transition-colors"
                >
                    <XIcon class="w-5 h-5 text-gray-500 dark:text-white" />
                </Button>
            </div>

            <!-- Passo 1: Dados principais -->
            <form
                v-show="step === 1"
                @submit.prevent="nextStep"
                class="space-y-4"
            >
                <div class="space-y-2">
                    <Label>
                        {{
                            !form.patient_id
                                ? "Para quem é essa sessão?"
                                : "Paciente:"
                        }}
                    </Label>
                    <PatientSearchBar
                        v-if="form.patient_id == 0"
                        @select="handleSelectedPatient"
                    />
                    <SelectedPatient
                        v-else-if="form.patient_id > 0"
                        :patient="selectedPatientRef"
                        @remove="handleDeselection"
                    />
                    <InputError :message="formErrors.patient_id" class="mt-1" />
                </div>
                <div v-if="form.patient_id > 0" class="space-y-4">
                    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div class="space-y-2">
                            <Label for="date" class="form-label">Data</Label>
                            <Input
                                id="date"
                                v-model="form.date"
                                type="date"
                                class="w-full"
                                shadow="none"
                                required
                                :class="{ 'border-red-500': formErrors.dates }"
                                @input="formErrors.dates = ''"
                            />
                            <InputError
                                :message="formErrors.dates"
                                class="mt-1"
                            />
                        </div>
                        <div class="space-y-2">
                            <Label for="time" class="form-label">Horário</Label>
                            <Input
                                id="time"
                                v-model="form.time"
                                type="time"
                                shadow="none"
                                class="w-full"
                                required
                                :class="{ 'border-red-500': formErrors.time }"
                                @input="formErrors.time = ''"
                            />
                            <InputError
                                :message="formErrors.time"
                                class="mt-1"
                            />
                        </div>
                    </div>
                    <div class="space-y-4">
                        <div class="space-y-2">
                            <Label for="title" class="form-label">Título</Label>
                            <Input
                                id="title"
                                v-model="form.title"
                                type="text"
                                class="w-full"
                                shadow="none"
                                placeholder="Ex.: Sessão da Fulana"
                                required
                                :class="{ 'border-red-500': formErrors.title }"
                                @input="formErrors.title = ''"
                            />
                            <InputError
                                :message="formErrors.title"
                                class="mt-1"
                            />
                        </div>
                        <div class="space-y-2">
                            <Label for="type" class="form-label"
                                >Tempo de duração:</Label
                            >
                            <Select
                                id="duration"
                                v-model="form.duration"
                                class="form-input"
                            >
                                <option value="50">50 min</option>
                                <option value="60">1 hora</option>
                                <option value="120">2 horas</option>
                                <option value="180">3 horas</option>
                            </Select>
                        </div>
                        <div class="space-y-2">
                            <Label for="type" class="form-label"
                                >Tipo da sessão:</Label
                            >
                            <Select
                                id="type"
                                v-model="form.type"
                                class="form-input"
                                required
                            >
                                <option value="atendimento">Atendimento</option>
                                <option value="triagem">Triagem</option>
                                <option value="outro">Outro</option>
                            </Select>
                        </div>
                        <div class="space-y-2">
                            <Label for="description" class="form-label"
                                >Descrição (opcional)</Label
                            >
                            <ResizableTextArea
                                class="w-full rounded-lg border border-gray-300 text-sm dark:bg-transparent"
                                v-model="form.description"
                                placeholder="Qual a sua observação?"
                                :rows="2"
                                :maxRows="8"
                            />
                        </div>
                    </div>
                </div>
                <div
                    v-if="clientErrorMessage"
                    class="text-red-600 dark:text-red-400 font-semibold text-sm pt-1"
                >
                    {{ clientErrorMessage }}
                </div>
                <div class="w-full flex items-center justify-end gap-3 pt-4">
                    <Button
                        @click="closeModal"
                        type="button"
                        variant="secondary"
                        class="shadow-none max-w-xs flex gap-2"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        class="max-w-xs flex gap-1"
                        :disabled="!isStep1Valid"
                        :class="
                            !isStep1Valid
                                ? 'opacity-60 cursor-not-allowed shadow-none'
                                : ''
                        "
                    >
                        Próximo
                        <ChevronRightIcon class="size-4" />
                    </Button>
                </div>
            </form>

            <!-- Passo 2: Recorrência ou Loading -->
            <div v-if="step === 2">
                <LoadingAnimator v-if="isLoading" :is-loading="isLoading" />
                <form v-else @submit.prevent="saveEvent" class="space-y-4">
                    <div class="space-y-4">
                        <div class="space-y-2">
                            <Label for="recurrence" class="form-label"
                                >Repetir sessão?</Label
                            >
                            <Select
                                id="recurrence"
                                v-model="form.recurrence"
                                class="form-input"
                                required
                            >
                                <option value="none">Não repetir</option>
                                <option value="weekly">Toda semana</option>
                                <option value="biweekly">A cada 15 dias</option>
                                <option value="monthly">Todo mês</option>
                            </Select>
                        </div>
                        <div
                            v-if="form.recurrence !== 'none'"
                            class="space-y-2"
                        >
                            <Label for="recurrence_duration" class="form-label"
                                >Repetir até quando?</Label
                            >
                            <Select
                                id="recurrence_duration"
                                v-model="form.recurrence_duration"
                                class="form-input"
                                required
                            >
                                <option
                                    v-for="option in recurrenceOptions"
                                    :key="option.value"
                                    :value="option.value"
                                >
                                    {{ option.label }}
                                </option>
                            </Select>
                        </div>
                        <div
                            v-if="user.google_calendar_sync_enabled"
                            class="space-y-2"
                        >
                            <Label class="form-label"
                                >Sincronizar com o Calendário do Google?</Label
                            >
                            <div class="flex items-center gap-3">
                                <button
                                    type="button"
                                    :aria-pressed="form.sync_google_calendar"
                                    @click="
                                        form.sync_google_calendar =
                                            !form.sync_google_calendar
                                    "
                                    class="relative inline-flex items-center h-6 rounded-full w-10 transition-colors duration-300"
                                    :class="
                                        form.sync_google_calendar
                                            ? 'bg-aura_blue-main'
                                            : 'bg-gray-300 dark:bg-gray-600'
                                    "
                                >
                                    <span
                                        class="inline-block size-6 transform bg-white rounded-full shadow ring-0 border border-gray-300 dark:border-dark-eval-3 transition duration-300"
                                        :class="
                                            form.sync_google_calendar
                                                ? 'translate-x-5'
                                                : 'translate-x-0'
                                        "
                                    />
                                </button>
                                <span
                                    class="text-sm text-gray-700 dark:text-gray-300 font-semibold"
                                >
                                    {{
                                        form.sync_google_calendar
                                            ? "Sim"
                                            : "Não"
                                    }}
                                </span>
                            </div>
                        </div>
                        <div class="space-y-2">
                            <Label class="form-label"
                                >Enviar mensagem de confirmação de
                                presença?</Label
                            >
                            <div class="flex items-center gap-3">
                                <button
                                    type="button"
                                    :aria-pressed="form.send_reminder"
                                    @click="
                                        form.send_reminder = !form.send_reminder
                                    "
                                    class="relative inline-flex items-center h-6 rounded-full w-10 transition-colors duration-300"
                                    :class="
                                        form.send_reminder
                                            ? 'bg-aura_blue-main'
                                            : 'bg-gray-300 dark:bg-gray-600'
                                    "
                                >
                                    <span
                                        class="inline-block size-6 transform bg-white rounded-full shadow ring-0 border border-gray-300 dark:border-dark-eval-3 transition duration-300"
                                        :class="
                                            form.send_reminder
                                                ? 'translate-x-5'
                                                : 'translate-x-0'
                                        "
                                    />
                                </button>
                                <span
                                    class="text-sm text-gray-700 dark:text-gray-300 font-semibold"
                                >
                                    {{ form.send_reminder ? "Sim" : "Não" }}
                                </span>
                            </div>
                        </div>
                        <div v-if="form.send_reminder" class="space-y-2 mt-3">
                            <Label for="send_reminder_at" class="form-label"
                                >Quando enviar a confirmação?</Label
                            >
                            <Select
                                id="send_reminder_at"
                                v-model="form.send_reminder_at"
                                class="form-input"
                            >
                                <option value="36h_before">36h antes</option>
                                <option value="24h_before">24h antes</option>
                                <option value="12h_before">12h antes</option>
                                <option value="1h_before">1 hora antes</option>
                                <option value="30min_before">
                                    30 minutos antes
                                </option>
                            </Select>
                        </div>
                    </div>
                    <div
                        class="w-full flex items-center justify-between gap-3 pt-4"
                    >
                        <Button
                            @click="prevStep"
                            type="button"
                            variant="secondary"
                            class="shadow-none max-w-xs flex gap-1"
                        >
                            <ChevronLeftIcon class="size-4" />
                            Voltar
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            class="max-w-xs flex gap-2"
                        >
                            <CalendarIcon class="size-4" />
                            <span>Agendar</span>
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    </Modal>
</template>
