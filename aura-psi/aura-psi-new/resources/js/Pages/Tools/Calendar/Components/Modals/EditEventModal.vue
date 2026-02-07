<script setup>
import { ref, watch, computed } from "vue";
import {
    CalendarIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    PencilIcon,
    XIcon,
} from "@heroicons/vue/outline";
import Modal from "@/Components/Modal.vue";
import Button from "@/Components/Button.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import Select from "@/Components/FormComponentes/Select.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import ResizableTextArea from "@/Components/FormComponentes/ResizableTextArea.vue";
import { usePage } from "@inertiajs/vue3";
import PatientSearchBar from "../FormFields/PatientSearchBar.vue";
import SelectedPatient from "../FormFields/SelectedPatient.vue";

import { eventsAreEqual } from "../../Utils/eventUtils";

const user = usePage().props.auth.user;
const userPatients = usePage().props.patients;

// Recebe sessão atual via props para edição
const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    event: Object,
});

const emit = defineEmits(["close", "save"]);

// Salva estado original do form para detecção de alterações
const originalFormState = ref(null);

// Garante que qualquer novo form comece limpo ou baseado nos dados do evento (para reuso/edição)
const getDefaultForm = () => ({
    id: null,
    patient_id: "",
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
    sync_google_calendar: false,
});

// Form principal (reativo)
const form = ref(getDefaultForm());
const step = ref(1);
const errorMessage = ref("");

// Sempre que mudar o evento (edição/reabertura), reinicia o form e estado original
watch(
    () => props.event,
    (event) => {
        if (event) {
            const initialState = {
                ...getDefaultForm(),
                ...event,
            };
            form.value = { ...initialState };
            originalFormState.value = { ...initialState };
        }
    },
    { immediate: true, deep: true }
);

// Detecta se houve alteração relevante no form para habilitar/desabilitar "Salvar"
const hasFormChanged = computed(() => {
    if (!originalFormState.value) {
        return false;
    }
    return !eventsAreEqual(form.value, originalFormState.value);
});

// Validação mínima para navegação do step 1
const isStep1Valid = computed(() => {
    return (
        form.value.date &&
        form.value.time &&
        form.value.title &&
        form.value.title.trim().length > 0 &&
        form.value.type
    );
});

// Opções de repetição mudam de acordo com a seleção do tipo de recorrência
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

// Sempre que recorrência muda, atualiza automaticamente o "até quando"
watch(
    () => form.value.recurrence,
    (newRecurrence) => {
        if (newRecurrence === "none") {
            form.value.recurrence_duration = null;
        } else {
            if (
                newRecurrence === "weekly" ||
                newRecurrence === "biweekly" ||
                newRecurrence === "monthly"
            ) {
                form.value.recurrence_duration = "end_of_month";
            }
        }
    }
);

// Ao fechar o modal, reseta estados internos (evita "vazamento" de step/erro ao reabrir)
const closeModal = () => {
    emit("close");
    setTimeout(() => {
        step.value = 1;
        errorMessage.value = "";
        originalFormState.value = null;
    }, 300);
};

// Busca paciente selecionado a partir do ID (sincroniza componentes customizados)
const selectedPatientRef = computed(() =>
    userPatients.find((patient) => patient.id == form.value.patient_id)
);

// Quando paciente é selecionado na barra de busca, preenche alguns campos do form automaticamente
const handleSelectedPatient = (selectedPatient) => {
    if (selectedPatient && selectedPatient.id > 0) {
        form.value.patient_id = selectedPatient.id;
        form.value.title = "Sessão de " + selectedPatient.name;
        if (selectedPatient.settings) {
            form.value.recurrence = selectedPatient.settings.recurrence;
        }
    }
};

// Permite "desselecionar" paciente, limpando os campos relacionados
const handleDeselection = () => {
    form.value.patient_id = 0;
    form.value.title = "";
};

// Controle de navegação dos passos do wizard/modal
const nextStep = () => {
    if (!isStep1Valid.value) {
        errorMessage.value =
            "Por favor, preencha todos os campos obrigatórios antes de avançar.";
        return;
    }
    errorMessage.value = "";
    step.value = 2;
};

const prevStep = () => {
    step.value = 1;
    errorMessage.value = "";
};
</script>

<template>
    <Modal :show="show" @close="closeModal" maxWidth="xl">
        <div class="p-6 space-y-6">
            <div class="flex items-center justify-between">
                <div class="flex flex-row items-center justify-start gap-4">
                    <div class="w-auto flex flex-col items-start space-y-1">
                        <h1
                            class="w-auto text-xl font-semibold text-gray-900 dark:text-white"
                        >
                            {{
                                step === 1
                                    ? "Editar Sessão"
                                    : "Recorrência e Configurações"
                            }}
                        </h1>
                    </div>
                </div>
                <Button
                    @click="closeModal"
                    :icon-only="true"
                    variant="secondary"
                    class="shadow-none"
                >
                    <XIcon class="size-5" />
                </Button>
            </div>

            <!-- PASSO 1: Informações básicas da sessão -->
            <form
                v-if="step === 1"
                @submit.prevent="nextStep"
                class="space-y-6"
            >
                <!-- Busca ou exibe paciente selecionado -->
                <div class="space-y-2">
                    <Label class="form-label">
                        {{
                            !form.patient_id
                                ? "Para quem é essa sessão?"
                                : "Paciente:"
                        }}
                    </Label>
                    <PatientSearchBar
                        v-if="!form.patient_id"
                        @select="handleSelectedPatient"
                    />
                    <SelectedPatient
                        v-else
                        :patient="selectedPatientRef"
                        @remove="handleDeselection"
                    />
                </div>

                <!-- Demais campos só aparecem após seleção do paciente -->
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
                            />
                        </div>
                    </div>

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

                <div
                    v-if="errorMessage"
                    class="text-red-600 dark:text-red-400 font-semibold text-sm pt-1"
                >
                    {{ errorMessage }}
                </div>

                <!-- Ações: cancelar ou próximo passo -->
                <div class="w-full flex items-center justify-end gap-3">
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
                        class="max-w-xs flex gap-2"
                        :disabled="!isStep1Valid"
                        :class="
                            !isStep1Valid
                                ? 'opacity-60 cursor-not-allowed shadow-none'
                                : ''
                        "
                    >
                        Próximo
                        <ChevronRightIcon class="size-5" />
                    </Button>
                </div>
            </form>

            <!-- PASSO 2: Recorrência, confirmação e integrações -->
            <form
                v-if="step === 2"
                @submit.prevent="emit('save', { ...form })"
                class="space-y-6"
            >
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

                <div v-if="form.recurrence !== 'none'" class="space-y-2">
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

                <!-- Só exibe toggle de Google Calendar se usuário for integrado -->
                <div v-if="user.google_calendar_sync_enabled" class="space-y-2">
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
                            {{ form.sync_google_calendar ? "Sim" : "Não" }}
                        </span>
                    </div>
                </div>

                <div class="space-y-2">
                    <Label class="form-label"
                        >Enviar mensagem de confirmação de presença?</Label
                    >
                    <div class="flex items-center gap-3">
                        <button
                            type="button"
                            :aria-pressed="form.send_reminder"
                            @click="form.send_reminder = !form.send_reminder"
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
                        <option value="30min_before">30 minutos antes</option>
                    </Select>
                </div>

                <!-- Navegação entre passos -->
                <div class="w-full flex items-center justify-between gap-3">
                    <Button
                        @click="prevStep"
                        type="button"
                        variant="secondary"
                        class="shadow-none max-w-xs flex gap-2"
                    >
                        <ChevronLeftIcon class="size-5" />
                        Voltar
                    </Button>

                    <Button
                        type="submit"
                        variant="primary"
                        class="max-w-xs flex gap-2"
                        :disabled="!hasFormChanged"
                        :class="{
                            'opacity-50 cursor-not-allowed': !hasFormChanged,
                        }"
                    >
                        <CalendarIcon class="size-5" />
                        <span>Salvar Alterações</span>
                    </Button>
                </div>
            </form>
        </div>
    </Modal>
</template>
