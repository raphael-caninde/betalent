<script setup>
import { computed, ref, watch } from 'vue';
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import { SearchIcon, CurrencyDollarIcon, ChevronDownIcon, ChevronRightIcon } from '@heroicons/vue/outline';
import Button from '@/Components/Button.vue';

const props = defineProps({
    payments: {
        type: Object,
        default: () => { }
    }
});

// Helper para transformar a chave "YYYY-MM" em "Mês Ano"
const formatMonthYearKey = (key) => {
    const [year, month] = key.split('-');
    const monthNames = [
        'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
        'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
};

const searchTerm = ref("");
const expandedYears = ref(new Set());

// Lógica para agrupar por ano e ordenar
const groupedByYear = computed(() => {
    if (!props.payments || Object.keys(props.payments).length === 0) {
        return {};
    }

    const yearGroups = {};

    Object.entries(props.payments).forEach(([key, monthData]) => {
        const [year, month] = key.split('-');

        if (!yearGroups[year]) {
            yearGroups[year] = [];
        }

        yearGroups[year].push({
            key,
            monthName: formatMonthYearKey(key).split(' ')[0], // Apenas o nome do mês
            monthData
        });
    });

    // Ordenar anos (mais próximo primeiro) e meses dentro de cada ano (mais próximo primeiro)
    const sortedYears = {};
    Object.keys(yearGroups)
        .sort((a, b) => a.localeCompare(b)) // Anos mais próximos primeiro para futuros
        .forEach(year => {
            sortedYears[year] = yearGroups[year].sort((a, b) => a.key.localeCompare(b.key)); // Meses mais próximos primeiro
        });

    return sortedYears;
});

// Lógica de filtro para a estrutura agrupada por ano
const filteredPayments = computed(() => {
    if (!searchTerm.value.trim()) {
        return groupedByYear.value;
    }

    const lowerCaseSearchTerm = searchTerm.value.toLowerCase();
    const filteredYears = {};

    Object.entries(groupedByYear.value).forEach(([year, months]) => {
        // Filtrar por ano
        if (year.toLowerCase().includes(lowerCaseSearchTerm)) {
            filteredYears[year] = months;
        } else {
            // Filtrar por mês dentro do ano
            const filteredMonths = months.filter(month =>
                month.monthName.toLowerCase().includes(lowerCaseSearchTerm)
            );
            if (filteredMonths.length > 0) {
                filteredYears[year] = filteredMonths;
            }
        }
    });

    return filteredYears;
});

// Função para formatar valor monetário
const formatCurrency = (value) => {
    const numberValue = Number(value) || 0;
    return new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    }).format(numberValue);
};

// Função para obter o total de um mês
const getTotalForMonth = (monthData) => {
    return monthData.total_amount || 0;
};

// Função para toggle do ano
const toggleYear = (year) => {
    if (expandedYears.value.has(year)) {
        expandedYears.value.delete(year);
    } else {
        expandedYears.value.add(year);
    }
};

// Função para verificar se o ano está expandido
const isYearExpanded = (year) => {
    return expandedYears.value.has(year);
};

// Inicializar todos os anos como expandidos
const initializeExpandedYears = () => {
    Object.keys(groupedByYear.value).forEach(year => {
        expandedYears.value.add(year);
    });
};

// Watch para inicializar anos expandidos quando os dados mudarem
watch(groupedByYear, () => {
    initializeExpandedYears();
}, { immediate: true });
</script>

<template>
    <div class="space-y-4">
        <InputIconWrapper>
            <template #icon>
                <SearchIcon aria-hidden="true" class="h-5 w-5 text-gray-400" />
            </template>
            <Input withIcon v-model="searchTerm" type="text" placeholder="Pesquise por mês ou ano"
                class="block w-full rounded-xl bg-transparent dark:bg-transparent" />
        </InputIconWrapper>

        <div v-show="searchTerm && Object.keys(filteredPayments).length > 0">
            <p class="text-sm text-gray-600 dark:text-gray-400">
                Resultados com <span class="font-semibold text-indigo-600">"{{ searchTerm }}"</span>
            </p>
        </div>

        <div v-if="Object.keys(filteredPayments).length > 0" class="space-y-6">
            <div v-for="(months, year) in filteredPayments" :key="year" class="space-y-3">
                <div class="w-full flex items-center justify-between gap-2">
                    <h2 class="text-xl text-gray-500 dark:text-gray-400">{{ year }}</h2>
                    <div class="ml-4 h-px flex-1 bg-gray-200 dark:bg-gray-700"></div>

                    <Button @click="toggleYear(year)" variant="secondary" class="shadow-none" iconOnly>
                        <ChevronDownIcon :class="{ '-rotate-90': !isYearExpanded(year), 'rotate-0': isYearExpanded(year) }" class="size-4 text-gray-400 transition duration-100" />
                    </Button>
                </div>

                <!-- Cards dos meses do ano (colapsáveis) -->
                <div v-show="isYearExpanded(year)" class="space-y-3">
                    <a v-for="month in months" :href="route('tool.finance.see-month', { year: year, month: month.monthData.month_number })" 
                    :key="month.key" class="group flex w-full items-center gap-4 rounded-2xl 
                    border border-gray-200 bg-white p-4 text-left shadow-sm transition-all duration-200 hover:shadow-none hover:bg-transparent dark:hover:bg-transparent
                    dark:border-gray-700 dark:bg-dark-eval-1">

                        <div class="flex size-11 flex-shrink-0 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-800/70">
                            <CurrencyDollarIcon class="size-6 text-indigo-600 dark:text-indigo-400" />
                        </div>

                        <div class="flex-1">
                            <h3 class="text-md font-medium text-slate-800 dark:text-slate-100">{{ month.monthName }}
                            </h3>
                            <div class="space-y-1">
                                <p class="text-sm text-indigo-600 dark:text-indigo-400">
                                    {{ month.monthData.payments_count }}
                                    pagamento{{ month.monthData.payments_count > 1 ? 's' : '' }}
                                    criado{{ month.monthData.payments_count > 1 ? 's' : '' }}
                                </p>
                            </div>
                        </div>

                        <div class="flex items-center gap-4">
                            <div class="text-right">
                                <p class="text-md text-slate-600 dark:text-slate-400">
                                    {{ formatCurrency(month.monthData.total_amount || 0) }}
                                </p>
                                <p class="text-xs text-slate-400">Previsto</p>
                            </div>
                        </div>
                    </a>
                </div>
            </div>
        </div>

        <div v-else class="text-center">
            <p class="text-sm text-gray-500 dark:text-gray-400">
                {{ searchTerm ? `Não consegui encontrar nada com "${searchTerm}"...` : 'Nenhum pagamento encontrado.' }}
            </p>
        </div>
    </div>
</template>