<script setup>
import { ref, computed } from "vue";
import {
    XIcon,
    CalendarIcon,
    ClockIcon,
    TrashIcon,
    PencilIcon,
    CheckCircleIcon,
    ExclamationCircleIcon,
    ClockIcon as PendingClockIcon,
    XCircleIcon,
    RefreshIcon,
    TagIcon,
    UserIcon,
    EmojiSadIcon,
} from "@heroicons/vue/outline";
import Modal from "@/Components/Modal.vue";
import Button from "@/Components/Button.vue";
import Select from "@/Components/FormComponentes/Select.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import { watch } from "vue";
import FullEventStatusBadge from "../Badges/FullEventStatusBadge.vue";

const activeTab = ref("geral");

const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    event: Object,
    eventStatusClass: String,
});

const emit = defineEmits(["close", "edit", "delete", "change-status"]);

const eventRef = ref({});
watch(
    () => props.event,
    (newData) => {
        if (newData) {
            eventRef.value = { ...newData };
        }
    }
);

// Reset active tab when modal is closed
watch(
    () => props.show,
    (isVisible) => {
        if (!isVisible) {
            activeTab.value = "geral";
        }
    }
);

// --- LÓGICA DE AÇÕES ---
const closeModal = () => emit("close");
const editEvent = () => emit("edit", eventRef.value);
const deleteEvent = () => emit("delete", eventRef.value);

// Funções de mudança de status mais claras
const reactivateEvent = () => emit("change-status", { event: eventRef.value, to: "pending" });

const isPastEvent = computed(() => {
    if (!eventRef.value?.date || !eventRef.value?.time) return false;
    const now = new Date();
    const eventDateTime = new Date(
        `${eventRef.value.date}T${eventRef.value.time}`
    );
    return eventDateTime < now;
});

// --- HELPERS ---
const getEventTypeLabel = (type) => {
    const labels = {
        atendimento: "Atendimento",
        triagem: "Triagem",
        outro: "Outro",
    };
    return labels[type] || "Evento";
};

const formatDate = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    date.setMinutes(date.getMinutes() + date.getTimezoneOffset());
    const formatted = date.toLocaleDateString("pt-BR", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });
    return formatted
        .replace(/-feira/g, "")
        .replace(/^(\w)/, (_m, f) => f.toUpperCase())
        .replace(/(\d+\s+de\s+)(\w)/, (_m, p, f) => p + f.toUpperCase());
};

const durationDetails = computed(() => {
    const { time, duration } = eventRef.value;
    if (!time || duration == null) {
        return { endTime: "", durationInMinutes: 0, durationLabel: "" };
    }

    const [h, m] = time.split(":").map(Number);
    const d = Math.round(parseFloat(duration));
    const start = h * 60 + m;
    const end = start + d;

    const eh = String(Math.floor(end / 60) % 24).padStart(2, "0");
    const em = String(end % 60).padStart(2, "0");

    const hours = Math.floor(d / 60);
    const minutes = d % 60;
    let durationLabel = "";

    if (hours > 0 && minutes > 0) {
        durationLabel = `${hours}h${minutes}min`;
    } else if (hours > 0) {
        durationLabel = `${hours} hora${hours > 1 ? "s" : ""}`;
    } else {
        durationLabel = `${minutes} min`;
    }

    return { endTime: `${eh}:${em}`, durationInMinutes: d, durationLabel };
});

const updateStatus = (newStatus) => {
    emit("change-status", { event: props.event, to: newStatus });
};
</script>

<template>
    <Modal :show="show" @close="closeModal" maxWidth="xl">
        <div class="p-6 space-y-6">
            <div class="flex items-center justify-between">
                <div class="flex flex-row items-center justify-start gap-4">
                    <div
                        class="border border-gray-200 dark:border-gray-600 flex-shrink-0 flex items-center justify-center h-14 w-14 rounded-xl bg-gray-100 dark:bg-gray-500/20">
                        <CalendarIcon class="size-6 text-gray-600 dark:text-white" aria-hidden="true" />
                    </div>
                    <div class="w-auto flex flex-col items-start space-y-1">
                        <h1 class="w-auto text-xl font-semibold text-gray-900 dark:text-white">
                            {{ eventRef.title }}
                        </h1>
                        <span class="text-sm text-gray-600 dark:text-gray-400">
                            {{ getEventTypeLabel(eventRef.type) }}
                        </span>
                    </div>
                </div>
                <Button @click="closeModal" :icon-only="true" variant="secondary" class="shadow-none">
                    <XIcon class="size-5" />
                </Button>
            </div>

            <div class="border-b border-gray-200 dark:border-gray-700">
                <nav class="-mb-px flex space-x-6" aria-label="Tabs">
                    <button @click="activeTab = 'geral'" :class="[
                        activeTab === 'geral'
                            ? 'border-aura_blue-main text-aura_blue-main dark:border-white dark:text-white'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-500',
                        'whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition duration-300',
                    ]">
                        Geral
                    </button>
                    <button @click="activeTab = 'status'" :class="[
                        activeTab === 'status'
                            ? 'border-aura_blue-main text-aura_blue-main dark:border-white dark:text-white'
                            : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:border-gray-500',
                        'whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition duration-300',
                    ]">
                        Status da Sessão
                    </button>
                </nav>
            </div>

            <div class="pt-2">
                <div v-if="activeTab === 'geral'" class="space-y-4">
                    <ul
                        class="border border-gray-200 dark:border-gray-600 text-left space-y-4 text-sm bg-gray-100 dark:bg-gray-500/20 rounded-2xl py-4 px-5">
                        <li
                            class="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-600">
                            <div class="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                                <CalendarIcon class="w-5 h-5 dark:text-white" />
                                <span class="text-gray-900 dark:text-white">Data</span>
                            </div>
                            <span class="font-medium text-gray-800 dark:text-gray-200">{{ formatDate(eventRef.date) }}</span>
                        </li>
                        <li v-if="eventRef.time"
                            class="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-600">
                            <div class="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                                <ClockIcon class="w-5 h-5 dark:text-white" />
                                <span class="text-gray-900 dark:text-white">Horário</span>
                            </div>
                            <span class="font-medium text-gray-800 dark:text-gray-200">
                                {{ eventRef.time.slice(0, 5) }} -
                                {{ durationDetails.endTime }}
                                <span class="ml-2 text-xs text-gray-500 dark:text-gray-400">(
                                    {{ durationDetails.durationLabel }} )</span>
                            </span>
                        </li>
                        <li
                            class="flex items-center justify-between pb-4 border-b border-gray-200 dark:border-gray-600">
                            <div class="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                                <UserIcon class="w-5 h-5 dark:text-white" />
                                <span class="text-gray-900 dark:text-white">Paciente</span>
                            </div>
                            <span class="font-medium text-gray-800 dark:text-gray-200">{{ eventRef.patient.name
                                }}</span>
                        </li>
                        <li class="flex items-center justify-between">
                            <div class="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                                <TagIcon class="w-5 h-5 dark:text-white" />
                                <span class="text-gray-900 dark:text-white">Tipo</span>
                            </div>
                            <span class="font-medium text-gray-800 dark:text-gray-200">{{
                                getEventTypeLabel(eventRef.type) }}</span>
                        </li>
                    </ul>
                    <div v-if="eventRef.description"
                        class="border border-gray-200 dark:border-gray-600 text-left bg-gray-100 dark:bg-gray-500/20 rounded-2xl py-4 px-6 space-y-2">
                        <p class="text-sm text-gray-900 dark:text-white">
                            Descrição:
                        </p>
                        <p
                            class="text-sm text-gray-500 dark:text-gray-400 leading-relaxed prose prose-sm dark:prose-invert max-w-none">
                            {{ eventRef.description }}
                        </p>
                    </div>
                </div>

                <div v-if="activeTab === 'status'" class="space-y-8">
                    <FullEventStatusBadge :event="eventRef" />
                </div>
            </div>

            <div v-if="activeTab === 'geral'">
                <div class="w-full grid grid-cols-2 gap-4">
                    <Button @click="deleteEvent" variant="danger" class="w-full justify-center">
                        <TrashIcon class="w-4 h-4 mr-2" />
                        Excluir
                    </Button>
                    <Button @click="editEvent" variant="primary" class="w-full justify-center">
                        <PencilIcon class="size-4 mr-2" />
                        Editar
                    </Button>
                </div>
            </div>

            <div v-if="activeTab === 'status'" class="space-y-4">
                <div v-if="eventRef.status === 'canceled'">
                    <Button @click="reactivateEvent" variant="primary" class="w-full justify-center">
                        <RefreshIcon class="w-4 h-4 mr-2" />
                        Reativar Sessão
                    </Button>
                </div>

                <div v-else>
                    <div v-if="isPastEvent" class="space-y-4">
                        <div class="space-y-2">
                            <Label for="event_status">Marcar esta sessão como:</Label>
                            <Select v-model="eventRef.status" id="event_status" @update:model-value="updateStatus">
                                <option value="pending">Aguardando confirmação do paciente</option>
                                <option value="confirmed">Confirmada</option>
                                <option value="canceled">Cancelada</option>
                                <option value="done">Realizada</option>
                                <option value="patient_absent">Paciente faltou</option>
                            </Select>
                        </div>
                    </div>
                    <div v-else class="space-y-4">
                        <div class="space-y-2">
                            <Label for="event_status">Marcar esta sessão como:</Label>
                            <Select v-model="eventRef.status" id="event_status" @update:model-value="updateStatus">
                                <option value="pending">Aguardando confirmação do paciente</option>
                                <option value="confirmed">Confirmada</option>
                                <option value="canceled">Cancelada</option>
                            </Select>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </Modal>
</template>
