<script setup>
import { computed, ref } from 'vue'
import { UserIcon } from '@heroicons/vue/outline'
import { formatDate } from '@/Composables/AuraUtils'
import PaymentDetailsModal from '../Modal/PaymentDetailsModal.vue'

const props = defineProps({
    items: {
        type: Object,
        default: () => {},
    },
    paid_amount: {
        type: Number,
        default: 0,
    },
    processingPayments: {
        type: Set,
        default: () => new Set(),
    }
})

const emit = defineEmits(['open', 'remind', 'mark-paid'])

const currency = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const totalReceived = ref(props.paid_amount)

// Modal state
const showModal = ref(false)
const selectedPayment = ref(null)

const seePaymentDetails = (payment) => {
    selectedPayment.value = payment
    showModal.value = true
}

const handleMarkPaid = () => {
    emit('mark-paid', selectedPayment.value)
}

const handleRemind = () => {
    emit('remind', selectedPayment.value)
}
</script>

<template>
    <div class="w-full space-y-6">
        <!-- Header -->
        <div class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-gray-800 dark:text-gray-100">Já pagaram</h3>
            <div class="text-sm text-gray-600 dark:text-gray-300">
                Total: <span class="font-semibold">{{ currency(totalReceived) }}</span>
            </div>
        </div>

        <!-- Empty state -->
        <div v-if="items.length === 0" class="text-sm text-gray-500 dark:text-gray-400 py-8 text-center">
            Ainda não há pagamentos neste período.
        </div>

        <!-- List -->
        <div v-else class="w-full space-y-2">
            <div v-for="item in items" :key="item.id" @click="seePaymentDetails(item)"
            class="bg-white dark:bg-dark-eval-1 p-4 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 cursor-pointer hover:bg-gray-50 dark:hover:bg-dark-eval-2 transition-colors">
                <div class="flex items-center justify-between gap-3">
                    <!-- Esquerda: avatar + nome + infos -->
                    <div class="min-w-0">
                        <div class="flex items-center gap-3">
                            <div class="flex items-center justify-center size-10 rounded-lg bg-gray-100 dark:bg-dark-eval-2 border border-gray-200 dark:border-gray-700">
                                <UserIcon class="size-5" />
                            </div>
                            <div class="flex flex-col gap-0 min-w-0">
                                <div class="text-left font-medium text-gray-900 dark:text-white">
                                    {{ item.patient.name }}
                                </div>
                                <div class="text-xs text-gray-600 dark:text-gray-300 flex flex-wrap items-center gap-2">
                                    <span v-if="item.paid_at"
                                        class="inline-flex items-center gap-1 rounded-lg text-emerald-600 dark:text-emerald-300"
                                    >
                                        Pagou no dia {{ formatDate(item.paid_at) }}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Direita: valor -->
                    <div class="flex items-center gap-2 shrink-0">
                        <span class="text-sm font-regular text-gray-900 dark:text-white">
                            {{ currency(Number(item.patient.payment_setting.final_price) || 0) }}
                        </span>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <PaymentDetailsModal 
        :show="showModal" 
        :payment="selectedPayment" 
        :processing="selectedPayment && processingPayments.has(selectedPayment.id)"
        @close="showModal = false" @remind="handleRemind"
        @mark-paid="handleMarkPaid" />
</template>
