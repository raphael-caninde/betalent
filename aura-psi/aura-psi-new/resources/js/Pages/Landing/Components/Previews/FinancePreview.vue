<script setup>
import { ArrowRightIcon, EyeIcon } from '@heroicons/vue/outline';
import { Link } from '@inertiajs/vue3';
import { ref } from 'vue';

const paymentsByMonth = ref([
    {
        month: 'Fevereiro',
        year: 2025,
        value: 3129.84
    },
    
]);
const thisMonthPaidPayments = ref(3267.75);
const thisMonthPendingPayments = ref(1200.00);
const showAppointmentsWithoutPaymentsModal = ref(false);

const brlCurrencyFormat = (value, showCurrency = true) => {
    return showCurrency ? 'R$ ' + value.toFixed(2).replace('.', ',') : value.toFixed(2).replace('.', ',');
};
</script>

<template>
    <div class="h-full p-4 bg-gray-100 dark:bg-dark-eval-0 space-y-4 border border-gray-200 dark:border-gray-700 rounded-b-2xl">
        <!-- THIS MONTH PAYMENTS -->
        <div class="w-full space-y-5">
            <div class="
                h-full
                py-12
                px-10
                bg-white
                dark:bg-dark-eval-1
                rounded-xl
                border border-gray-200
                dark:border-gray-800
                shadow-lg shadow-muted-400/10
                dark:shadow-muted-800/10
            ">
                <div class="h-full flex flex-col justify-between gap-7">
                    <h4 class="font-heading font-semibold text-sm uppercase text-muted-400">
                        Esse mês
                    </h4>

                    <div>
                        <span class="
                            font-sans font-medium
                            text-4xl text-muted-800
                            dark:text-white
                            before:content-['R$'] before:text-xl
                            ">
                            {{ ' ' + brlCurrencyFormat(thisMonthPaidPayments, false) }}
                        </span>
                    </div>
                    <span v-if="thisMonthPendingPayments > 0"
                    class="text-amber-500 font-semibold dark:text-yellow-500 dark:font-normal text-sm">
                        {{ brlCurrencyFormat(thisMonthPendingPayments) }} ainda estão pendentes.
                    </span>
                    <span v-else class="text-green-500 font-semibold dark:font-normal text-sm">
                        Seus pagamentos estão em dia!
                    </span>
                    <div class="mt-2 text-right">
                        <button class="
                            group
                            inline-flex
                            items-center
                            gap-3
                            font-semibold
                            text-indigo-600
                            hover:text-indigo-400
                            dark:text-indigo-500
                            dark:hover:text-indigo-400
                            transition-colors
                            duration-300
                        ">
                            <span class="font-sans font-medium text-base">Ver tudo</span>
                            <ArrowRightIcon class="w-4 h-4" />
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- PAYMENTS HISTORY -->
        <div class="col-span-12 md:col-span-12 space-y-2">
            <div class="w-full flex items-center justify-start">
                <p class="text-gray-600 dark:text-gray-400">Meses anteriores</p>
            </div>

            <div v-if="paymentsByMonth.length > 0" class="py-4 px-4 sm:py-6 md:px-8 xl:px-10 bg-white dark:bg-dark-eval-1
            border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg shadow-muted-400/10 dark:shadow-muted-800/10">
                <div class="overflow-x-auto">
                    <table class="w-full whitespace-nowrap">
                        <thead>
                            <tr>
                                <th class="w-full"></th>
                                <th class="w-full"></th>
                            </tr>
                        </thead>
                        <tbody>
                            <!--Row-->
                            <tr v-for="payment in paymentsByMonth" :key="payment.month" tabindex="0">
                                <td class="py-2">
                                    <span class=" font-sans text-base font-medium leading-none text-muted-500 dark:text-muted-300 capitalize">
                                        {{ payment.month }}, {{ payment.year }}
                                    </span>
                                </td>

                                <td class="py-2 px-2">
                                    <span class=" font-sans text-base font-medium leading-none text-end">
                                        <p class="text-gray-600 dark:text-white font-medium">{{ brlCurrencyFormat(payment.value) }}</p>
                                    </span>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="w-full flex items-center justify-center mt-7">
                    <button class=" group inline-flex items-center gap-3 font-semibold text-indigo-600 hover:text-indigo-400 dark:text-indigo-500
                    dark:hover:text-indigo-400 transition-colors duration-300">
                        <EyeIcon class="w-4 h-4" />
                        <span class="font-sans font-medium text-base">Ver tudo</span>
                    </button>
                </div>
            </div>

            <div v-else>
                <div class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1">
                    <p class="text-center text-gray-600 dark:text-gray-400">Não há registros...</p>
                </div>
            </div>
        </div>
    </div>
</template> 