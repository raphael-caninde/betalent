<script setup>
import { ref, computed, watch } from "vue";
import { router } from "@inertiajs/vue3";
import axios from "axios";
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import {
    ChartBarIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
} from "@heroicons/vue/outline";
import Button from "@/Components/Button.vue";
import StatCard from "./Components/Cards/StatCard.vue";
import MonthlySummaryCard from "./Components/Cards/MonthlySummaryCard.vue";
import PaymentsPendingCard from "./Components/Cards/PaymentsPendingCard.vue";
import PaymentsReceivedCard from "./Components/Cards/PaymentsReceivedCard.vue";
import StatCardSkeleton from "./Components/Skeletons/StatCardSkeleton.vue";
import MonthlySummaryCardSkeleton from "./Components/Skeletons/MonthlySummaryCardSkeleton.vue";
import PaymentsPendingCardSkeleton from "./Components/Skeletons/PaymentsPendingCardSkeleton.vue";
import PaymentsReceivedCardSkeleton from "./Components/Skeletons/PaymentsReceivedCardSkeleton.vue";
import { toast } from "vue3-toastify";

// --- Estado do Componente ---
const activeTab = ref("Visão Geral");
const tabs = ["Visão Geral", "Pendentes", "Recebidos"];

const props = defineProps({
    current_month: { type: Number },
    current_year: { type: Number },
    expected_amount: { type: Number },
    pending_amount: { type: Number },
    paid_amount: { type: Number },
    // Corrigindo: vêm como objetos do backend
    payments_pending: { type: Object, default: () => ({}) },
    payments_paid: { type: Object, default: () => ({}) },
    pending_count: { type: Number },
    paid_count: { type: Number },
});

// Pegar parâmetros da URL
const urlSegments = window.location.pathname.split("/");
const urlMonth =
    parseInt(urlSegments[urlSegments.length - 1]) || props.current_month;
const urlYear =
    parseInt(urlSegments[urlSegments.length - 2]) || props.current_year;

// Estado reativo para mês/ano atual
const currentMonth = ref(urlMonth);
const currentYear = ref(urlYear);
const isLoading = ref(false);

// Armazenar o mês/ano original (atual)
const originalMonth = props.current_month;
const originalYear = props.current_year;

// Computed para nome do mês
const monthName = computed(() => {
    const months = [
        "Janeiro",
        "Fevereiro",
        "Março",
        "Abril",
        "Maio",
        "Junho",
        "Julho",
        "Agosto",
        "Setembro",
        "Outubro",
        "Novembro",
        "Dezembro",
    ];
    return months[currentMonth.value - 1];
});

// Computed para verificar se não estamos no mês atual
const isNotCurrentMonth = computed(() => {
    return (
        currentMonth.value !== originalMonth ||
        currentYear.value !== originalYear
    );
});

const financialSummary = ref({
    total: props.expected_amount,
    received: props.paid_amount,
    pending: props.pending_amount,
});

// CORREÇÃO PRINCIPAL: Converter objetos para arrays e manter reativos
const unpaidPatients = ref(Object.values(props.payments_pending || {}));
const paidPatients = ref(Object.values(props.payments_paid || {}));
const processingPayments = ref(new Set());

// Computed para facilitar busca por ID nos arrays
const unpaidPatientsMap = computed(() => {
    const map = new Map();
    unpaidPatients.value.forEach((payment, index) => {
        map.set(payment.id, index);
    });
    return map;
});

const paidPatientsMap = computed(() => {
    const map = new Map();
    paidPatients.value.forEach((payment, index) => {
        map.set(payment.id, index);
    });
    return map;
});

// Navegação entre meses
const goToPreviousMonth = () => {
    let targetMonth = currentMonth.value;
    let targetYear = currentYear.value;

    if (targetMonth === 1) {
        targetMonth = 12;
        targetYear--;
    } else {
        targetMonth--;
    }

    router.visit(
        route("tool.finance.see-month", {
            year: targetYear,
            month: targetMonth,
        })
    );
};

const goToNextMonth = () => {
    let targetMonth = currentMonth.value;
    let targetYear = currentYear.value;

    if (targetMonth === 12) {
        targetMonth = 1;
        targetYear++;
    } else {
        targetMonth++;
    }

    router.visit(
        route("tool.finance.see-month", {
            year: targetYear,
            month: targetMonth,
        })
    );
};

// Função para voltar ao mês atual
const goToCurrentMonth = () => {
    router.visit(
        route("tool.finance.see-month", {
            year: originalYear,
            month: originalMonth,
        })
    );
};

// Handlers (integra com teu backend)
const handleRemind = (item) => {
    console.log("Enviar cobrança para", item);
};

const handleMarkPaid = async (payment) => {
    if (processingPayments.value.has(payment.id)) {
        return; // Prevent multiple clicks
    }

    processingPayments.value.add(payment.id);

    const paymentValue =
        parseFloat(payment.patient?.payment_setting?.final_price) || 0;
    const originalPaidStatus = payment.paid;
    const newPaidStatus = !payment.paid;

    // Backup para reverter em caso de erro
    const backupUnpaid = [...unpaidPatients.value];
    const backupPaid = [...paidPatients.value];
    const backupFinancial = { ...financialSummary.value };

    try {
        // Optimistic update - atualizar o pagamento
        payment.paid = newPaidStatus;

        if (newPaidStatus) {
            payment.paid_at = new Date().toISOString().split("T")[0];
        } else {
            payment.paid_at = null;
        }

        // Update financial summary optimistically
        if (newPaidStatus) {
            financialSummary.value.received += paymentValue;
            financialSummary.value.pending -= paymentValue;
        } else {
            financialSummary.value.received -= paymentValue;
            financialSummary.value.pending += paymentValue;
        }

        // CORREÇÃO: Mover payment entre listas usando os computed maps
        if (newPaidStatus) {
            // Move from pending to paid
            const paymentIndex = unpaidPatientsMap.value.get(payment.id);
            if (paymentIndex !== undefined) {
                const movedPayment = unpaidPatients.value.splice(
                    paymentIndex,
                    1
                )[0];
                paidPatients.value.unshift(movedPayment);
            }
        } else {
            // Move from paid to pending
            const paymentIndex = paidPatientsMap.value.get(payment.id);
            if (paymentIndex !== undefined) {
                const movedPayment = paidPatients.value.splice(
                    paymentIndex,
                    1
                )[0];
                unpaidPatients.value.unshift(movedPayment);

                console.log(unpaidPatients.value);
            }
        }

        // Make API call using session endpoint
        const response = await axios.patch(
            route("tool.new-finance.session.update-status", payment),
            {
                status: newPaidStatus,
            }
        );

        if (response.data.success) {
            // Update with server response
            payment.paid = response.data.payment.status === "paid";
            payment.paid_at = response.data.payment.paid_at;

            toast.success(response.data.message, {
                position: toast.POSITION.TOP_CENTER,
                autoClose: 3000,
            });
        }
    } catch (error) {
        // CORREÇÃO: Reverter para o backup completo em caso de erro
        unpaidPatients.value = backupUnpaid;
        paidPatients.value = backupPaid;
        financialSummary.value = backupFinancial;

        // Reverter o status do pagamento
        payment.paid = originalPaidStatus;
        if (originalPaidStatus) {
            payment.paid_at = new Date().toISOString().split("T")[0];
        } else {
            payment.paid_at = null;
        }

        console.error("Error updating session payment status:", error);

        const errorMessage =
            error.response?.data?.message ||
            "Erro ao atualizar status do pagamento";
        toast.error(errorMessage, {
            position: toast.POSITION.TOP_CENTER,
            autoClose: 5000,
        });
    } finally {
        processingPayments.value.delete(payment.id);
    }
};

const handleSendBilling = async (payment) => {
    try {
        if (!payment) {
            return;
        }

        const response = await axios.post(
            route("tool.new-finance.session.send-payment-reminder", {
                event: payment.id,
            })
        );

        if (response.status === 200) {
            toast.success("Cobrança enviada ao cliente!", {
                position: toast.POSITION.TOP_CENTER,
                autoClose: 3000,
            });
        }
    } catch (error) {
        toast.error("Não foi possível enviar a cobrança, tente novamente.", {
            position: toast.POSITION.TOP_CENTER,
            autoClose: 5000,
        });
    }
};

const handleOpen = (item) => {
    console.log("Abrir paciente", item);
};

// Watch para atualizar os arrays quando as props mudarem (navegação entre meses)
watch(
    () => props.payments_pending,
    (newValue) => {
        unpaidPatients.value = Object.values(newValue || {});
    },
    { immediate: true }
);

watch(
    () => props.payments_paid,
    (newValue) => {
        paidPatients.value = Object.values(newValue || {});
    },
    { immediate: true }
);

// Watch para atualizar o resumo financeiro quando as props mudarem
watch(
    () => [props.expected_amount, props.paid_amount, props.pending_amount],
    ([expected, paid, pending]) => {
        financialSummary.value = {
            total: expected,
            received: paid,
            pending: pending,
        };
    },
    { immediate: true }
);
</script>

<template>
    <AuthenticatedLayout title="Financeiro">
        <template #header>
            <div class="max-w-2xl mx-auto flex items-center justify-between">
                <h2
                    class="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200"
                >
                    Financeiro
                </h2>
                <Button
                    :href="route('tool.finance.analytics')"
                    variant="secondary"
                    class="flex items-center gap-2 shadow-none"
                    :icon-only="true"
                >
                    <ChartBarIcon class="size-5" />
                </Button>
            </div>
        </template>

        <div class="max-w-2xl mx-auto space-y-6">
            <div class="w-full flex items-center justify-end">
                <Button
                    v-if="isNotCurrentMonth"
                    variant="primary"
                    size="sm"
                    @click="goToCurrentMonth"
                    :disabled="isLoading"
                    class="text-xs"
                >
                    Voltar ao mês atual
                </Button>
            </div>
            <div class="flex items-center justify-between">
                <Button
                    variant="secondary"
                    :icon-only="true"
                    class="shadow-none"
                    @click="goToPreviousMonth"
                    :disabled="isLoading"
                >
                    <ChevronLeftIcon class="size-5" />
                </Button>
                <div class="flex flex-col items-center space-y-2">
                    <h3
                        class="text-xl font-semibold text-gray-900 dark:text-white"
                    >
                        {{ monthName }}, {{ currentYear }}
                    </h3>
                </div>
                <Button
                    variant="secondary"
                    :icon-only="true"
                    class="shadow-none"
                    @click="goToNextMonth"
                    :disabled="isLoading"
                >
                    <ChevronRightIcon class="size-5" />
                </Button>
            </div>

            <div class="border-b border-gray-200 dark:border-gray-700">
                <nav
                    class="-mb-px flex justify-center space-x-6"
                    aria-label="Tabs"
                >
                    <button
                        v-for="tab in tabs"
                        :key="tab"
                        @click="activeTab = tab"
                        :class="[
                            activeTab === tab
                                ? 'border-aura_blue-main text-aura_blue-main hover:text-aura_blue-light hover:border-aura_blue-light'
                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:hover:border-gray-600 dark:hover:text-gray-400',
                            'whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors',
                        ]"
                    >
                        {{ tab }}
                    </button>
                </nav>
            </div>

            <div
                v-if="isLoading && activeTab === 'Visão Geral'"
                class="space-y-4"
            >
                <StatCardSkeleton />
                <MonthlySummaryCardSkeleton />
            </div>

            <div
                v-else-if="isLoading && activeTab === 'Pendentes'"
                class="space-y-4"
            >
                <PaymentsPendingCardSkeleton />
            </div>

            <div
                v-else-if="isLoading && activeTab === 'Recebidos'"
                class="space-y-4"
            >
                <PaymentsReceivedCardSkeleton />
            </div>

            <div v-else-if="activeTab === 'Visão Geral'" class="space-y-4">
                <StatCard
                    title="Esse Mês"
                    :value="`${financialSummary.received
                        .toLocaleString('en-US', { minimumFractionDigits: 2 })
                        .replace(',', '')}`"
                />

                <MonthlySummaryCard
                    :total="financialSummary.total"
                    :received="financialSummary.received"
                />
            </div>

            <div v-else-if="activeTab === 'Pendentes'" class="space-y-4">
                <PaymentsPendingCard
                    :items="unpaidPatients"
                    :pending_amount="financialSummary.pending"
                    :processingPayments="processingPayments"
                    @remind="handleRemind"
                    @mark-paid="handleMarkPaid"
                    @open="handleOpen"
                    @send-billing="handleSendBilling"
                />
            </div>

            <div v-else-if="activeTab === 'Recebidos'" class="space-y-4">
                <PaymentsReceivedCard
                    :items="paidPatients"
                    :paid_amount="financialSummary.received"
                    :processingPayments="processingPayments"
                    @remind="handleRemind"
                    @mark-paid="handleMarkPaid"
                    @open="handleOpen"
                />
            </div>
        </div>
    </AuthenticatedLayout>
</template>
