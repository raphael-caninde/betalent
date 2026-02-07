<script setup>
import Button from '@/Components/Button.vue';
import FilterButtons from '@/Components/FilterButtons.vue';
import Input from '@/Components/FormComponentes/Input.vue';
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue';
import AuthenticatedLayout from '@/Layouts/Authenticated.vue';
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import { CurrencyDollarIcon, ExclamationIcon, EyeIcon, EyeOffIcon, FilterIcon, SearchIcon, ViewListIcon, XIcon } from '@heroicons/vue/outline';
import { ChevronDownIcon, ChevronRightIcon } from '@heroicons/vue/solid';
import { computed, ref, onMounted } from 'vue';
import { formatDate } from '@/Composables/AuraUtils';
import AppointmentPaymentCard from './Components/AppointmentPaymentCard.vue';
import PackagePaymentCard from './Components/PackagePaymentCard.vue';

const props = defineProps({
    finances: {
        type: Object,
        required: true
    },
    patient: {
        type: Object,
        required: true
    }
});

// Controla quais meses estão expandidos (true) ou colapsados (false)
// Inicialmente está vazio, será populado após a montagem do componente
const expandedMonths = ref({});

// Função para alternar o estado de expansão de um mês
const toggleMonth = (year, month, event) => {
    // Impede a propagação do evento para evitar múltiplos cliques
    if (event) {
        event.stopPropagation();
    }
    
    const key = `${year}-${month}`;
    expandedMonths.value[key] = !expandedMonths.value[key];
};

// Verifica se um mês está expandido
const isMonthExpanded = (year, month) => {
    const key = `${year}-${month}`;
    return expandedMonths.value[key];
};

// Inicializa todos os meses como expandidos após a montagem do componente
onMounted(() => {
    // Espera os dados estarem disponíveis
    setTimeout(() => {
        sortedGroupedFinances.value.forEach(yearGroup => {
            yearGroup.months.forEach(monthGroup => {
                const key = `${yearGroup.year}-${monthGroup.month}`;
                expandedMonths.value[key] = true; // Inicializa como expandido
            });
        });
    }, 0);
});

const monthsMap = {
    'janeiro': 1,
    'fevereiro': 2,
    'março': 3,
    'marco': 3,
    'abril': 4,
    'maio': 5,
    'junho': 6,
    'julho': 7,
    'agosto': 8,
    'setembro': 9,
    'outubro': 10,
    'novembro': 11,
    'dezembro': 12,
};

function parseMonthYear(input) {
    const sanitized = input.replace(/[,]/g, ' ');
    const parts = sanitized.toLowerCase().split(/\s+/).filter(Boolean);

    let foundMonth = null;
    let foundYear = null;

    parts.forEach(part => {
        if (monthsMap[part]) {
            foundMonth = monthsMap[part];
        } else if (/^\d{2,4}$/.test(part)) {
            if (part.length === 2) {
                foundYear = parseInt('20' + part, 10);
            } else {
                foundYear = parseInt(part, 10);
            }
        }
    });

    if (foundMonth && foundYear) {
        return { month: foundMonth, year: foundYear };
    }
    return null;
}

const searchQuery = ref('');
const showFilter = ref(false);
const selectedFilter = ref('all');

const filterOptions = [
    { label: 'Todos', value: 'all', icon: ViewListIcon },
    { label: 'Pendentes', value: 'pending', icon: ExclamationIcon },
    { label: 'Realizados', value: 'paid', icon: CurrencyDollarIcon },
];

// Agrupa os registros financeiros por ano e mês
const groupedFinances = computed(() => {
    // Primeiro filtra por status se necessário
    const filteredByStatus = props.finances.filter(finance => 
        selectedFilter.value === 'all' || finance.status === selectedFilter.value
    );
    
    // Agrupa por ano e mês
    const grouped = {};
    
    filteredByStatus.forEach(finance => {
        // A forma correta de garantir que a data seja interpretada na data local,
        // sem problemas de fuso horário
        const dateParts = finance.date.split('-');
        const year = parseInt(dateParts[0]);
        const month = parseInt(dateParts[1]);
        
        if (!grouped[year]) {
            grouped[year] = {};
        }
        
        if (!grouped[year][month]) {
            grouped[year][month] = [];
        }
        
        grouped[year][month].push(finance);
    });
    
    return grouped;
});

// console.log(groupedFinances.value);

// Organiza os anos e meses em ordem decrescente
const sortedGroupedFinances = computed(() => {
    const result = [];
    
    // Converte o objeto agrupado em uma estrutura ordenada
    const years = Object.keys(groupedFinances.value).sort((a, b) => b - a);
    
    years.forEach(year => {
        const months = Object.keys(groupedFinances.value[year]).sort((a, b) => b - a);
        const monthsData = months.map(month => {
            return {
                month,
                name: new Date(year, month - 1, 1).toLocaleString('pt-BR', { month: 'long' }),
                finances: groupedFinances.value[year][month]
            };
        });
        
        result.push({
            year,
            months: monthsData
        });
    });
    
    return result;
});

// Filtra os dados de acordo com a busca
const filteredFinances = computed(() => {
    if (!searchQuery.value) {
        return sortedGroupedFinances.value;
    }
    
    const lowerSearch = searchQuery.value.toLowerCase().trim();
    const parsed = parseMonthYear(lowerSearch);
    
    if (parsed) {
        // Busca específica por mês e ano
        return sortedGroupedFinances.value
            .filter(yearGroup => parseInt(yearGroup.year) === parsed.year)
            .map(yearGroup => {
                const filteredMonths = yearGroup.months.filter(
                    monthGroup => parseInt(monthGroup.month) === parsed.month
                );
                return filteredMonths.length ? { ...yearGroup, months: filteredMonths } : null;
            })
            .filter(Boolean);
    }
    
    // Busca por mês ou ano individualmente
    return sortedGroupedFinances.value
        .map(yearGroup => {
            if (yearGroup.year.toString().includes(lowerSearch)) {
                return yearGroup;
            }
            
            const filteredMonths = yearGroup.months.filter(monthGroup => 
                monthGroup.name.toLowerCase().includes(lowerSearch)
            );
            
            return filteredMonths.length ? { ...yearGroup, months: filteredMonths } : null;
        })
        .filter(Boolean);
});

const pendingAmount = ref(0);

const handleChangeOnIndividualPaymentStatus = (payment) => {
    if (payment.status == 'paid') {
        pendingAmount.value -= Number(payment.value);
    } else {
        pendingAmount.value += Number(payment.value);
    }
}

const handleChangeOnPackagePaymentStatus = (payment) => {
    if(payment.status == 'pending'){
        pendingAmount.value -= Number(payment.total_price);
    } else {
        pendingAmount.value += Number(payment.total_price);
    }
}

function setInitialFilterTo(value){
    return selectedFilter.value = value;
}

onMounted(() => {
    pendingAmount.value = props.finances.filter(payment => {
        if(payment.status !== undefined){
            return payment.status == 'pending';
        }

        return payment.paid == false;
    }).reduce((acc, payment) => {
        if(payment.type == 'package'){
            acc += Number(payment.total_price);
        } else {
            acc += Number(payment.value);
        }

        return acc;
    }, 0);

    console.log(pendingAmount.value);

    // Se tiver algum parametro 'filter' na url, seta o filtro inicial
    if(window.location.search.includes('filter=')) {
        showFilter.value = true;
        setInitialFilterTo(window.location.search.split('filter=')[1]);
    }
})
</script>

<template>
    <AuthenticatedLayout :title="`Pagamentos de ${patient.name}`">
        <template #header>
            <div class="max-w-2xl mx-auto space-y-4">
                <RedirectBackButton type="left" :outline="false" :route="route('patients.show', props.patient.id)" />

                <div class="w-full gap-4 flex flex-row items-center justify-between">
                    <h2 class="w-full text-xl text-center dark:text-gray-200 font-semibold leading-tight">
                        Todos os pagamentos de {{ patient.name }}
                    </h2>
                </div>

                <div v-if="pendingAmount > 0">
                    <p class="w-full text-center text-sm text-gray-600 dark:text-gray-400">
                        {{ patient.name }} tem um total de 
                        <span class="text-indigo-600 font-semibold dark:text-indigo-400">{{ pendingAmount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) }}</span> 
                        em pagamentos pendentes.
                    </p>
                </div>

                <div v-else>
                    <p class="w-full text-center text-sm text-gray-600 dark:text-gray-400">
                        {{ patient.name }} está com todos os pagamentos em dia!
                    </p>
                </div>
            </div>
        </template>

        <div class="max-w-2xl mx-auto space-y-4">
            <div v-if="Object.keys(props.finances).length > 0" class="space-y-4">
                <div class="w-full flex items-center justify-between gap-2">
                    <div class="w-full">
                        <InputIconWrapper>
                            <template #icon>
                                <SearchIcon aria-hidden="true" class="w-5 h-5 dark:text-gray-400" />
                            </template>
                            <Input
                                withIcon
                                id="patient_search"
                                v-model="searchQuery"
                                type="text"
                                shadow="none"
                                class="rounded-xl w-full bg-transparent dark:bg-transparent"
                                placeholder="Procure por mês ou ano (ex: janeiro 2024)"
                                required
                            />
                        </InputIconWrapper>
                    </div>

                    <button @click="showFilter = !showFilter" class="bg-transparent p-3 px-4 rounded-xl border border-gray-300 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-dark-eval-1 transition duration-300">
                        <FilterIcon v-if="!showFilter" aria-hidden="true" class="w-5 h-5 text-gray-600 dark:text-gray-400" />
                        <XIcon v-else aria-hidden="true" class="w-5 h-5 text-gray-600 dark:text-gray-400" />
                    </button>
                </div>

                <FilterButtons v-show="showFilter" :options="filterOptions" v-model="selectedFilter"/>

                <div v-if="searchQuery">
                    <p class="text-sm text-gray-600 dark:text-gray-400">
                        Pagamentos 
                        <span v-if="selectedFilter !== 'all'">
                            <span class="text-indigo-600 font-semibold dark:text-indigo-400">
                                {{ filterOptions.find(option => option.value === selectedFilter)?.label }}
                            </span>
                        </span>
                        em <span class="text-indigo-600 font-semibold dark:text-indigo-400">"{{ searchQuery }}"</span>
                    </p>
                </div>

                <p v-if="selectedFilter !== 'all' && !searchQuery" class="text-sm text-gray-600 dark:text-gray-400">
                    Mostrando pagamentos
                    <span class="text-indigo-600 font-semibold dark:text-indigo-400">
                        {{ filterOptions.find(option => option.value === selectedFilter)?.label }}
                    </span>
                </p>

                <div v-if="filteredFinances.length > 0" class="space-y-6">
                    <div v-for="yearGroup in filteredFinances" :key="yearGroup.year">
                        <h3 class="text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">{{ yearGroup.year }}</h3>
                        
                        <div v-for="monthGroup in yearGroup.months" :key="`${yearGroup.year}-${monthGroup.month}`" class="mb-4">
                            <div class="flex items-center justify-between cursor-pointer mb-3
                            hover:bg-gray-100 dark:hover:bg-dark-eval-1 rounded transition-colors" 
                            @click="toggleMonth(yearGroup.year, monthGroup.month, $event)">
                                <h4 class="flex items-center gap-2 text-md font-medium text-gray-700 dark:text-gray-300 capitalize">
                                    {{ monthGroup.name }}
                                    <span class="text-xs bg-gray-300 font-semibold dark:bg-dark-eval-1 size-5 flex items-center justify-center rounded-full text-gray-700 dark:text-gray-500">
                                        {{ monthGroup.finances.length }}
                                    </span>
                                </h4>
                                <div @click="toggleMonth(yearGroup.year, monthGroup.month, $event)" class="p-1">
                                    <ChevronDownIcon v-if="isMonthExpanded(yearGroup.year, monthGroup.month)" class="w-5 h-5 text-gray-600 dark:text-gray-400" />
                                    <ChevronRightIcon v-else class="w-5 h-5 text-gray-600 dark:text-gray-400" />
                                </div>
                            </div>
                            
                            <div v-if="isMonthExpanded(yearGroup.year, monthGroup.month)" class="space-y-3">
                                <div v-for="finance in monthGroup.finances" :key="finance.id">
                                    <AppointmentPaymentCard v-if="finance.value !== undefined" :payment="finance" @updatePaymentStatus="handleChangeOnIndividualPaymentStatus"/>
                                    <PackagePaymentCard v-else :payment="finance" @updatePaymentStatus="handleChangeOnPackagePaymentStatus"/>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div v-else>
                    <p class="w-full text-center text-gray-500">
                        Nenhum pagamento encontrado...
                    </p>
                </div>
            </div>

            <div v-else>
                <div class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1">
                    <p class="text-center text-gray-600 dark:text-gray-400">
                        Nenhum pagamento encontrado para {{ patient.name }}
                    </p>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>