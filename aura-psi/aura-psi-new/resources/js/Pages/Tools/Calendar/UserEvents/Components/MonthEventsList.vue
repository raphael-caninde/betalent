<script setup>
import { DotsVerticalIcon, XCircleIcon } from '@heroicons/vue/outline';
import { computed, ref } from 'vue';
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import { SearchIcon, DocumentTextIcon, CubeIcon, CheckCircleIcon, ClockIcon, XIcon, FilterIcon } from '@heroicons/vue/outline';
import Dropdown from '@/Components/Dropdown.vue'
import DropdownLink from '@/Components/DropdownLink.vue'
// import SessionCard from './SessionCard.vue';
import FilterButtons from '@/Components/FilterButtons.vue';
import { formatDateDisplay } from '../../Utils/calendarDateUtils';
import EventCard from './Cards/EventCard.vue';

const props = defineProps({
    events: {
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
const showFilter = ref(false);
const selectedFilterOption = ref("all");

// Opções de filtro
const filterOptions = [
{
    value: 'all',
    label: 'Todas',
    icon: FilterIcon
  },
  {
    value: 'individual',
    label: 'Avulsas',
    icon: DocumentTextIcon
  },
  {
    value: 'package',
    label: 'Pacotes',
    icon: CubeIcon
  },
  { 
    value: "done", 
    label: "Realizadas",
    icon: CheckCircleIcon 
  },
  { 
    value: "pending", 
    label: "Pendentes",
    icon: ClockIcon 
  },
  { 
    value: "cancelled", 
    label: "Canceladas",
    icon: XIcon 
  },
    
];

// Agrupar eventos por data
const groupedEvents = computed(() => {
    const grouped = {};

    props.events.forEach(event => {
        const splittedEventDate = event.date.split('T')[0];
        const date = formatDate(splittedEventDate);

        if (!grouped[date]) {
            grouped[date] = [];
        }

        grouped[date].push(event);
    });

    // Ordenar as datas
    return Object.entries(grouped)
        .sort(([dateA], [dateB]) => new Date(dateA.split('/').reverse().join('-')) - new Date(dateB.split('/').reverse().join('-')))
        .reduce((acc, [date, events]) => {
            acc[date] = events;
            return acc;
        }, {});
});

// Função de filtragem de eventos com base no termo de busca e filtro selecionado
const filteredEvents = computed(() => {
    let filteredData = {};
    const lowerCaseSearchTerm = searchTerm.value.toLowerCase();

    // Primeiro filtramos pelo status (concluído/pendente/cancelado) ou tipo (avulsa/pacote)
    Object.entries(groupedEvents.value).forEach(([date, events]) => {
        let filteredEvents = events;
        
        // Aplicar filtro baseado na opção selecionada
        if (selectedFilterOption.value !== "all") {
            switch (selectedFilterOption.value) {
                case "done":
                    filteredEvents = events.filter(event => event.status === 'done');
                    break;
                case "pending":
                    filteredEvents = events.filter(event => event.status === 'pending');
                    break;
                case "cancelled":
                    filteredEvents = events.filter(event => event.status === 'cancelled');
                    break;
                case "individual":
                    filteredEvents = events.filter(event => event.type === 'individual');
                    break;
                case "package":
                    filteredEvents = events.filter(event => event.type === 'package');
                    break;
            }
        }

        if (filteredEvents.length) {
            filteredData[date] = filteredEvents;
        }
    });

    // Se não houver termo de busca, retorna apenas os dados filtrados por status
    if (!searchTerm.value) return filteredData;

    // Caso contrário, filtra pelo termo de busca
    const result = {};
    Object.entries(filteredData).forEach(([date, events]) => {
        // Filtra por data
        if (date.toLowerCase().includes(lowerCaseSearchTerm)) {
            result[date] = events;
        } else {
            // Filtra por nome do paciente
            const filteredEventsList = events.filter(event =>
                event.patient.name.toLowerCase().includes(lowerCaseSearchTerm)
            );
            if (filteredEventsList.length) {
                result[date] = filteredEventsList;
            }
        }
    });

    return result;
});

const toggleEventDone = (eventId) => {
    const event = props.events.find((e) => e.id === eventId);
    if (event) {
        event.isDone = !event.isDone;
    }
};
</script>

<template>
    <div class="space-y-4">
        <div class="w-full flex items-center justify-between gap-2">
            <div class="w-full">
                <InputIconWrapper>
                    <template #icon>
                        <SearchIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
                    </template>
                    <Input 
                        withIcon 
                        v-model="searchTerm" 
                        type="text" 
                        shadow="none"
                        class="rounded-xl block w-full bg-transparent dark:bg-transparent" 
                        placeholder="Pesquise algum dia ou paciente" 
                    />
                </InputIconWrapper>
            </div>

            <!-- Button open filter -->
            <button @click="showFilter = !showFilter" class="bg-transparent p-3 px-4 rounded-xl border border-gray-300 dark:border-gray-700 hover:bg-gray-200 dark:hover:bg-dark-eval-1 transition duration-300">
                <FilterIcon v-if="!showFilter" aria-hidden="true" class="w-5 h-5 text-gray-600 dark:text-gray-400" />
                <XIcon v-else aria-hidden="true" class="w-5 h-5 text-gray-600 dark:text-gray-400" />
            </button>
        </div>

        <FilterButtons v-show="showFilter" :options="filterOptions" v-model="selectedFilterOption" />

        <div v-if="searchTerm">
            <p class="text-sm text-gray-600 dark:text-gray-400">
                Resultados com <span class="text-indigo-600 font-semibold dark:text-indigo-400">"{{ searchTerm }}"</span>
                <span v-if="selectedRecurrence !== 'all'">
                    em recorrência <span class="text-indigo-600 font-semibold dark:text-indigo-400">
                        {{ filterOptions.find(option => option.value === selectedFilterOption)?.label }}
                    </span>
                </span>
            </p>
        </div>

        <p v-if="selectedFilterOption !== 'all' && !searchTerm" class="text-sm text-gray-600 dark:text-gray-400">
            Filtrando por: 
            <span class="text-indigo-600 font-semibold dark:text-indigo-400">
                {{ filterOptions.find(option => option.value === selectedFilterOption)?.label }}
            </span>
        </p>

        <div v-if="Object.values(filteredEvents).length > 0" class="space-y-4">
            <!-- Itera sobre as datas -->
            <div v-for="(events, date) in filteredEvents" :key="date" class="space-y-3">
                <!-- Exibe a data como título -->
                <h3 class="text-gray-700 dark:text-gray-400">{{ date }}</h3>

                <!-- Itera sobre os eventos do dia -->
                <EventCard v-for="(event, index) in events" :key="index.id" :event="event" />
            </div>
        </div>

        <div v-else>
            <p class="w-full text-center text-gray-500">
                Nenhum resultado encontrado.
            </p>
        </div>
    </div>
</template>