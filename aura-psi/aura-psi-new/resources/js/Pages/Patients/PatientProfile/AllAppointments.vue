<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import RedirectBackButton from "@/Pages/Components/RedirectBackButton.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import Button from '@/Components/Button.vue';
import { SearchIcon, CalendarIcon, ChevronDownIcon } from '@heroicons/vue/outline';
import { computed, ref, watch, shallowRef, toRefs } from "vue";

// ==================== PROPS & COMPOSABLES ====================
const props = defineProps({
    patient: {
        type: Object,
        required: true,
        default: () => ({}),
    },
    patient_appointments: {
        type: Array,
        default: () => [],
    }
});

const { patient, patient_appointments } = toRefs(props);

// ==================== STATE ====================
const searchTerm = ref("");
const expandedYears = shallowRef(new Set());
const expandedMonths = shallowRef(new Set());

// ==================== CONSTANTS ====================
const MONTH_NAMES = Object.freeze([
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
]);

const STATUS_CONFIG = Object.freeze({
    completed: {
        label: 'Realizada',
        classes: 'bg-green-100 text-green-800 dark:bg-green-800/20 dark:text-green-400'
    },
    pending: {
        label: 'Agendada', 
        classes: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-800/20 dark:text-yellow-400'
    },
    cancelled: {
        label: 'Cancelada',
        classes: 'bg-red-100 text-red-800 dark:bg-red-800/20 dark:text-red-400'
    }
});

// ==================== UTILITY FUNCTIONS ====================
const parseAppointmentDate = (appointment) => {
    const dateField = appointment.date || appointment.created_at;
    if (!dateField) return new Date();
    
    const date = new Date(dateField);
    return isNaN(date.getTime()) ? new Date() : date;
};

const formatDate = (dateString) => {
    if (!dateString) return 'Data não disponível';
    
    const date = new Date(dateString);
    return isNaN(date.getTime()) 
        ? 'Data inválida' 
        : date.toLocaleDateString('pt-BR', {
            day: '2-digit',
            month: '2-digit', 
            year: 'numeric'
        });
};

const formatTime = (dateString) => {
    if (!dateString) return '--:--';
    
    const date = new Date(dateString);
    return isNaN(date.getTime()) 
        ? '--:--' 
        : date.toLocaleTimeString('pt-BR', {
            hour: '2-digit',
            minute: '2-digit'
        });
};

const formatMonthYear = (year, monthIndex) => {
    return `${MONTH_NAMES[monthIndex]} ${year}`;
};

const getStatusConfig = (status) => {
    return STATUS_CONFIG[status] || { label: status, classes: 'bg-gray-100 text-gray-800' };
};

// ==================== COMPUTED PROPERTIES ====================
const appointments = computed(() => {
    return patient_appointments.value?.length > 0 
        ? patient_appointments.value 
        : patient.value?.calendar_events || [];
});

const groupedByYear = computed(() => {
    if (!appointments.value.length) return {};

    const groups = {};
    
    appointments.value.forEach(appointment => {
        const date = parseAppointmentDate(appointment);
        const year = date.getFullYear().toString();
        const month = date.getMonth();
        const monthKey = `${year}-${String(month + 1).padStart(2, '0')}`;

        if (!groups[year]) groups[year] = {};
        if (!groups[year][monthKey]) {
            groups[year][monthKey] = {
                monthName: MONTH_NAMES[month],
                appointments: []
            };
        }

        groups[year][monthKey].appointments.push({
            ...appointment,
            parsedDate: date
        });
    });

    // Sort years (newest first) and months within years
    const sortedGroups = {};
    Object.keys(groups)
        .sort((a, b) => Number(b) - Number(a))
        .forEach(year => {
            const sortedMonths = {};
            Object.keys(groups[year])
                .sort((a, b) => b.localeCompare(a))
                .forEach(monthKey => {
                    const monthData = groups[year][monthKey];
                    sortedMonths[monthKey] = {
                        ...monthData,
                        appointments: monthData.appointments.sort((a, b) => 
                            b.parsedDate - a.parsedDate
                        )
                    };
                });
            sortedGroups[year] = sortedMonths;
        });

    return sortedGroups;
});

const filteredAppointments = computed(() => {
    const searchValue = searchTerm.value.trim();
    if (!searchValue) return groupedByYear.value;

    const lowerSearch = searchValue.toLowerCase();
    const filtered = {};

    Object.entries(groupedByYear.value).forEach(([year, months]) => {
        // Check if year matches search
        if (year.includes(lowerSearch)) {
            filtered[year] = months;
            return;
        }

        const filteredMonths = {};
        Object.entries(months).forEach(([monthKey, monthData]) => {
            // Check if month name matches
            if (monthData.monthName.toLowerCase().includes(lowerSearch)) {
                filteredMonths[monthKey] = monthData;
                return;
            }

            // Filter appointments by title or date
            const matchingAppointments = monthData.appointments.filter(appointment => {
                const title = (appointment.title || '').toLowerCase();
                const dateStr = formatDate(appointment.date).toLowerCase();
                
                return title.includes(lowerSearch) || dateStr.includes(lowerSearch);
            });

            if (matchingAppointments.length > 0) {
                filteredMonths[monthKey] = {
                    ...monthData,
                    appointments: matchingAppointments
                };
            }
        });

        if (Object.keys(filteredMonths).length > 0) {
            filtered[year] = filteredMonths;
        }
    });

    return filtered;
});

const hasAppointments = computed(() => appointments.value.length > 0);
const hasResults = computed(() => Object.keys(filteredAppointments.value).length > 0);
const isSearching = computed(() => Boolean(searchTerm.value.trim()));

// ==================== METHODS ====================
const toggleExpansion = (set, key) => {
    const newSet = new Set(set.value);
    newSet.has(key) ? newSet.delete(key) : newSet.add(key);
    set.value = newSet;
};

const toggleYear = (year) => toggleExpansion(expandedYears, year);
const toggleMonth = (monthKey) => toggleExpansion(expandedMonths, monthKey);
const isYearExpanded = (year) => expandedYears.value.has(year);
const isMonthExpanded = (monthKey) => expandedMonths.value.has(monthKey);

const initializeExpanded = () => {
    // Initialize all years as expanded
    expandedYears.value = new Set(Object.keys(groupedByYear.value));
    
    // Initialize all months as expanded
    const monthKeys = [];
    Object.values(groupedByYear.value).forEach(months => {
        monthKeys.push(...Object.keys(months));
    });
    expandedMonths.value = new Set(monthKeys);
};

const getTotalAppointments = (months) => {
    return Object.values(months).reduce((total, month) => total + month.appointments.length, 0);
};

// ==================== WATCHERS ====================
watch(groupedByYear, initializeExpanded, { immediate: true });
</script>

<template>
    <AuthenticatedLayout :title="`Sessões de ${patient.name}`">
        <template #header>
            <div class="max-w-2xl mx-auto space-y-4">
                <RedirectBackButton :route="route('patients.show', patient.id)" />
            </div>
        </template>

        <div class="max-w-2xl mx-auto space-y-4">
            <!-- Page Title -->
            <h2 class="text-lg font-semibold text-gray-900 dark:text-gray-100">
                Todas as sessões de {{ patient.name }}
            </h2>

            <!-- Search Input -->
            <InputIconWrapper>
                <template #icon>
                    <SearchIcon aria-hidden="true" class="h-5 w-5 text-gray-400" />
                </template>
                <Input 
                    withIcon 
                    v-model="searchTerm" 
                    type="text"
                    placeholder="Pesquise por mês, título ou data da sessão"
                    class="block w-full rounded-xl bg-transparent dark:bg-transparent" 
                />
            </InputIconWrapper>

            <!-- Search Results Info -->
            <div v-if="isSearching && hasResults" class="text-sm text-gray-600 dark:text-gray-400">
                Resultados com <span class="font-semibold text-indigo-600">"{{ searchTerm }}"</span>
            </div>

            <!-- Appointments List -->
            <div v-if="hasResults" class="space-y-6">
                <div v-for="(months, year) in filteredAppointments" :key="year" class="space-y-3">
                    <!-- Year Header -->
                    <div class="flex items-center justify-between gap-2">
                        <div class="flex items-center gap-3">
                            <h3 class="text-xl text-gray-500 dark:text-gray-400">{{ year }}</h3>
                            <span class="text-xs text-gray-400 rounded-full">
                                {{ getTotalAppointments(months) }} sess{{ getTotalAppointments(months) > 1 ? 'ões' : 'ão' }}
                            </span>
                        </div>
                        <div class="flex items-center gap-2 flex-1">
                            <div class="h-px flex-1 bg-gray-200 dark:bg-gray-700"></div>
                            <Button 
                                @click="toggleYear(year)" 
                                variant="secondary" 
                                class="shadow-none" 
                                iconOnly
                                :aria-label="`${isYearExpanded(year) ? 'Recolher' : 'Expandir'} ano ${year}`"
                            >
                                <ChevronDownIcon
                                    :class="{ 
                                        '-rotate-90': !isYearExpanded(year), 
                                        'rotate-0': isYearExpanded(year) 
                                    }"
                                    class="size-4 text-gray-400 transition-transform duration-200" 
                                />
                            </Button>
                        </div>
                    </div>

                    <!-- Year Content -->
                    <transition 
                        enter-active-class="transition-all duration-300 ease-out"
                        enter-from-class="opacity-0 max-h-0"
                        enter-to-class="opacity-100 max-h-screen"
                        leave-active-class="transition-all duration-300 ease-in"
                        leave-from-class="opacity-100 max-h-screen"
                        leave-to-class="opacity-0 max-h-0"
                    >
                        <div v-show="isYearExpanded(year)" class="space-y-4 overflow-hidden">
                            <div v-for="(monthData, monthKey) in months" :key="monthKey" class="space-y-3">
                                <!-- Month Header -->
                                <div class="w-full flex items-center justify-between gap-2">
                                    <h4 class="text-md font-medium text-gray-700 dark:text-gray-300">
                                        {{ monthData.monthName }} 
                                        <span class="text-sm font-normal text-gray-500">
                                            ({{ monthData.appointments.length }})
                                        </span>
                                    </h4>
                                    <div class="flex items-center justify-end gap-2 flex-1">
                                        <Button 
                                            @click="toggleMonth(monthKey)" 
                                            variant="secondary" 
                                            class="shadow-none" 
                                            iconOnly
                                            :aria-label="`${isMonthExpanded(monthKey) ? 'Recolher' : 'Expandir'} ${monthData.monthName}`"
                                        >
                                            <ChevronDownIcon
                                                :class="{ 
                                                    '-rotate-90': !isMonthExpanded(monthKey), 
                                                    'rotate-0': isMonthExpanded(monthKey) 
                                                }"
                                                class="size-3 text-gray-400 transition-transform duration-200" 
                                            />
                                        </Button>
                                    </div>
                                </div>

                                <!-- Month Content -->
                                <transition
                                    enter-active-class="transition-all duration-300 ease-out"
                                    enter-from-class="opacity-0 max-h-0"
                                    enter-to-class="opacity-100 max-h-screen"
                                    leave-active-class="transition-all duration-300 ease-in"
                                    leave-from-class="opacity-100 max-h-screen"
                                    leave-to-class="opacity-0 max-h-0"
                                >
                                    <div v-show="isMonthExpanded(monthKey)" class="space-y-2 pb-2 overflow-hidden">
                                        <article 
                                            v-for="appointment in monthData.appointments" 
                                            :key="appointment.id" 
                                            class="flex items-center gap-4 rounded-xl shadow-sm border border-gray-200 bg-gray-50 p-4 
                                                   transition-colors duration-200 dark:border-gray-700 dark:bg-dark-eval-1"
                                        >
                                            <!-- Icon -->
                                            <div class="flex size-10 flex-shrink-0 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-800/70">
                                                <CalendarIcon class="size-5 text-indigo-600 dark:text-indigo-400" />
                                            </div>

                                            <!-- Content -->
                                            <div class="flex-1 min-w-0">
                                                <h5 class="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                                                    {{ appointment.title || 'Sessão' }}
                                                </h5>
                                                <div class="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                    <p>{{ formatDate(appointment.date) }}, às {{ appointment.time.slice(0, 5) }}</p>
                                                </div>
                                            </div>

                                            <!-- Status Badge -->
                                            <div v-if="appointment.status" class="flex-shrink-0">
                                                <span 
                                                    :class="getStatusConfig(appointment.status).classes"
                                                    class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium"
                                                >
                                                    {{ getStatusConfig(appointment.status).label }}
                                                </span>
                                            </div>
                                        </article>
                                    </div>
                                </transition>
                            </div>
                        </div>
                    </transition>
                </div>
            </div>

            <!-- Empty State -->
            <div v-else class="text-center py-12">
                <CalendarIcon class="mx-auto h-12 w-12 text-gray-400 mb-4" />
                <h3 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                    {{ isSearching ? 'Nenhuma sessão encontrada' : 'Nenhuma sessão registrada' }}
                </h3>
                <p class="text-sm text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                    {{ isSearching 
                        ? `Não consegui encontrar nada com "${searchTerm}". Tente outro termo de busca.` 
                        : 'Este paciente ainda não possui sessões agendadas.' 
                    }}
                </p>

                <!-- Debug Section - Remove in production -->
                <details v-if="hasAppointments && process.env.NODE_ENV === 'development'" class="mt-6">
                    <summary class="cursor-pointer text-xs text-gray-400 hover:text-gray-600">
                        Debug Info (Development Only)
                    </summary>
                    <div class="mt-2 p-4 bg-gray-100 dark:bg-gray-800 rounded text-left text-xs max-w-2xl mx-auto">
                        <p class="font-semibold mb-2">Estrutura dos dados:</p>
                        <pre class="whitespace-pre-wrap break-all">{{ JSON.stringify(appointments[0], null, 2) }}</pre>
                    </div>
                </details>
            </div>
        </div>
    </AuthenticatedLayout>
</template>