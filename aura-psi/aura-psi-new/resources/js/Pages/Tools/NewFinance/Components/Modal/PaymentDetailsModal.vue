<script setup>
import { computed } from "vue";
import axios from "axios";
// Importações de ícones, incluindo o ChevronRightIcon
import {
    XIcon,
    UserIcon,
    CalendarIcon,
    ClockIcon,
    ExclamationIcon,
    PaperAirplaneIcon,
    CheckIcon,
    CollectionIcon,
    ChevronRightIcon, // Importação adicionada
    DownloadIcon,
} from "@heroicons/vue/outline";
import Modal from "@/Components/Modal.vue";
import Button from "@/Components/Button.vue";
import { formatDate } from "@/Composables/AuraUtils";

const props = defineProps({
    show: { type: Boolean, default: false },
    payment: { type: Object, default: () => null },
    processing: { type: Boolean, default: false },
});

const emit = defineEmits(["close", "remind", "mark-paid", "send-billing"]);

// --- Funções Auxiliares ---
const currency = (value) => {
    return (
        value?.toLocaleString("pt-BR", {
            style: "currency",
            currency: "BRL",
        }) || "R$ 0,00"
    );
};

const formatDateTime = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

// --- Propriedades Computadas ---
const paymentStatus = computed(() => {
    if (!props.payment) return null;

    if (props.payment.paid) {
        return {
            label: "Pago",
            icon: CheckIcon,
            color: "text-teal-600 dark:text-teal-400",
            bgColor: "bg-teal-100 dark:bg-teal-500/10",
        };
    }

    if (props.payment.count_days_late > 0) {
        return {
            label: `${props.payment.count_days_late} ${
                props.payment.count_days_late > 1
                    ? "dias de atraso"
                    : "dia de atraso"
            }`,
            icon: ExclamationIcon,
            color: "text-red-600 dark:text-red-400",
            bgColor: "bg-red-100 dark:bg-red-500/10",
        };
    }

    return {
        label: "Pendente",
        icon: ClockIcon,
        color: "text-green-600 dark:text-green-400",
        bgColor: "bg-green-100 dark:bg-green-500/10",
    };
});

const finalPrice = computed(() => {
    // Handle different data structures
    if (props.payment?.patient?.payment_setting?.final_price) {
        return Number(props.payment.patient.payment_setting.final_price) || 0;
    }
    // Fallback to payment amount if no patient payment setting
    return Number(props.payment?.amount) || 0;
});

// Computed property for patient name (handles different data structures)
const patientName = computed(() => {
    return props.payment?.patient?.name || "Paciente";
});

// Propriedade computada para extrair as iniciais do paciente
const patientInitials = computed(() => {
    const name = patientName.value;
    if (!name || name === "Paciente") return "?";

    const parts = name.split(" ").filter(Boolean);
    if (parts.length > 1) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    } else if (parts.length === 1) {
        return `${parts[0][0]}`.toUpperCase();
    }
    return "?";
});

// --- Manipuladores de Evento ---
const handleRemind = () => {
    emit("remind", props.payment);
    emit("close");
};

const handleMarkPaid = () => {
    emit("mark-paid", props.payment);
    emit("close");
};

const handleSendBilling = async () => {
    emit("send-billing", props.payment);
    emit("close");
};
</script>

<template>
    <Modal :show="show" @close="$emit('close')" max-width="xl">
        <div v-if="payment" class="space-y-6 p-6">
            <div class="flex items-start justify-between">
                <div>
                    <h3
                        class="text-lg font-medium text-slate-800 dark:text-slate-100"
                    >
                        Detalhes do Pagamento
                    </h3>
                </div>
                <Button
                    @click="$emit('close')"
                    variant="secondary"
                    class="shadow-none"
                    iconOnly
                >
                    <XIcon class="size-5" />
                </Button>
            </div>

            <div class="w-full space-y-4">
                <div
                    v-if="payment.count_days_late > 0"
                    class="border border-red-400 dark:border-red-700 flex items-center gap-4 rounded-xl bg-red-50 p-4 text-sm text-red-800 dark:bg-red-500/20 dark:text-red-200"
                >
                    <div
                        class="flex size-10 flex-shrink-0 items-center justify-center rounded-xl bg-red-200 dark:bg-red-500/20"
                    >
                        <ExclamationIcon
                            class="size-5 text-red-600 dark:text-red-400"
                        />
                    </div>
                    <div>
                        <h4 class="font-semibold">Pagamento Atrasado</h4>
                        <p class="text-rose-700 dark:text-rose-300">
                            Este pagamento está com {{ paymentStatus.label }}.
                        </p>
                    </div>
                </div>

                <div
                    v-else-if="payment.paid"
                    class="border border-green-400 dark:border-green-700 flex items-center gap-4 rounded-xl bg-green-50 p-4 text-sm text-green-800 dark:bg-green-500/20 dark:text-green-200"
                >
                    <div
                        class="flex size-10 flex-shrink-0 items-center justify-center rounded-xl bg-green-200 dark:bg-green-500/20"
                    >
                        <CheckIcon
                            class="size-5 text-green-600 dark:text-green-400"
                        />
                    </div>
                    <div>
                        <h4 class="font-semibold">Pagamento Realizado</h4>
                        <p class="text-emerald-700 dark:text-emerald-300">
                            Paciente já realizou o pagamento!
                        </p>
                    </div>
                </div>

                <div
                    v-else
                    class="border border-yellow-400 dark:border-yellow-700 flex items-center gap-4 rounded-xl bg-yellow-50 p-4 text-sm text-yellow-800 dark:bg-yellow-500/20 dark:text-yellow-200"
                >
                    <div
                        class="flex size-10 flex-shrink-0 items-center justify-center rounded-xl bg-yellow-200 dark:bg-yellow-500/20"
                    >
                        <ClockIcon
                            class="size-5 text-yellow-600 dark:text-yellow-400"
                        />
                    </div>
                    <div>
                        <h4 class="font-semibold">Aguardando...</h4>
                        <p class="text-amber-700 dark:text-amber-300">
                            Ainda não está na hora do paciente pagar.
                        </p>
                    </div>
                </div>

                <div
                    class="flex items-center gap-4 rounded-xl border border-slate-200 dark:border-slate-700 p-3.5 dark:bg-dark-eval-1 transition-all"
                >
                    <div
                        class="flex size-11 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-500/20"
                    >
                        <span
                            class="text-lg font-bold text-indigo-600 dark:text-indigo-400"
                            >{{ patientInitials }}</span
                        >
                    </div>
                    <div class="flex-1">
                        <h4
                            class="text-base font-semibold text-slate-800 dark:text-slate-100"
                        >
                            {{ patientName }}
                        </h4>
                    </div>
                </div>

                <!-- Valor / Vencimento -->
                <div class="grid grid-cols-2 gap-4">
                    <div
                        class="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-dark-eval-1"
                    >
                        <span class="text-sm text-slate-500 dark:text-slate-400"
                            >Valor Total</span
                        >
                        <p
                            class="text-xl font-normal text-slate-800 dark:text-slate-100"
                        >
                            {{ currency(finalPrice) }}
                        </p>
                    </div>
                    <div
                        class="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-dark-eval-1"
                    >
                        <span class="text-sm text-slate-500 dark:text-slate-400"
                            >Vencimento</span
                        >
                        <p
                            class="text-xl font-normal text-slate-800 dark:text-slate-100"
                        >
                            {{ formatDate(payment.billing_due_date) }}
                        </p>
                    </div>
                </div>
            </div>

            <hr class="border-slate-200 dark:border-slate-700/50" />

            <!-- Lista Sessões -->
            <div
                v-if="
                    payment.patient?.payment_setting?.recurrence !==
                    'monthly_fee'
                "
            >
                <div
                    v-if="
                        payment.appointments && payment.appointments.length > 0
                    "
                >
                    <h4
                        class="flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400"
                    >
                        <CollectionIcon class="size-4" />
                        Sessões Cobradas
                    </h4>
                    <ul
                        class="mt-3 space-y-2 rounded-xl border bg-slate-100 p-3 dark:border-slate-700 dark:bg-dark-eval-0 max-h-60 overflow-y-auto"
                    >
                        <li
                            v-for="appointment in payment.appointments"
                            :key="appointment.id"
                            class="flex items-center justify-between rounded-lg bg-white p-3 dark:bg-dark-eval-1"
                        >
                            <div class="flex items-center gap-3">
                                <div
                                    class="flex size-8 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/10"
                                >
                                    <CalendarIcon
                                        class="size-4 text-indigo-600 dark:text-indigo-400"
                                    />
                                </div>
                                <div>
                                    <p
                                        class="text-sm font-medium text-slate-800 dark:text-slate-200"
                                    >
                                        {{ appointment.title }}
                                    </p>
                                    <p
                                        class="text-xs text-slate-500 dark:text-slate-400"
                                    >
                                        {{
                                            formatDateTime(appointment.datetime)
                                        }}
                                    </p>
                                </div>
                            </div>
                            <div class="text-right">
                                <p
                                    class="text-sm font-medium text-slate-800 dark:text-slate-200"
                                >
                                    {{
                                        currency(
                                            Number(
                                                payment.patient?.payment_setting
                                                    ?.unit_price
                                            ) || 0
                                        )
                                    }}
                                </p>
                            </div>
                        </li>
                    </ul>
                </div>
            </div>

            <div v-else>
                <div
                    v-if="
                        payment.appointments && payment.appointments.length > 0
                    "
                >
                    <h4
                        class="flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400"
                    >
                        <CollectionIcon class="size-4" />
                        Sessões da mensalidade
                    </h4>
                    <ul
                        class="mt-3 space-y-2 rounded-xl border bg-slate-100 p-3 dark:border-slate-700 dark:bg-dark-eval-0 max-h-60 overflow-y-auto"
                    >
                        <li
                            v-for="appointment in payment.appointments"
                            :key="appointment.id"
                            class="flex items-center justify-between rounded-lg bg-white p-3 dark:bg-dark-eval-1"
                        >
                            <div class="flex items-center gap-3">
                                <div
                                    class="flex size-8 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/10"
                                >
                                    <CalendarIcon
                                        class="size-4 text-indigo-600 dark:text-indigo-400"
                                    />
                                </div>
                                <div>
                                    <p
                                        class="text-sm font-medium text-slate-800 dark:text-slate-200"
                                    >
                                        {{ appointment.title }}
                                    </p>
                                    <p
                                        class="text-xs text-slate-500 dark:text-slate-400"
                                    >
                                        {{
                                            formatDateTime(appointment.datetime)
                                        }}
                                    </p>
                                </div>
                            </div>
                        </li>
                    </ul>
                </div>
            </div>

            <div
                class="flex gap-2 border-slate-200 pt-6 dark:border-slate-700/50"
            >
                <!-- <Button v-if="!payment.paid" @click="handleRemind" variant="secondary" class="w-full justify-center shadow-none">
                    <PaperAirplaneIcon class="mr-2 size-4 rotate-90" />
                    Enviar Lembrete
                </Button>
                <div v-else></div> -->
                <!-- <Button v-else variant="secondary" class="w-full justify-center shadow-none">
                    <DownloadIcon class="mr-2 size-4" />
                    Comprovante
                </Button> -->

                <Button
                    v-if="!payment.paid"
                    @click="handleSendBilling"
                    class="w-full justify-center"
                >
                    Enviar cobrança
                </Button>

                <Button
                    @click="handleMarkPaid"
                    :variant="payment.paid ? 'danger' : 'primary'"
                    :disabled="processing"
                    class="w-full justify-center"
                >
                    <CheckIcon v-if="!payment.paid" class="mr-2 size-4" />
                    <XIcon v-else class="mr-2 size-4" />
                    {{
                        processing
                            ? "Processando..."
                            : payment.paid
                            ? "Marcar como pendente"
                            : "Marcar como pago"
                    }}
                </Button>
            </div>
        </div>

        <div v-else class="flex h-64 items-center justify-center">
            <p class="text-slate-500 dark:text-slate-400">
                Nenhum pagamento selecionado
            </p>
        </div>
    </Modal>
</template>
