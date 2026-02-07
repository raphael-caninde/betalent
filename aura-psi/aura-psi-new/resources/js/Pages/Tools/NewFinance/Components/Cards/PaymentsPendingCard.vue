<script setup>
import { ref } from "vue";
import { UserIcon } from "@heroicons/vue/outline";
import PaymentDetailsModal from "../Modal/PaymentDetailsModal.vue";

const props = defineProps({
    items: {
        type: Object,
        default: () => {},
    },
    pending_amount: {
        type: Number,
        default: 0,
    },
    processingPayments: {
        type: Set,
        default: () => new Set(),
    },
});

const emit = defineEmits(["remind", "mark-paid", "open"]);
const currency = (v) =>
    v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const totalPending = ref(props.pending_amount);

// Modal state
const showModal = ref(false);
const selectedPayment = ref(null);

const seePaymentDetails = (payment) => {
    selectedPayment.value = payment;
    showModal.value = true;
};

const handleRemind = (payment) => {
    emit("remind", payment);
};

const handleMarkPaid = (payment) => {
    emit("mark-paid", payment);
};

const handleSendBilling = (payment) => {
    emit("send-billing", payment);
};

const closeModal = () => {
    showModal.value = false;
    selectedPayment.value = null;
};
</script>

<template>
    <div class="w-full space-y-6">
        <div class="flex items-center justify-between">
            <h3
                class="text-base font-semibold text-gray-800 dark:text-gray-100"
            >
                Ainda não pagaram
            </h3>
            <div class="text-sm text-gray-600 dark:text-gray-300">
                Total:
                <span class="font-semibold">{{ currency(totalPending) }}</span>
            </div>
        </div>

        <div
            v-if="items.length === 0"
            class="text-sm text-gray-500 dark:text-gray-400 py-8 text-center"
        >
            Tudo certo por aqui! Nenhuma pendência no momento. ✨
        </div>

        <div v-else>
            <div class="w-full space-y-2">
                <div
                    v-for="item in items"
                    :key="item.id"
                    @click="seePaymentDetails(item)"
                    class="bg-white dark:bg-dark-eval-1 p-4 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-eval-2 transition-colors"
                >
                    <div class="flex items-center justify-between gap-3">
                        <div class="min-w-0">
                            <div class="flex items-center gap-3">
                                <div
                                    class="flex items-center justify-center size-10 rounded-lg bg-gray-100 dark:bg-dark-eval-3 border border-gray-200 dark:border-gray-700"
                                >
                                    <UserIcon class="size-5" />
                                </div>
                                <div class="flex flex-col gap-0">
                                    <div
                                        class="text-left font-medium text-gray-900 dark:text-white"
                                    >
                                        {{ item.patient.name }}
                                    </div>

                                    <span
                                        v-if="item.count_days_late > 0"
                                        class="text-xs text-red-500 dark:text-red-400"
                                    >
                                        {{ item.count_days_late }}
                                        {{
                                            item.count_days_late > 1
                                                ? "dias de atraso"
                                                : "dia de atraso"
                                        }}
                                    </span>

                                    <span
                                        v-else-if="item.billing_date_is_today"
                                        class="text-xs text-indigo-500 dark:text-indigo-400"
                                    >
                                        Vence hoje
                                    </span>

                                    <span
                                        v-else
                                        class="text-xs text-yellow-500 dark:text-yellow-400"
                                    >
                                        Aguardando vencimento...
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div class="flex items-center gap-2 shrink-0">
                            <span
                                class="text-sm font-regular text-gray-900 dark:text-white"
                            >
                                {{
                                    item.patient.payment_setting.recurrence ===
                                    "monthly_fee"
                                        ? currency(
                                              Number(
                                                  item.patient.payment_setting
                                                      .final_price
                                              ) || 0
                                          )
                                        : currency(Number(item.value))
                                }}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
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
</template>
