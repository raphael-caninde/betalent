<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue'
import Button from '@/Components/Button.vue'
import { EyeIcon, EyeOffIcon } from "@heroicons/vue/outline";
import { useForm, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import { update } from '@/Composables/inertiaCrud';
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import PaymentsList from './Components/PaymentsList.vue';

const page = usePage();
const pageProps = computed(() => page.props);
const user = pageProps.value.auth.user
const props = defineProps({
    month: {
        type: Number,
    },
    year: {
        type: Number,
    },
    payments: {
        type: Object,
        default: {},
    },
    paidAmount: {
        type: Number,
        default: 0.00
    },
    pendingAmount: {
        type: Number,
        default: 0.00
    }
})

const form = useForm({
    show_digits_values: user.show_digits_values
});

function hiddenFinancesValues() {
    user.show_digits_values = !user.show_digits_values
    form.show_digits_values = user.show_digits_values
    update(route('finances.changeVisibility'), form, 'Visibilidade')
}

const getMonthName = (month) => {
    // Array de nomes dos meses
    const months = [
        "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ];

    // Ajusta o índice do mês (de 1-12 para 0-11)
    const index = month - 1;

    // Retorna o nome do mês ou null se o número for inválido
    return months[index] || null;
};

function brlCurrencyFormat(value, coinName = true){
    if(coinName){
        return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    }

    return Number(value).toFixed(2)
}
</script>

<template>
<AuthenticatedLayout title="Dígitos">
    <template #header>
        <div class="max-w-2xl mx-auto space-y-4">

            <div class="w-full gap-4 flex flex-row items-center justify-between">
                <RedirectBackButton type="left" :outline="false" :route="route('finances.index')" />

                <div v-if="props.payments.length > 0" @click="hiddenFinancesValues()" class="flex items-center gap-3 cursor-pointer">
                    <Button variant="secondary" class="shadow-none">
                        <EyeIcon v-if="user.show_digits_values" class="size-6" />
                        <EyeOffIcon v-else class="size-6" />
                    </Button>
                </div>
            </div>
        </div>
    </template>

    <div class="max-w-2xl mx-auto space-y-5">
        <div class="w-full flex items-center justify-center">
            <p class="text-xl text-gray-600 dark:text-white font-semibold">Pagamentos de {{ getMonthName(props.month) }} - {{ props.year }}</p>
        </div>

        <div class="w-full space-y-2">
            <div class="h-full py-4 px-4 bg-white dark:bg-dark-eval-1 rounded-xl border border-gray-200
            dark:border-gray-800 shadow-lg shadow-muted-400/10 dark:shadow-muted-800/10">
                <div class="h-full flex flex-col justify-between gap-3">
                    <h4 class="font-heading text-sm text-gray-700 dark:text-gray-400">
                        Total
                    </h4>

                    <div class="w-full">
                        <p v-if="user.show_digits_values" class="w-full text-center font-sans font-medium text-2xl text-gray-800
                        dark:text-white before:content-['R$'] before:text-md">
                            {{ ' ' + brlCurrencyFormat(paidAmount + pendingAmount, false) }}
                        </p>

                        <p v-else class="w-full text-center font-sans font-medium text-2xl text-gray-800
                        dark:text-white before:content-['R$'] before:text-md">
                            ***.**
                        </p>
                    </div>
                </div>
            </div>

            <div class="w-full grid grid-cols-2 gap-3">
                <div class="h-full py-4 px-4 bg-white dark:bg-dark-eval-1 rounded-xl border border-gray-200
                dark:border-gray-800 shadow-lg shadow-muted-400/10 dark:shadow-muted-800/10">
                    <div class="h-full flex flex-col justify-between gap-3">
                        <h4 class="font-heading text-sm text-gray-700 dark:text-gray-400">
                            Recebido
                        </h4>

                        <div>
                            <p v-if="user.show_digits_values" class="w-full text-center font-sans font-medium text-2xl text-green-500
                            dark:text-green-400 before:content-['R$'] before:text-md">
                                {{ ' ' + brlCurrencyFormat(props.paidAmount, false) }}
                            </p>

                            <p v-else class="w-full text-center font-sans font-medium text-2xl text-gray-800
                            dark:text-gray-400 before:content-['R$'] before:text-md">
                                ***.**
                            </p>
                        </div>
                    </div>
                </div>

                <div class="h-full py-4 px-4 bg-white dark:bg-dark-eval-1 rounded-xl border border-gray-200
                dark:border-gray-800 shadow-lg shadow-muted-400/10 dark:shadow-muted-800/10">
                <div class="h-full flex flex-col justify-between gap-3">
                        <h4 class="font-heading text-sm text-gray-700 dark:text-gray-400">
                            Em haver
                        </h4>

                        <div>
                            <p v-if="user.show_digits_values" class="w-full text-center font-sans font-medium text-2xl text-amber-500
                            dark:text-amber-400 before:content-['R$'] before:text-md">
                                {{ ' ' + brlCurrencyFormat(props.pendingAmount, false) }}
                            </p>

                            <p v-else class="w-full text-center font-sans font-medium text-2xl text-gray-800
                            dark:text-gray-400 before:content-['R$'] before:text-md">
                                ***.**
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Listagem de pagamentos -->
        <div class="w-full space-y-3">
            <div v-if="props.payments.length > 0" class="w-full space-y-3">
                <PaymentsList :payments="props.payments" />
            </div>
            <div v-else class="w-full">
                <div class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1">
                    <p class="text-center text-gray-600 dark:text-gray-400">Nenhum registro encontrado para esse mês</p>
                </div>
            </div>
        </div>
    </div>
</AuthenticatedLayout>
</template>
