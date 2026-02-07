<script setup>
import { computed, ref } from 'vue';
import { useForm, usePage } from '@inertiajs/vue3';
import { update } from '@/Composables/inertiaCrud';
import AuthenticatedLayout from '@/Layouts/Authenticated.vue';
import Button from '@/Components/Button.vue';
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue';
import Input from '@/Components/FormComponentes/Input.vue';
import { EyeIcon, EyeOffIcon, SearchIcon } from "@heroicons/vue/outline";
import MonthPaymentsCard from './Components/MonthPaymentsCard.vue';

const page = usePage();
const pageProps = computed(() => page.props);
const user = pageProps.value.auth.user;

const props = defineProps({
    payment_history: {
        type: Object,
        default: {},
    },
});

const form = useForm({
    show_digits_values: user.show_digits_values
});

function hiddenFinancesValues() {
    user.show_digits_values = !user.show_digits_values;
    form.show_digits_values = user.show_digits_values;
    update(route('finances.changeVisibility'), form, 'Visibilidade');
}

const brlCurrencyFormat = (value) => {
    return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

// Estado da busca
const searchTerm = ref("");

// Computed para filtrar pagamentos pelo mês ou ano
const filteredPayments = computed(() => {
    if (!searchTerm.value) return props.payment_history;

    return props.payment_history.filter(payment => {
        const searchLower = searchTerm.value.toLowerCase();
        const monthLower = payment.month.toLowerCase();
        const yearString = String(payment.year);

        return monthLower.includes(searchLower) || yearString.includes(searchLower);
    });
});

const getPendingAmount = () => {
    let sum = 0;

    Object.values(props.payment_history).forEach(payment => {
        sum += payment.pending_amount
    })

    return sum;
}
</script>

<template>
<AuthenticatedLayout title="Dígitos">
    <template #header>
        <div class="max-w-2xl mx-auto space-y-4">
            <RedirectBackButton type="left" :outline="false" :route="route('finances.index')" />

            <div class="w-full gap-4 flex flex-row items-center justify-between">
                <h2 class="text-xl font-semibold leading-tight">
                    Histórico de pagamentos
                </h2>

                <div v-if="props.payment_history.length > 0" @click="hiddenFinancesValues()" class="flex items-center gap-3 cursor-pointer">
                    <Button variant="secondary" class="shadow-none">
                        <EyeIcon v-if="user.show_digits_values" class="size-6" />
                        <EyeOffIcon v-else class="size-6" />
                    </Button>
                </div>
            </div>
        </div>
    </template>

    <div class="max-w-2xl mx-auto space-y-4">
        <div v-if="getPendingAmount() > 0" class="w-full h-full p-4 bg-white dark:bg-dark-eval-1 rounded-xl border border-gray-200 dark:border-gray-800
        shadow-lg shadow-muted-400/10 dark:shadow-muted-800/10">
            <p class="w-full text-center text-gray-600 dark:text-gray-400">
                Você tem um total de
                    <span v-show="user.show_digits_values" class="font-semibold text-amber-500">{{ brlCurrencyFormat(getPendingAmount()) }}</span>
                    <span v-show="!user.show_digits_values" class="font-semibold text-amber-500">R$ ***,**</span>
                em pagamentos atrasados.
            </p>
        </div>
        <p v-else class="w-full font-semibold text-center text-emerald-500 dark:text-green-400 dark:font-normal">
            Todos os seus pagamentos estão em dia ;)
        </p>

        <div v-if="props.payment_history.length > 0" class="w-full space-y-4">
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
                />
            </div>
            <div v-else>
                <p class="text-gray-500 text-center">
                    Nenhum resultado encontrado.
                </p>
            </div>
        </div>
        <div v-else class="w-full">
            <div class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1">
                <p class="text-center text-gray-600 dark:text-gray-400">Você ainda não vinculou uma sessão com essa ferramenta</p>
            </div>
        </div>
    </div>
</AuthenticatedLayout>
</template>
