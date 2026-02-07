<script setup>
import { computed, watch } from "vue";
import { CalendarIcon, ChevronLeftIcon } from "@heroicons/vue/outline";
import Button from "@/Components/Button.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import Select from "@/Components/FormComponentes/Select.vue";

const props = defineProps({
    form: {
        type: Object,
        required: true,
    },
    user: {
        type: Object,
        required: true,
    },
    hasChanges: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["update:form", "previous", "submit"]);

const localForm = computed({
    get: () => props.form,
    set: (value) => emit("update:form", value),
});

// Opções de duração da recorrência
const recurrenceOptions = computed(() => {
    const recurrence = localForm.value.recurrence;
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

// Auto-ajusta duração quando recorrência muda
watch(
    () => localForm.value.recurrence,
    (newRecurrence) => {
        if (newRecurrence === "none") {
            localForm.value.recurrence_duration = null;
        } else {
            localForm.value.recurrence_duration = "end_of_month";
        }
    }
);
</script>

<template>
    <form @submit.prevent="$emit('submit')" class="space-y-6">
        <!-- Recorrência -->
        <div class="space-y-2">
            <Label for="recurrence" class="form-label">Repetir sessão?</Label>
            <Select
                id="recurrence"
                v-model="localForm.recurrence"
                class="form-input"
                required
            >
                <option value="none">Não repetir</option>
                <option value="weekly">Toda semana</option>
                <option value="biweekly">A cada 15 dias</option>
                <option value="monthly">Todo mês</option>
            </Select>
        </div>

        <!-- Duração da Recorrência -->
        <div v-if="localForm.recurrence !== 'none'" class="space-y-2">
            <Label for="recurrence_duration" class="form-label">
                Repetir até quando?
            </Label>
            <Select
                id="recurrence_duration"
                v-model="localForm.recurrence_duration"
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

        <!-- Google Calendar Sync -->
        <div v-if="user.google_calendar_sync_enabled" class="space-y-2">
            <Label class="form-label">
                Sincronizar com o Calendário do Google?
            </Label>
            <div class="flex items-center gap-3">
                <button
                    type="button"
                    :aria-pressed="localForm.sync_google_calendar"
                    @click="localForm.sync_google_calendar = !localForm.sync_google_calendar"
                    class="relative inline-flex items-center h-6 rounded-full w-10 transition-colors duration-300"
                    :class="
                        localForm.sync_google_calendar
                            ? 'bg-aura_blue-main'
                            : 'bg-gray-300 dark:bg-gray-600'
                    "
                >
                    <span
                        class="inline-block size-6 transform bg-white rounded-full shadow ring-0 border border-gray-300 dark:border-dark-eval-3 transition duration-300"
                        :class="
                            localForm.sync_google_calendar
                                ? 'translate-x-5'
                                : 'translate-x-0'
                        "
                    />
                </button>
                <span class="text-sm text-gray-700 dark:text-gray-300 font-semibold">
                    {{ localForm.sync_google_calendar ? "Sim" : "Não" }}
                </span>
            </div>
        </div>

        <!-- Enviar Lembrete -->
        <div class="space-y-2">
            <Label class="form-label">
                Enviar mensagem de confirmação de presença?
            </Label>
            <div class="flex items-center gap-3">
                <button
                    type="button"
                    :aria-pressed="localForm.send_reminder"
                    @click="localForm.send_reminder = !localForm.send_reminder"
                    class="relative inline-flex items-center h-6 rounded-full w-10 transition-colors duration-300"
                    :class="
                        localForm.send_reminder
                            ? 'bg-aura_blue-main'
                            : 'bg-gray-300 dark:bg-gray-600'
                    "
                >
                    <span
                        class="inline-block size-6 transform bg-white rounded-full shadow ring-0 border border-gray-300 dark:border-dark-eval-3 transition duration-300"
                        :class="
                            localForm.send_reminder
                                ? 'translate-x-5'
                                : 'translate-x-0'
                        "
                    />
                </button>
                <span class="text-sm text-gray-700 dark:text-gray-300 font-semibold">
                    {{ localForm.send_reminder ? "Sim" : "Não" }}
                </span>
            </div>
        </div>

        <!-- Quando Enviar Lembrete -->
        <div v-if="localForm.send_reminder" class="space-y-2 mt-3">
            <Label for="send_reminder_at" class="form-label">
                Quando enviar a confirmação?
            </Label>
            <Select
                id="send_reminder_at"
                v-model="localForm.send_reminder_at"
                class="form-input"
            >
                <option value="36h_before">36h antes</option>
                <option value="24h_before">24h antes</option>
                <option value="12h_before">12h antes</option>
                <option value="1h_before">1 hora antes</option>
                <option value="30min_before">30 minutos antes</option>
            </Select>
        </div>

        <!-- Ações -->
        <div class="w-full flex items-center justify-between gap-3">
            <Button
                @click="$emit('previous')"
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
                :disabled="!hasChanges"
                :class="{ 'opacity-50 cursor-not-allowed': !hasChanges }"
            >
                <CalendarIcon class="size-5" />
                <span>Salvar Alterações</span>
            </Button>
        </div>
    </form>
</template>
