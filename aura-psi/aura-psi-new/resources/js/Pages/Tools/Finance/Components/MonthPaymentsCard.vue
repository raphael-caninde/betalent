<script setup>
import Button from '@/Components/Button.vue';
import { EyeIcon } from '@heroicons/vue/outline';

const props = defineProps({
    user: {
        type: Object,
        default: {}
    },
    payment: {
        type: Object,
        default: {}
    },
    showPendingAmount: {
        type: Boolean,
        default: true,
    },
    isFuturePayment: {
        type: Boolean,
        default: false,
    },
    // appointmentCount: {
    //     type: Number,
    //     default: 0
    // }
})

const brlCurrencyFormat = (value) => {
    return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

const monthNameConvertedToMonthIndex = (monthName) => {
    const months = [
        "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ];
    const index = months.findIndex(month => month.toLowerCase() === monthName.toLowerCase());
    return index !== -1 ? index + 1 : null;
};
</script>

<template>
    <div class="w-full bg-white dark:bg-dark-eval-1 p-4 rounded-2xl shadow-md space-y-4">
        <div class="w-full flex items-center justify-between">
            <p class="font-semibold dark:text-white">{{ payment.month.toUpperCase() }} - {{ payment.year }}</p>
            <div v-if="props.isFuturePayment">
                <span
                class="p-1 px-2 bg-indigo-100 text-indigo-600 text-sm font-medium rounded-lg border border-indigo-400
                dark:bg-indigo-400 dark:text-indigo-800 dark:border-indigo-800">
                    Futuro
                </span>
            </div>
            <div v-else>
                <span v-if="payment.pending_count > 0" title="Mês está pendente... alguns pacientes ainda te devem."
                class="p-1 px-2 bg-amber-200 text-yellow-600 text-sm font-medium rounded-lg border border-amber-300
                dark:bg-amber-400 dark:text-yellow-800 dark:border-yellow-800">
                    Pendente
                </span>
                <span v-else title="Todos os seus pagamentos estão em dia ;)"
                class="p-1 px-2 bg-green-200 text-green-600 text-sm font-medium rounded-lg border border-green-300
                dark:bg-green-400 dark:text-green-800 dark:border-green-600">
                    Em dia
                </span>
            </div>
        </div>
        <div class="w-full flex items-center" :class="{'justify-between': props.showPendingAmount, 'justify-end': !props.showPendingAmount}">
            <div v-if="props.showPendingAmount">
                <p v-if="payment.pending_count > 1" class="text-sm text-gray-600 dark:text-gray-400">
                    Há {{ payment.pending_count }} pagamentos pendentes.
                </p>
                <p v-else-if="payment.pending_count > 0" class="text-sm text-gray-600 dark:text-gray-400">
                    Há {{ payment.pending_count }} pagamento pendente.
                </p>
                <p v-else class="text-sm text-gray-600">
                    Todos os pagamentos em dia!
                </p>
            </div>
            <div>
                <p v-if="user.show_digits_values" class="text-gray-600 dark:text-white font-medium">{{ brlCurrencyFormat(payment.value) }}</p>
                <p v-else class="text-gray-600 dark:text-white font-medium">R$ ****.**</p>
            </div>
        </div>

        <Button :href="route('finances.seeMonthPayments', {month: monthNameConvertedToMonthIndex(payment.month), year: payment.year})" variant="secondary"
        class="w-full shadow-none flex items-center justify-center space-x-2" size="sm">
            <EyeIcon aria-hidden="true" class="size-4"/>
            <p>Ver detalhes</p>
        </Button>
    </div>
</template>
