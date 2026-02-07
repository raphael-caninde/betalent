<script setup>
import { computed, ref } from 'vue';
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import { SearchIcon } from '@heroicons/vue/outline';
import AppointmentPaymentCard from './AppointmentPaymentCard.vue';
import PackagePaymentCard from './PackagePaymentCard.vue';

const props = defineProps({
    payments: {
        type: Array,
        default: [],
    }
});

// Função para formatar datas
const formatDate = (rawDate, withHours = false) => {
    const [date, hours] = rawDate.split(' ');
    const [year, month, day] = date.split('-');

    if (withHours) {
        return `${day}/${month}/${year} - ${hours.slice(0, 5)}`;
    }

    return `${day}/${month}/${year}`;
};

const searchTerm = ref("");

// Agrupar pagamentos por data
const groupedPayments = computed(() => {
    const grouped = {};

    props.payments.forEach(payment => {
        const date = formatDate(payment.date);

        if (!grouped[date]) {
            grouped[date] = [];
        }
        grouped[date].push(payment);
    });

    // Ordenar as datas
    return Object.entries(grouped)
        .sort(([dateA], [dateB]) => new Date(dateA.split('/').reverse().join('-')) - new Date(dateB.split('/').reverse().join('-')))
        .reduce((acc, [date, payments]) => {
            acc[date] = payments;
            return acc;
        }, {});
});

// Função de filtragem de pagamentos com base no termo de busca
const filteredPayments = computed(() => {
    if (!searchTerm.value) return groupedPayments.value;

    const lowerCaseSearchTerm = searchTerm.value.toLowerCase();

    const filtered = {};
    Object.entries(groupedPayments.value).forEach(([date, payments]) => {
        // Filtra por data
        if (date.toLowerCase().includes(lowerCaseSearchTerm)) {
            filtered[date] = payments;
        } else {
            // Filtra por nome do paciente
            const filteredPayments = payments.filter(payment =>
                payment.patient.name.toLowerCase().includes(lowerCaseSearchTerm)
            );
            if (filteredPayments.length) {
                filtered[date] = filteredPayments;
            }
        }
    });

    return filtered;
});
</script>

<template>
    <div class="space-y-5">
        <InputIconWrapper>
            <template #icon>
                <SearchIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
            </template>
            <Input withIcon v-model="searchTerm" type="text" placeholder="Pesquise alguma data ou paciente" class="rounded-xl block w-full bg-transparent dark:bg-transparent" />
        </InputIconWrapper>

        <div v-if="searchTerm">
            <p class="text-sm text-gray-600 dark:text-gray-400">
                Resultados com <span class="text-indigo-600 font-semibold">"{{ searchTerm }}"</span>
            </p>
        </div>

        <div v-if="Object.values(filteredPayments).length > 0" class="space-y-4">
            <!-- Itera sobre as datas -->
            <div v-for="(payments, date) in filteredPayments" :key="date" class="space-y-4">
                <!-- Exibe a data como título -->
                <h3 class="text-gray-700 dark:text-gray-400">{{ date }}</h3>

                <div v-for="payment in payments" :key="payment.id">
                    <AppointmentPaymentCard v-if="payment.value !== undefined" :payment="payment"/>
                    <PackagePaymentCard v-else :payment="payment"/>
                </div>
            </div>
        </div>

        <div v-else>
            <p class="w-full text-center text-gray-500">
                Não consegui encontrar algo com "{{ searchTerm }}"...
            </p>
        </div>
    </div>
</template>
