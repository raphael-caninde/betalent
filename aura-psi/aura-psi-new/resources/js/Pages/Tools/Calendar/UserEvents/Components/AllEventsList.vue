<script setup>
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue';
import { SearchIcon } from '@heroicons/vue/outline';
import { ref, computed } from 'vue';
import { router } from '@inertiajs/vue3';
import Input from '@/Components/FormComponentes/Input.vue';

const monthsMap = {
    'janeiro': 1,
    'fevereiro': 2,
    'março': 3,
    'marco': 3, // para quem não utiliza cedilha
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

// Função aprimorada para extrair (mês, ano) do input
function parseMonthYear(input) {
    // Remove vírgulas e outros caracteres indesejados
    const sanitized = input.replace(/[,]/g, ' ');
    const parts = sanitized.toLowerCase().split(/\s+/).filter(Boolean);

    let foundMonth = null;
    let foundYear = null;

    parts.forEach(part => {
        // Se for um mês válido
        if (monthsMap[part]) {
            foundMonth = monthsMap[part];
        } else if (/^\d{2,4}$/.test(part)) {
            // Se for um número representando ano (2 ou 4 dígitos)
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

const searchTerm = ref("");

const props = defineProps({
    events: {
        type: [Object, Array],
        default: () => ([]),
    },
});

// Processa os dados do backend e agrupa por ano e mês
const groupedEvents = computed(() => {
    // Se events for um objeto (formato antigo), mantém a lógica original
    if (typeof props.events === 'object' && !Array.isArray(props.events)) {
        const grouped = [];
        Object.entries(props.events).forEach(([date, sessions]) => {
            const [year, month] = date.split('-');
            const yearIndex = grouped.findIndex(item => item.year === year);
            
            if (yearIndex === -1) {
                grouped.push({ year, months: [{ month, sessions }] });
            } else {
                grouped[yearIndex].months.push({ month, sessions });
            }
        });

        grouped.sort((a, b) => b.year - a.year);
        grouped.forEach(item => {
            item.months.sort((a, b) => b.month - a.month);
        });
        
        return grouped;
    }

    // Se events for um array (novo formato do backend), processa os eventos
    if (Array.isArray(props.events)) {
        const eventsByMonth = {};
        
        // Agrupa os events por ano-mês
        props.events.forEach(event => {
            // Extrai a data no formato YYYY-MM-DD
            const date = new Date(event.date);
            const year = date.getFullYear().toString();
            const month = (date.getMonth() + 1).toString().padStart(2, '0');
            const key = `${year}-${month}`;
            
            if (!eventsByMonth[key]) {
                eventsByMonth[key] = [];
            }
            
            eventsByMonth[key].push(event);
        });

        // Converte para o formato esperado pelo componente
        const grouped = [];
        Object.entries(eventsByMonth).forEach(([date, sessions]) => {
            const [year, month] = date.split('-');
            const yearIndex = grouped.findIndex(item => item.year === year);
            
            if (yearIndex === -1) {
                grouped.push({ year, months: [{ month: parseInt(month).toString(), sessions }] });
            } else {
                grouped[yearIndex].months.push({ month: parseInt(month).toString(), sessions });
            }
        });

        grouped.sort((a, b) => b.year - a.year);
        grouped.forEach(item => {
            item.months.sort((a, b) => b.month - a.month);
        });
        
        return grouped;
    }

    return [];
});

// Computed para filtrar os dados, agora tratando o caso "mês + ano"
const filteredEvents = computed(() => {
    if (!searchTerm.value) return groupedEvents.value;

    const lowerSearch = searchTerm.value.toLowerCase().trim();
    const parsed = parseMonthYear(lowerSearch);

    if (parsed) {
        // Se o usuário digitou mês e ano
        return groupedEvents.value
            .map(({ year, months }) => {
                if (parseInt(year) === parsed.year) {
                const filteredMonths = months.filter(({ month }) => parseInt(month) === parsed.month);
                return filteredMonths.length ? { year, months: filteredMonths } : null;
                }
                return null;
            })
            .filter(Boolean);
    }

    // Caso não seja "mês + ano", aplicar as duas lógicas existentes:
    return groupedEvents.value
        .map(({ year, months }) => {
            if (year.includes(lowerSearch)) {
                return { year, months };
            }
            const filteredMonths = months.filter(({ month }) => {
                const formattedMonth = new Date(year, month - 1, 1)
                .toLocaleString('pt-BR', { month: 'long' })
                .toLowerCase();
                return formattedMonth.includes(lowerSearch);
            });
            return filteredMonths.length ? { year, months: filteredMonths } : null;
        })
        .filter(Boolean);
});

const currentMonth = new Date().getMonth() + 1;

function seeMonthEvents(year, month) {
    return router.get(route('tool.calendar.events.month', { year: year, month: month }));
}
</script>

<template>
    <InputIconWrapper>
        <template #icon>
            <SearchIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
        </template>

        <Input
            withIcon
            v-model="searchTerm"
            type="text"
            shadow="none"
            placeholder="Pesquise algum mês ou ano específico"
            class="rounded-xl block w-full bg-transparent dark:bg-transparent"
        />
    </InputIconWrapper>

    <div v-if="searchTerm">
        <p class="text-sm text-gray-600 dark:text-gray-400">
            Resultados com <span class="text-indigo-600 font-semibold">"{{ searchTerm }}"</span>
        </p>
    </div>

    <div v-if="filteredEvents.length > 0" class="space-y-4">

        <div v-for="({ months, year }) in filteredEvents" :key="year" class="space-y-3">
            <h3 class="text-gray-600 dark:text-gray-400">{{ year }}</h3>
            
            <div v-for="({ month, sessions }) in months" :key="month" @click="seeMonthEvents(year, month)"
            class="w-full bg-white dark:bg-dark-eval-1 rounded-2xl shadow-md p-4 flex justify-between 
            items-center hover:bg-gray-200 dark:hover:bg-dark-eval-2 transition duration-300 cursor-pointer">
                <span :class="{'text-indigo-600 dark:text-indigo-400': parseInt(month) === currentMonth, 'text-gray-500 dark:text-gray-300': parseInt(month) !== currentMonth}">
                    {{ new Date(year, month - 1, 1)
                        .toLocaleString('pt-BR', { month: 'long' })
                        .replace(/^./, char => char.toUpperCase()) 
                    }}, {{ year }}
                </span>

                <span class="text-gray-500 dark:text-gray-300">
                    {{ sessions.length }} {{ sessions.length > 1 ? 'sessões' : 'sessão' }}
                </span>
            </div>
        </div>
    </div>

    <div v-else>
        <p class="w-full text-center text-gray-500">
            Nenhum resultado encontrado.
        </p>
    </div>
</template>