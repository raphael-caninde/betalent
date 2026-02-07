<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import RedirectBackButton from "@/Pages/Components/RedirectBackButton.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import Button from "@/Components/Button.vue";
import {
    SearchIcon,
    CurrencyDollarIcon,
    ChevronDownIcon,
    CollectionIcon,
    CheckCircleIcon,
    ExclamationCircleIcon,
} from "@heroicons/vue/outline";
import { computed, ref, watch, shallowRef, toRefs } from "vue";
import PaymentDetailsModal from "@/Pages/Tools/NewFinance/Components/Modal/PaymentDetailsModal.vue";
import { formatDate } from "@/Composables/AuraUtils";
import { toast } from "vue3-toastify";

// ==================== PROPS ====================
const props = defineProps({
    patient: {
        type: Object,
        required: true,
    },
    // Recebe os dados brutos agrupados pelo backend
    patient_payments: {
        type: Array,
        default: () => [],
    },
});

const { patient, patient_payments } = toRefs(props);

// ==================== STATE ====================
const searchTerm = ref("");
const expandedYears = shallowRef(new Set());
const expandedMonths = shallowRef(new Set());
const showModal = ref(false);
const selectedPayment = ref(null);
const processingPayments = ref(new Set());
const localPayments = ref([...patient_payments.value]);

// ==================== CONSTANTS & CONFIGS ====================
const MONTH_NAMES = Object.freeze([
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
]);

// 1. ADICIONADO O STATUS 'LATE'
const STATUS_CONFIG = Object.freeze({
    paid: {
        label: "Pago",
        classes:
            "bg-green-100 text-green-800 dark:bg-green-800/20 dark:text-green-400",
    },
    pending: {
        label: "Pendente",
        classes:
            "bg-yellow-100 text-yellow-800 dark:bg-yellow-800/20 dark:text-yellow-400",
    },
    late: {
        label: "Atrasado",
        classes: "bg-red-100 text-red-800 dark:bg-red-800/20 dark:text-red-400",
    },
});

const PAYMENT_TYPE_CONFIG = Object.freeze({
    per_appointment: { icon: CurrencyDollarIcon, label: "Avulso" },
    package_of_appointments: { icon: CollectionIcon, label: "Pacote" },
    monthly_fee: { icon: CollectionIcon, label: "Mensalidade" },
});

// ==================== UTILITY FUNCTIONS ====================
const formatCurrency = (value) => {
    return new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
    }).format(Number(value) || 0);
};
const getStatusConfig = (status) =>
    STATUS_CONFIG[status] || {
        label: status,
        classes: "bg-gray-100 text-gray-800",
    };

const getPaymentTypeConfig = (recurrence) => {
    return (
        PAYMENT_TYPE_CONFIG[recurrence] || PAYMENT_TYPE_CONFIG.per_appointment
    );
};

// ==================== DATA ADAPTER LAYER ====================
const processedItems = computed(() => {
    if (!localPayments.value?.length) return [];

    return localPayments.value.map((item) => {
        const setting = item.patient.payment_setting;
        const isGroup = !!item.payment_group_hash;
        const firstAppointment = item.appointments?.[0] || {};
        const title = isGroup
            ? `${getPaymentTypeConfig(setting.recurrence).label} de ${
                  patient.value.name
              }`
            : firstAppointment.title || "Sessão Avulsa";

        let status;
        if (item.paid) {
            status = "paid";
        } else if (item.is_payment_late) {
            status = "late";
        } else {
            status = "pending";
        }

        // 👇 importante: NÃO usar { ...item } aqui
        return Object.assign(item, {
            amount: Number(setting.final_price),
            status,
            type: setting.recurrence,
            isGroup,
            paymentsCount: item.appointments?.length || 0,
            parsedDate: new Date(firstAppointment.datetime || new Date()),
            title,
        });
    });
});

// ==================== COMPUTED PROPERTIES ====================

const paymentSummary = computed(() => {
    // 3. AJUSTADO PARA USAR processedItems E CALCULAR CORRETAMENTE
    return processedItems.value.reduce(
        (summary, item) => {
            if (item.status === "paid") {
                summary.totalPaid += item.amount;
            } else {
                // status 'pending' ou 'late'
                summary.totalOwed += item.amount;
            }
            return summary;
        },
        { totalPaid: 0, totalOwed: 0 }
    );
});

const groupedAndSortedPayments = computed(() => {
    const groups = processedItems.value.reduce((acc, item) => {
        const year = item.parsedDate.getFullYear().toString();
        const month = item.parsedDate.getMonth();
        const monthKey = `${year}-${String(month + 1).padStart(2, "0")}`;

        if (!acc[year])
            acc[year] = { months: {}, totalAmount: 0, paymentCount: 0 };
        if (!acc[year].months[monthKey])
            acc[year].months[monthKey] = {
                monthName: MONTH_NAMES[month],
                payments: [],
            };

        acc[year].months[monthKey].payments.push(item);
        acc[year].totalAmount += item.amount;
        acc[year].paymentCount++;
        return acc;
    }, {});

    Object.keys(groups)
        .sort((a, b) => Number(b) - Number(a))
        .forEach((year) => {
            Object.keys(groups[year].months)
                .sort()
                .reverse()
                .forEach((monthKey) => {
                    groups[year].months[monthKey].payments.sort(
                        (a, b) => b.parsedDate - a.parsedDate
                    );
                });
        });
    return groups;
});

const filteredPayments = computed(() => {
    const searchValue = searchTerm.value.trim().toLowerCase();
    if (!searchValue) return groupedAndSortedPayments.value;

    const filtered = {};
    for (const [year, yearData] of Object.entries(
        groupedAndSortedPayments.value
    )) {
        const filteredMonths = {};
        for (const [monthKey, monthData] of Object.entries(yearData.months)) {
            const matchingPayments = monthData.payments.filter(
                (payment) =>
                    (payment.title || "").toLowerCase().includes(searchValue) ||
                    formatCurrency(payment.amount)
                        .toLowerCase()
                        .includes(searchValue) ||
                    formatDate(payment.billing_due_date)
                        .toLowerCase()
                        .includes(searchValue)
            );
            if (matchingPayments.length > 0) {
                filteredMonths[monthKey] = {
                    ...monthData,
                    payments: matchingPayments,
                };
            }
        }
        if (Object.keys(filteredMonths).length > 0) {
            const paymentCount = Object.values(filteredMonths).reduce(
                (sum, m) => sum + m.payments.length,
                0
            );
            const totalAmount = Object.values(filteredMonths).reduce(
                (sum, m) =>
                    sum +
                    m.payments.reduce((monthSum, p) => monthSum + p.amount, 0),
                0
            );
            filtered[year] = {
                ...yearData,
                months: filteredMonths,
                paymentCount,
                totalAmount,
            };
        }
    }
    return filtered;
});

const hasPayments = computed(() => processedItems.value.length > 0);
const hasResults = computed(
    () => Object.keys(filteredPayments.value).length > 0
);
const isSearching = computed(() => Boolean(searchTerm.value.trim()));

// ==================== METHODS ====================
const toggleExpansion = (set, key) => {
    const newSet = new Set(set.value);
    newSet.has(key) ? newSet.delete(key) : newSet.add(key);
    set.value = newSet;
};
const toggleYear = (year) => toggleExpansion(expandedYears, year);
const toggleMonth = (monthKey) => toggleExpansion(expandedMonths, monthKey);
const isYearExpanded = (year) => expandedYears.value.has(year);
const isMonthExpanded = (monthKey) => expandedMonths.value.has(monthKey);

const seePaymentDetails = (payment) => {
    selectedPayment.value = payment;
    showModal.value = true;
};
const closeModal = () => {
    showModal.value = false;
    selectedPayment.value = null;
};
const handleRemind = (payment) => {
    console.log("Remind payment:", payment);
};

const handleMarkPaid = async (payment) => {
    if (processingPayments.value.has(payment.id)) return;
    processingPayments.value.add(payment.id);

    const originalPaidStatus = payment.paid;
    const originalPaidAt = payment.paid_at;
    const originalStatus = payment.status;

    const newPaidStatus = !payment.paid;
    payment.paid = newPaidStatus;
    payment.paid_at = newPaidStatus
        ? new Date().toISOString().split("T")[0]
        : null;
    payment.status = newPaidStatus
        ? "paid"
        : payment.is_payment_late
        ? "late"
        : "pending";

    try {
        const response = await axios.patch(
            route("tool.new-finance.session.update-status", payment),
            { status: newPaidStatus }
        );

        if (response.data.success) {
            payment.paid = response.data.payment.status === "paid";
            payment.paid_at = response.data.payment.paid_at;
            payment.status = payment.paid
                ? "paid"
                : payment.is_payment_late
                ? "late"
                : "pending";

            toast.success(response.data.message, {
                position: toast.POSITION.TOP_CENTER,
                autoClose: 3000,
            });
        }
    } catch (error) {
        // rollback
        payment.paid = originalPaidStatus;
        payment.paid_at = originalPaidAt;
        payment.status = originalStatus;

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

// ==================== WATCHERS ====================
watch(
    groupedAndSortedPayments,
    (newGroups) => {
        const allYears = Object.keys(newGroups);
        const allMonths = allYears.flatMap((year) =>
            Object.keys(newGroups[year].months)
        );
        expandedYears.value = new Set(allYears);
        expandedMonths.value = new Set(allMonths);
    },
    { immediate: true }
);
</script>

<template>
    <AuthenticatedLayout :title="`Pagamentos de ${patient.name}`">
        <template #header>
            <div class="max-w-2xl mx-auto space-y-4">
                <RedirectBackButton
                    :route="route('patients.show', patient.id)"
                />
            </div>
        </template>

        <div class="max-w-2xl mx-auto space-y-6">
            <div
                v-if="paymentSummary.totalOwed > 0"
                class="bg-white dark:bg-dark-eval-1 shadow-md rounded-xl p-4 flex items-start gap-4"
            >
                <div class="space-y-1">
                    <p class="text-sm text-gray-500 dark:text-gray-400">
                        {{ patient.name }} te deve um total de:
                    </p>
                    <p
                        class="text-xl font-semibold text-gray-900 dark:text-gray-100"
                    >
                        {{ formatCurrency(paymentSummary.totalOwed) }}
                    </p>
                </div>
            </div>

            <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Histórico de pagamentos de {{ patient.name }}
            </h2>

            <InputIconWrapper>
                <template #icon>
                    <SearchIcon
                        aria-hidden="true"
                        class="h-5 w-5 text-gray-400"
                    />
                </template>
                <Input
                    withIcon
                    v-model="searchTerm"
                    type="text"
                    placeholder="Pesquise por mês, título, valor ou data..."
                    class="block w-full rounded-xl bg-transparent dark:bg-transparent"
                />
            </InputIconWrapper>

            <div
                v-if="isSearching && hasResults"
                class="text-sm text-gray-600 dark:text-gray-400"
            >
                Resultados com
                <span class="font-semibold text-indigo-600"
                    >"{{ searchTerm }}"</span
                >
            </div>

            <div v-if="hasResults" class="space-y-6">
                <div
                    v-for="(
                        { months, totalAmount, paymentCount }, year
                    ) in filteredPayments"
                    :key="year"
                    class="space-y-3"
                >
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-3">
                            <h3
                                class="text-xl text-gray-500 dark:text-gray-400"
                            >
                                {{ year }}
                            </h3>
                            <div
                                class="flex items-center gap-2 text-xs text-gray-400"
                            >
                                <span
                                    >{{ paymentCount }} item{{
                                        paymentCount > 1 ? "ns" : ""
                                    }}</span
                                >
                            </div>
                        </div>
                        <div class="flex items-center gap-2 flex-1">
                            <div
                                class="h-px flex-1 bg-gray-200 dark:bg-gray-700"
                            ></div>
                            <Button
                                @click="toggleYear(year)"
                                variant="secondary"
                                class="shadow-none"
                                iconOnly
                                :aria-label="`${
                                    isYearExpanded(year)
                                        ? 'Recolher'
                                        : 'Expandir'
                                } ano ${year}`"
                            >
                                <ChevronDownIcon
                                    :class="{
                                        '-rotate-90': !isYearExpanded(year),
                                        'rotate-0': isYearExpanded(year),
                                    }"
                                    class="size-4 text-gray-400 transition-transform duration-200"
                                />
                            </Button>
                        </div>
                    </div>

                    <transition
                        enter-active-class="transition-all duration-300 ease-out"
                        enter-from-class="opacity-0 max-h-0"
                        enter-to-class="opacity-100 max-h-screen"
                        leave-active-class="transition-all duration-300 ease-in"
                        leave-from-class="opacity-100 max-h-screen"
                        leave-to-class="opacity-0 max-h-0"
                    >
                        <div
                            v-show="isYearExpanded(year)"
                            class="space-y-4 overflow-hidden"
                        >
                            <div
                                v-for="(monthData, monthKey) in months"
                                :key="monthKey"
                                class="space-y-3"
                            >
                                <div
                                    class="w-full flex items-center justify-between gap-2"
                                >
                                    <h4
                                        class="text-md font-medium text-gray-700 dark:text-gray-300"
                                    >
                                        {{ monthData.monthName }}
                                        <span
                                            class="text-sm font-normal text-gray-500"
                                            >({{
                                                monthData.payments.length
                                            }})</span
                                        >
                                    </h4>
                                    <div
                                        class="flex items-center justify-end gap-2 flex-1"
                                    >
                                        <Button
                                            @click="toggleMonth(monthKey)"
                                            variant="secondary"
                                            class="shadow-none"
                                            iconOnly
                                            :aria-label="`${
                                                isMonthExpanded(monthKey)
                                                    ? 'Recolher'
                                                    : 'Expandir'
                                            } ${monthData.monthName}`"
                                        >
                                            <ChevronDownIcon
                                                :class="{
                                                    '-rotate-90':
                                                        !isMonthExpanded(
                                                            monthKey
                                                        ),
                                                    'rotate-0':
                                                        isMonthExpanded(
                                                            monthKey
                                                        ),
                                                }"
                                                class="size-3 text-gray-400 transition-transform duration-200"
                                            />
                                        </Button>
                                    </div>
                                </div>

                                <transition
                                    enter-active-class="transition-all duration-300 ease-out"
                                    enter-from-class="opacity-0 max-h-0"
                                    enter-to-class="opacity-100 max-h-screen"
                                    leave-active-class="transition-all duration-300 ease-in"
                                    leave-from-class="opacity-100 max-h-screen"
                                    leave-to-class="opacity-0 max-h-0"
                                >
                                    <div
                                        v-show="isMonthExpanded(monthKey)"
                                        class="space-y-2 pb-2 overflow-hidden"
                                    >
                                        <article
                                            v-for="payment in monthData.payments"
                                            :key="payment.id"
                                            @click="seePaymentDetails(payment)"
                                            class="flex items-center gap-4 rounded-xl shadow-sm border border-gray-200 bg-white p-4 transition-colors duration-200 hover:bg-gray-50 dark:hover:bg-dark-eval-2 cursor-pointer dark:border-gray-700 dark:bg-dark-eval-1"
                                        >
                                            <div
                                                class="flex size-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-800/70"
                                            >
                                                <component
                                                    :is="
                                                        getPaymentTypeConfig(
                                                            payment.type
                                                        ).icon
                                                    "
                                                    class="size-5 text-indigo-600 dark:text-indigo-400"
                                                />
                                            </div>
                                            <div class="flex-1 min-w-0">
                                                <h5
                                                    class="text-sm font-medium text-gray-900 dark:text-gray-100 truncate"
                                                >
                                                    {{ payment.title }}
                                                </h5>
                                                <div
                                                    class="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-1"
                                                >
                                                    <span>{{
                                                        formatDate(
                                                            payment.billing_due_date
                                                        )
                                                    }}</span>
                                                    <span
                                                        v-if="payment.isGroup"
                                                        class="text-indigo-600 dark:text-indigo-400 font-medium"
                                                        >({{
                                                            payment.paymentsCount
                                                        }}
                                                        sessões)</span
                                                    >
                                                </div>
                                            </div>
                                            <div
                                                class="flex flex-col items-end justify-end gap-2 flex-shrink-0"
                                            >
                                                <span
                                                    :class="
                                                        getStatusConfig(
                                                            payment.status
                                                        ).classes
                                                    "
                                                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                                                    >{{
                                                        getStatusConfig(
                                                            payment.status
                                                        ).label
                                                    }}</span
                                                >
                                                <div class="text-right">
                                                    <p
                                                        class="text-sm font-medium text-gray-900 dark:text-gray-100"
                                                    >
                                                        {{
                                                            formatCurrency(
                                                                payment.amount
                                                            )
                                                        }}
                                                    </p>
                                                </div>
                                            </div>
                                        </article>
                                    </div>
                                </transition>
                            </div>
                        </div>
                    </transition>
                </div>
            </div>

            <div v-else class="text-center py-12">
                <CurrencyDollarIcon
                    class="mx-auto h-12 w-12 text-gray-400 mb-4"
                />
                <h3
                    class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2"
                >
                    {{
                        isSearching
                            ? "Nenhum resultado encontrado"
                            : "Nenhum registro de pagamento"
                    }}
                </h3>
                <p
                    class="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto"
                >
                    {{
                        isSearching
                            ? `Não encontrei nenhum registro com o termo "${searchTerm}".`
                            : "Este paciente ainda não possui pagamentos registrados."
                    }}
                </p>
            </div>
        </div>

        <PaymentDetailsModal
            :show="showModal"
            :payment="selectedPayment"
            :processing="
                selectedPayment && processingPayments.has(selectedPayment.id)
            "
            @close="closeModal"
            @remind="handleRemind"
            @mark-paid="handleMarkPaid"
            @send-billing="handleSendBilling"
        />
    </AuthenticatedLayout>
</template>
