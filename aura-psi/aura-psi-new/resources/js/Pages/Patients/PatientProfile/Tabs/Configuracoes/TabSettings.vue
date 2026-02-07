<script setup>
import { computed, ref } from "vue";
import { Link, router } from "@inertiajs/vue3";
// NOVO: Adicionado UserIcon
import {
    CogIcon,
    CalendarIcon,
    RefreshIcon,
    BellIcon,
    CurrencyDollarIcon,
    ClockIcon,
    UserIcon,
} from "@heroicons/vue/outline";
import Button from "@/Components/Button.vue";
import { toast } from "vue3-toastify";
import UpdateAppointmentSettingsModal from "./Modals/UpdateAppointmentSettingsModal.vue";
import UpdatePaymentSettingsModal from "./Modals/UpdatePaymentSettingsModal.vue";

// --- PROPS ---
const props = defineProps({
    patient: {
        type: Object,
        required: true,
    },
    appointmentSettings: {
        type: Object,
        default: () => ({}),
    },
    paymentSettings: {
        type: Object,
        default: () => ({}),
    },
});

const emit = defineEmits(["settings-notification"]);

// --- LÓGICA DE SESSÕES ---
const appointmentPreferences = computed(
    () => props.appointmentSettings?.preferences
);
const patientFirstName = computed(
    () => props.patient?.name?.split(" ")[0] || "Paciente"
);

const formattedWeekDay = computed(() => {
    const weekDayMap = {
        monday: "Segunda-feira",
        tuesday: "Terça-feira",
        wednesday: "Quarta-feira",
        thursday: "Quinta-feira",
        friday: "Sexta-feira",
        saturday: "Sábado",
        sunday: "Domingo",
    };
    return appointmentPreferences.value?.weekday
        ? weekDayMap[appointmentPreferences.value.weekday]
        : "";
});

function recurrenceType(recurrence) {
    const recurrenceMap = {
        weekly: "Semanal",
        biweekly: "Quinzenal",
        monthly: "Mensal",
        custom: "Livre",
    };
    return recurrenceMap[recurrence] || "Desconhecido";
}

function toggleReminder() {
    if (!appointmentPreferences.value) return;
    router.patch(
        route("patients.settings.toggle-reminder", props.patient.id),
        {
            send_reminder: !appointmentPreferences.value.send_reminder,
        },
        {
            preserveState: true,
            preserveScroll: true,
            onSuccess: (page) => {
                if (page.props.flash.success) {
                    toast.success(page.props.flash.success);
                }
            },
            onError: () => {
                toast.error("Não foi possível alterar a configuração.");
            },
        }
    );
}

const formattedReminderTimeText = computed(() => {
    if (!appointmentPreferences.value) return "Não definido";
    const period = appointmentPreferences.value.send_reminder_at;
    const timeMap = {
        "36h_before": "36h antes da sessão",
        "24h_before": "24h antes da sessão",
        "12h_before": "12h antes da sessão",
        "1h_before": "1h antes da sessão",
        "30m_before": "30min antes da sessão",
    };
    return timeMap[period] || "Não definido";
});

const showAppointmentSettingsModal = ref(false);
function openAppointmentSettingsModal() {
    showAppointmentSettingsModal.value = true;
}

// --- LÓGICA DE PAGAMENTO ---
const paymentPreferences = computed(() => props.paymentSettings?.preferences);

// NOVO: Computed para obter o nome do destinatário da cobrança
const billingRecipientName = computed(() => {
    const patientContacts = props.patient.contacts;

    if (!patientContacts) return props.patient.name;

    const billing_recipient = patientContacts.find(
        (contact) => contact.billing_receiver === true
    );
    return billing_recipient ? billing_recipient.name : props.patient.name;
});

const isBillingDisabled = computed(() => {
    return !paymentPreferences.value?.price;
});

const formattedSessionPrice = computed(() => {
    const price = paymentPreferences.value?.price;
    if (price === null || price === undefined) {
        return "R$ 0,00";
    }
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(price);
});

const formattedPaymentRecurrenceText = computed(() => {
    if (!paymentPreferences.value?.recurrence) {
        return "Não definido";
    }

    const recurrence = paymentPreferences.value.recurrence;
    const cycle = paymentPreferences.value.recurrence_cycle;
    const sessionsCount = paymentPreferences.value.recurrence_duration;
    const recurrenceMap = {
        per_appointment: "Por sessão",
        package_of_appointments: "Pacote",
        monthly_fee: "Mensalidade fixa",
    };

    let baseText = recurrenceMap[recurrence] || "Não definido";
    if (recurrence === "package_of_appointments") {
        if (cycle === "monthly") {
            baseText = "Mensal (Pacote)";
        } else if (cycle === "number_of_appointments" && sessionsCount) {
            baseText = `A cada ${sessionsCount} sessões`;
        }
    }

    return baseText;
});

// --- FUNÇÃO MODIFICADA ---
function toggleBilling() {
    if (isBillingDisabled.value) {
        toast.info(
            "Defina um valor para a sessão para poder ativar as cobranças automáticas."
        );
        return;
    }

    const newSendBillingValue = !paymentPreferences.value.send_billing;
    const payload = {
        send_billing: newSendBillingValue,
    };

    const isActivatingBilling = newSendBillingValue === true;
    const isPerAppointment =
        paymentPreferences.value.recurrence === "per_appointment";

    if (isActivatingBilling && isPerAppointment) {
        const sendReminder = appointmentPreferences.value?.send_reminder;

        if (sendReminder && !hasFinancialGuardian.value) {
            // Só define como 'with_appointment' se o lembrete estiver ativo E não houver responsável
            payload.send_billing_at = "with_appointment";
        } else {
            // Para todos os outros casos (lembrete desligado OU com responsável), o padrão é 24h antes
            payload.send_billing_at = "24h_before_appointment";
        }
    }

    router.patch(
        route("patients.settings.toggle-billing", props.patient.id),
        payload,
        {
            preserveState: true,
            preserveScroll: true,
            onSuccess: (page) => {
                if (page.props.flash.success) {
                    toast.success(page.props.flash.success);
                }
            },
            onError: () => {
                toast.error(
                    "Não foi possível alterar a configuração de cobrança."
                );
            },
        }
    );
}

const formattedBillingTimeText = computed(() => {
    if (!paymentPreferences.value) return "Não definido";

    const period = paymentPreferences.value.send_billing_at;
    const today = new Date();
    const year = today.getFullYear();
    const month = today.getMonth();

    const getDate = (day) =>
        new Date(
            year,
            month + (day === "begin_of_next_month" ? 1 : 0),
            day === "end_of_current_month" ? 0 : day
        ).getDate();

    switch (period) {
        case "24h_before_appointment":
            return "24h antes da sessão";
        case "right_after_appointment_ends":
            return "Assim que a sessão terminar";
        case "with_appointment":
            return "Com a confirmação de presença";
        case "begin_of_current_month":
            return `Início do mês (dia 0${getDate(5)})`;
        case "mid_of_current_month":
            return `Meio do mês (dia ${getDate(15)})`;
        case "end_of_current_month":
            return `Final do mês (dia ${getDate(25)}`;
        case "begin_of_next_month":
            return `Início do mês seguinte (dia 0${getDate(5)})`;
        case "with_last_appointment":
            return "Na última sessão do ciclo";
        case "ten_minutes_after_appointment":
            return "10 minutos após a sessão";
        case "choose_a_date":
            return `Todo dia ${paymentPreferences.value.billing_date}`;
        default:
            return "Não definido";
    }
});

const showPaymentSettingsModal = ref(false);
function openPaymentSettingsModal() {
    showPaymentSettingsModal.value = true;
}

function handleChildNotification(notification) {
    emit("settings-notification", notification);
}
</script>

<template>
    <div class="space-y-8">
        <section id="panel-Sessoes" class="space-y-4">
            <div class="w-full flex items-center justify-between">
                <div>
                    <h2
                        class="text-lg font-semibold text-gray-900 dark:text-white"
                    >
                        Sessões
                    </h2>
                </div>
                <Button
                    @click="openAppointmentSettingsModal()"
                    variant="secondary"
                    class="shadow-none"
                    :icon-only="true"
                >
                    <CogIcon class="size-5" />
                </Button>
            </div>

            <div
                v-if="appointmentPreferences"
                class="dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
                <div class="flex items-center justify-between px-4 py-3">
                    <div
                        class="flex items-center gap-3 text-sm text-gray-800 dark:text-gray-100"
                    >
                        <CalendarIcon class="size-5" />
                        <span>Dia e Horário</span>
                    </div>
                    <p
                        class="text-sm font-medium text-gray-500 dark:text-gray-400"
                    >
                        {{ formattedWeekDay }},
                        {{ appointmentPreferences.start_time }}
                    </p>
                </div>

                <div class="flex items-center justify-between px-4 py-3">
                    <div
                        class="flex items-center gap-3 text-sm text-gray-800 dark:text-gray-100"
                    >
                        <RefreshIcon class="size-5" />
                        <span>Recorrência</span>
                    </div>
                    <p
                        class="text-sm font-medium text-gray-500 dark:text-gray-400"
                    >
                        {{ recurrenceType(appointmentPreferences.recurrence) }}
                    </p>
                </div>

                <div class="flex items-center justify-between px-4 py-3">
                    <div
                        class="flex items-center gap-3 text-sm text-gray-800 dark:text-gray-100"
                    >
                        <BellIcon class="size-5" />
                        <span>Lembretes de sessão</span>
                    </div>

                    <button
                        type="button"
                        @click="toggleReminder"
                        :class="[
                            appointmentPreferences.send_reminder
                                ? 'bg-aura_blue-main'
                                : 'bg-gray-200 dark:bg-gray-600',
                        ]"
                        class="relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-aura_blue-main focus:ring-offset-2"
                        role="switch"
                        :aria-checked="appointmentPreferences.send_reminder"
                    >
                        <span
                            :class="[
                                appointmentPreferences.send_reminder
                                    ? 'translate-x-5'
                                    : 'translate-x-0',
                            ]"
                            class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                        />
                    </button>
                </div>

                <div
                    v-if="appointmentPreferences.send_reminder"
                    class="w-full flex items-center justify-between px-4 py-3"
                >
                    <div
                        class="flex items-center gap-3 text-sm text-gray-800 dark:text-gray-100"
                    >
                        <ClockIcon class="size-5" />
                        <span>Enviar</span>
                    </div>
                    <p
                        class="w-full text-end text-sm font-medium text-gray-500 dark:text-gray-400"
                    >
                        {{ formattedReminderTimeText }}
                    </p>
                </div>
            </div>

            <div
                v-else
                class="flex flex-col items-center justify-center gap-3 py-8 text-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl"
            >
                <div class="p-3 rounded-full bg-gray-100 dark:bg-dark-eval-2">
                    <CogIcon class="size-8 text-gray-400 dark:text-gray-500" />
                </div>
                <div>
                    <p
                        class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                    >
                        Nenhuma configuração de sessão definida
                    </p>
                    <p class="text-sm text-gray-500 dark:text-gray-400">
                        Clique no ícone de engrenagem para definir horários e
                        recorrência.
                    </p>
                </div>
            </div>
        </section>

        <section id="panel-Pagamento" class="space-y-4">
            <div class="w-full flex items-center justify-between">
                <div>
                    <h2
                        class="text-lg font-semibold text-gray-900 dark:text-white"
                    >
                        Pagamentos
                    </h2>
                </div>
                <Button
                    @click="openPaymentSettingsModal()"
                    variant="secondary"
                    class="shadow-none"
                    :icon-only="true"
                >
                    <CogIcon class="size-5" />
                </Button>
            </div>

            <div
                v-if="paymentPreferences"
                class="dark:bg-gray-900 divide-y divide-gray-200 dark:divide-gray-700 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
                <div class="flex items-center justify-between px-4 py-3">
                    <div
                        class="flex items-center gap-3 text-sm text-gray-800 dark:text-gray-100"
                    >
                        <CurrencyDollarIcon class="size-5" />
                        <span>Valor</span>
                    </div>
                    <p
                        class="text-sm font-medium text-gray-500 dark:text-gray-400"
                    >
                        {{ formattedSessionPrice }}
                    </p>
                </div>

                <div class="flex items-center justify-between px-4 py-3">
                    <div
                        class="flex items-center gap-3 text-sm text-gray-800 dark:text-gray-100"
                    >
                        <RefreshIcon class="size-5" />
                        <span>Cobrança</span>
                    </div>
                    <p
                        class="text-sm font-medium text-gray-500 dark:text-gray-400"
                    >
                        {{ formattedPaymentRecurrenceText }}
                    </p>
                </div>

                <div
                    v-if="!isBillingDisabled"
                    class="flex items-center justify-between px-4 py-3"
                >
                    <div
                        class="flex items-center gap-3 text-sm text-gray-800 dark:text-gray-100"
                    >
                        <BellIcon class="size-5" />
                        <span>Cobranças automáticas</span>
                    </div>

                    <button
                        type="button"
                        @click="toggleBilling"
                        :disabled="isBillingDisabled"
                        :class="[
                            paymentPreferences.send_billing &&
                            !isBillingDisabled
                                ? 'bg-aura_blue-main'
                                : 'bg-gray-200 dark:bg-gray-600',
                        ]"
                        class="relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-aura_blue-main focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        role="switch"
                        :aria-checked="
                            paymentPreferences.send_billing &&
                            !isBillingDisabled
                        "
                    >
                        <span
                            :class="[
                                paymentPreferences.send_billing &&
                                !isBillingDisabled
                                    ? 'translate-x-5'
                                    : 'translate-x-0',
                            ]"
                            class="pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out"
                        />
                    </button>
                </div>
                <div
                    v-if="paymentPreferences.send_billing && !isBillingDisabled"
                    class="w-full flex items-center justify-between px-4 py-3"
                >
                    <div
                        class="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300"
                    >
                        <ClockIcon class="size-5" />
                        <span>Enviar</span>
                    </div>
                    <p
                        class="text-sm font-medium text-gray-500 dark:text-gray-400"
                    >
                        {{ formattedBillingTimeText }}
                    </p>
                </div>

                <div
                    v-if="paymentPreferences.send_billing && !isBillingDisabled"
                    class="w-full flex items-center justify-between px-4 py-3"
                >
                    <div
                        class="flex items-center gap-3 text-sm text-gray-800 dark:text-gray-100"
                    >
                        <UserIcon class="size-5" />
                        <span>Enviar para</span>
                    </div>
                    <p
                        class="text-sm font-medium text-gray-500 dark:text-gray-400"
                    >
                        {{ billingRecipientName }}
                    </p>
                </div>
            </div>

            <div
                v-else
                class="flex flex-col items-center justify-center gap-3 py-8 text-center border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl"
            >
                <div class="p-3 rounded-full bg-gray-100 dark:bg-dark-eval-2">
                    <CogIcon class="size-8 text-gray-400 dark:text-gray-500" />
                </div>
                <div>
                    <p
                        class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                    >
                        Nenhuma configuração de pagamento definida
                    </p>
                    <p class="text-sm text-gray-500 dark:text-gray-400">
                        Clique no ícone de engrenagem para criar uma.
                    </p>
                </div>
            </div>
        </section>

        <UpdateAppointmentSettingsModal
            :show="showAppointmentSettingsModal"
            :patient="patient"
            :appointment-settings="appointmentSettings"
            @close="showAppointmentSettingsModal = false"
            @appointment-notification="handleChildNotification"
        />

        <UpdatePaymentSettingsModal
            :show="showPaymentSettingsModal"
            :patient="patient"
            :payment-settings="paymentSettings"
            :appointment-settings="appointmentSettings"
            @close="showPaymentSettingsModal = false"
            @payment-notification="handleChildNotification"
        />
    </div>
</template>
