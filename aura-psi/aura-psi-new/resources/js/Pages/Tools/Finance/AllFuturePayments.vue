<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue'
import Button from '@/Components/Button.vue'
import { EyeIcon, EyeOffIcon, SearchIcon } from "@heroicons/vue/outline";
import { useForm, usePage } from '@inertiajs/vue3';
import { computed } from 'vue';
import { update } from '@/Composables/inertiaCrud';
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue';
import Input from '@/Components/FormComponentes/Input.vue';
import { ref } from 'vue';
import MonthPaymentsCard from './Components/MonthPaymentsCard.vue';

const page = usePage();
const pageProps = computed(() => page.props);
const user = pageProps.value.auth.user;

const props = defineProps({
    futurePayments: {
        type: Object,
        default: {},
    },
})

const form = useForm({
    show_digits_values: user.show_digits_values
});

function hiddenFinancesValues() {
    user.show_digits_values = !user.show_digits_values
    form.show_digits_values = user.show_digits_values
    update(route('finances.changeVisibility'), form, 'Visibilidade')
}

function brlCurrencyFormat(value){
    return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

const monthNameConvertedToMonthIndex = (monthName) => {
    // Converter o nome do mês para o índice correspondente
    const months = [
        "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ];

    // Encontrar o índice do mês ignorando o case
    const index = months.findIndex(month => month.toLowerCase() === monthName.toLowerCase());

    // Retornar o índice ou -1 caso o mês não seja válido
    return index !== -1 ? index + 1 : null;
}

// Estado da busca
const searchTerm = ref("");

// Computed para filtrar pagamentos pelo mês ou ano
const filteredPayments = computed(() => {
    if (!searchTerm.value) return props.futurePayments;

    return props.futurePayments.filter(payment => {
        const searchLower = searchTerm.value.toLowerCase();
        const monthLower = payment.month.toLowerCase();
        const yearString = String(payment.year);

        return monthLower.includes(searchLower) || yearString.includes(searchLower);
    });
});
</script>

<template>
<AuthenticatedLayout title="Dígitos">
    <template #header>
        <div class="max-w-2xl mx-auto space-y-4">
            <RedirectBackButton type="left" :outline="false" :route="route('finances.index')" />

            <div class="w-full gap-4 flex flex-row items-center justify-between">
                <h2 class="text-xl font-semibold leading-tight">
                    Pagamentos do futuro
                </h2>

                <div v-if="props.futurePayments.length > 0" @click="hiddenFinancesValues()" class="flex items-center gap-3 cursor-pointer">
                    <Button variant="secondary" class="shadow-none">
                        <EyeIcon v-if="user.show_digits_values" class="size-6" />
                        <EyeOffIcon v-else class="size-6" />
                    </Button>
                </div>
            </div>
        </div>
    </template>

    <div class="max-w-2xl mx-auto space-y-5">
        <InputIconWrapper>
            <template #icon>
                <SearchIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
            </template>
            <Input withIcon v-model="searchTerm" type="text" placeholder="Pesquise por mês ou ano" class="rounded-xl block w-full bg-transparent dark:bg-transparent" />
        </InputIconWrapper>

        <div v-if="searchTerm">
            <p class="text-sm text-gray-600 dark:text-gray-400">
                Resultados para <span class="text-indigo-600 font-semibold">"{{ searchTerm }}"</span>
            </p>
        </div>

        <div v-if="filteredPayments.length > 0" class="space-y-4">
            <MonthPaymentsCard
                v-for="payment in filteredPayments" :key="payment.id"
                :payment="payment"
                :user="user"
                :show-pending-amount="false"
                :is-future-payment="true"
            />
        </div>
        <div v-else>
            <p class="text-gray-500 text-center">
                Nenhum resultado encontrado.
            </p>
        </div>

        <!-- <div class="w-full space-y-3">
            <div class="w-full flex items-center justify-start">
                <p class="text-gray-600 dark:text-gray-400">Todos os pagamentos</p>
            </div>

            <div v-if="props.futurePayments.length > 0" class="w-full space-y-5">
                <div v-for="payment in props.futurePayments" :key="payment.month" class="w-full bg-white dark:bg-gray-700 p-3 rounded-2xl shadow-md space-y-2">
                    <div class="w-full flex items-center justify-between">
                        <p class="font-medium dark:text-white capitalize font-semibold">{{ payment.month }} - {{ payment.year }}</p>
                        <span title="Paciente ainda não pagou"
                        class="p-1 px-2 bg-yellow-200 text-yellow-600 text-sm font-medium rounded-lg border border-yellow-300">
                            Pendente
                        </span>
                    </div>
                    <div class="w-full flex items-center justify-end">
                        <p v-if="user.show_digits_values" class="text-gray-600 dark:text-white font-medium">{{ brlCurrencyFormat(payment.value) }}</p>
                        <p v-else class="text-gray-600 dark:text-white font-medium">R$ ****.**</p>
                    </div>

                    <Button :href="route('finances.seeMonthPayments', {month: monthNameConvertedToMonthIndex(payment.month), year: payment.year})"
                    variant="secondary"
                    class="w-full flex items-center justify-center space-x-2 shadow-none" size="sm" v-slot="{ iconSizeClasses }">
                        <EyeIcon aria-hidden="true" :class="iconSizeClasses" />
                        <p>Ver detalhes</p>
                    </Button>
                </div>
            </div>
            <div v-else class="w-full">
                <div class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1">
                    <p class="text-center text-gray-600 dark:text-gray-400">Você ainda não vinculou uma sessão com essa ferramenta</p>
                </div>
            </div>
        </div> -->
    </div>
</AuthenticatedLayout>
</template>
