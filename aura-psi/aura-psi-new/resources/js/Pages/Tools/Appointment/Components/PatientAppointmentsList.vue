<script setup>
import { computed, ref, watch } from "vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import { SearchIcon, TrashIcon, FilterIcon, CubeIcon, ClockIcon, XIcon, CheckCircleIcon, DocumentTextIcon } from "@heroicons/vue/outline";
import SessionCard from "./SessionCard.vue";
import PackageCard from "./PackageCard.vue";
import Button from "@/Components/Button.vue";
import { router } from "@inertiajs/vue3";
import { toast } from "vue3-toastify";
import FilterButtons from '@/Components/FilterButtons.vue';
const formatMonthYear = (rawDate) => {
  const [date] = rawDate.split(" ");
  const [year, month] = date.split("-");
  const dateObj = new Date(year, month - 1);
  const monthName = new Intl.DateTimeFormat("pt-BR", { month: "long" }).format(dateObj);
  return { year, month, monthName };
};

const toTitleCase = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

const props = defineProps({
  patient: {
    type: Object,
    default: {},
  },
  appointments: {
    type: Array,
    default: [],
  },
  packages: {
    type: Array,
    default: [],
  },
  useSearch: {
    type: Boolean,
    default: true,
  },
  listOrder: {
    type: String,
    default: "asc",
  },
});

const searchTerm = ref("");
// Adicionar filtro por tipo - MOVIDO PARA ANTES DO USO
const selectedFilter = ref('all');

const filterOptions = [
  {
    value: 'all',
    label: 'Todos',
    icon: FilterIcon
  },
  {
    value: 'sessions',
    label: 'Avulsas',
    icon: DocumentTextIcon
  },
  {
    value: 'packages',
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

const groupedItems = computed(() => {
  const yearGroups = new Map();

  // Agrupa as sessões individuais
  props.appointments.forEach((appointment) => {
    addItemToGroup(appointment, yearGroups, 'session');
  });

  // Agrupa os pacotes
  props.packages.forEach((pkg) => {
    addItemToGroup(pkg, yearGroups, 'package');
  });

  return formatGroups(yearGroups);
});

const addItemToGroup = (item, yearGroups, type) => {
  const date = type === 'package' ? item.payment_date : item.date;
  const { year, month, monthName } = formatMonthYear(date);
  const yearKey = year;
  const monthYearKey = `${toTitleCase(monthName)}, ${year}`;

  if (!yearGroups.has(yearKey)) {
    yearGroups.set(yearKey, {
      year: parseInt(year),
      monthGroups: new Map(),
    });
  }

  const yearGroup = yearGroups.get(yearKey);
  if (!yearGroup.monthGroups.has(monthYearKey)) {
    yearGroup.monthGroups.set(monthYearKey, {
      monthYear: monthYearKey,
      year: parseInt(year),
      month: parseInt(month),
      monthName: toTitleCase(monthName),
      sessions: [],
      packages: [],
    });
  }

  const monthGroup = yearGroup.monthGroups.get(monthYearKey);
  if (type === 'package') {
    monthGroup.packages.push(item);
  } else {
    monthGroup.sessions.push(item);
  }
};

const formatGroups = (yearGroups) => {
  return Array.from(yearGroups.values())
    .sort((a, b) => props.listOrder === "asc" ? a.year - b.year : b.year - a.year)
    .map(yearGroup => {
      const sortedMonthGroups = Array.from(yearGroup.monthGroups.values())
        .sort((a, b) => props.listOrder === "asc" ? a.month - b.month : b.month - a.month);

      sortedMonthGroups.forEach(monthGroup => {
        monthGroup.sessions.sort((a, b) => {
          const dateA = new Date(a.date);
          const dateB = new Date(b.date);
          return props.listOrder === "asc" ? dateA - dateB : dateB - dateA;
        });
        monthGroup.packages.sort((a, b) => {
          // Alterado: utilizar payment_date para ordenar
          const dateA = new Date(a.payment_date);
          const dateB = new Date(b.payment_date);
          return props.listOrder === "asc" ? dateA - dateB : dateB - dateA;
        });
      });

      return {
        year: yearGroup.year,
        months: sortedMonthGroups,
      };
    });
};

const filteredByType = computed(() => {
  if (selectedFilter.value === 'all') return groupedItems.value;

  return groupedItems.value
    .map(yearGroup => {
      const filteredMonths = yearGroup.months
        .map(monthGroup => {
          // Cria uma cópia do mês para não afetar os dados originais
          const filteredMonth = { ...monthGroup };
          
          if (selectedFilter.value === 'sessions') {
            // Mostrar apenas sessões
            filteredMonth.packages = [];
          } else if (selectedFilter.value === 'packages') {
            // Mostrar apenas pacotes
            filteredMonth.sessions = [];
          } else if (selectedFilter.value === 'done') {
            // Mostrar apenas sessões concluídas
            filteredMonth.sessions = filteredMonth.sessions.filter(session => session.status === 'done');
            filteredMonth.packages = [];
          } else if (selectedFilter.value === 'pending') {
            // Mostrar apenas sessões pendentes
            filteredMonth.sessions = filteredMonth.sessions.filter(session => session.status === 'pending');
            filteredMonth.packages = [];
          } else if (selectedFilter.value === 'cancelled') {
            // Mostrar apenas sessões canceladas
            filteredMonth.sessions = filteredMonth.sessions.filter(session => session.status === 'cancelled');
            filteredMonth.packages = [];
          }
          
          return filteredMonth;
        })
        .filter(monthGroup => monthGroup.sessions.length > 0 || monthGroup.packages.length > 0);

      return {
        ...yearGroup,
        months: filteredMonths,
      };
    })
    .filter(yearGroup => yearGroup.months.length > 0);
});

const filteredItems = computed(() => {
  if (!searchTerm.value) return filteredByType.value;

  const searchValue = searchTerm.value.trim().toLowerCase();

  return filteredByType.value
    .map(yearGroup => {
      const filteredMonths = yearGroup.months
        .map(monthGroup => ({
          ...monthGroup,
          sessions: monthGroup.sessions.filter(session => {
            const sessionDate = new Date(session.date);
            const formattedDate = formatDate(sessionDate);
            return matchesSearch(formattedDate, monthGroup.monthName, yearGroup.year, searchValue);
          }),
          packages: monthGroup.packages.filter(pkg => {
            // Alterado: utilizar payment_date para filtrar
            const pkgDate = new Date(pkg.payment_date);
            const formattedDate = formatDate(pkgDate);
            return matchesSearch(formattedDate, monthGroup.monthName, yearGroup.year, searchValue);
          })
        }))
        .filter(monthGroup => monthGroup.sessions.length > 0 || monthGroup.packages.length > 0);

      return {
        ...yearGroup,
        months: filteredMonths,
      };
    })
    .filter(yearGroup => yearGroup.months.length > 0);
});

const formatDate = (date) => {
  return `${String(date.getDate()).padStart(2, "0")}/${String(
    date.getMonth() + 1
  ).padStart(2, "0")}/${date.getFullYear()}`;
};

const matchesSearch = (formattedDate, monthName, year, searchValue) => {
  return (
    formattedDate.toLowerCase().includes(searchValue) ||
    monthName.toLowerCase().includes(searchValue) ||
    year.toString().includes(searchValue)
  );
};

const toggleSessionDone = (sessionId) => {
  const session = props.appointments.find((s) => s.id === sessionId);
  if (session) session.isDone = !session.isDone;
};

// Modificar as refs para usar computed
const expandedYears = ref(new Set());
const expandedMonths = ref(new Set());

// Adicionar watch para atualizar expansões quando os dados filtrados mudarem
watch(
  filteredItems,
  (items) => {
    // Expandir anos que contêm dados
    const yearsWithData = new Set(items.map(year => year.year));
    expandedYears.value = yearsWithData;

    // Expandir meses que contêm dados
    const monthsWithData = new Set();
    items.forEach(yearGroup => {
      yearGroup.months.forEach(monthGroup => {
        if (monthGroup.sessions.length > 0 || monthGroup.packages.length > 0) {
          monthsWithData.add(monthGroup.monthYear);
        }
      });
    });
    expandedMonths.value = monthsWithData;
  },
  { immediate: true } // Executar imediatamente na montagem do componente
);

// Funções para controlar a expansão
const toggleYear = (year) => {
  if (expandedYears.value.has(year)) {
    expandedYears.value.delete(year);
  } else {
    expandedYears.value.add(year);
  }
};

const toggleMonth = (monthKey) => {
  if (expandedMonths.value.has(monthKey)) {
    expandedMonths.value.delete(monthKey);
  } else {
    expandedMonths.value.add(monthKey);
  }
};

const selectedSessions = ref(new Set());

const toggleSessionSelection = (sessionId) => {
  if (selectedSessions.value.has(sessionId)) {
    selectedSessions.value.delete(sessionId);
  } else {
    selectedSessions.value.add(sessionId);
  }
};

const toggleAllSessions = () => {
  if (selectedSessions.value.size === getAllSessionIds().length) {
    // Se todas estão selecionadas, desseleciona todas
    selectedSessions.value.clear();
  } else {
    // Se não estão todas selecionadas, seleciona todas
    getAllSessionIds().forEach(id => selectedSessions.value.add(id));
  }
};

const getAllSessionIds = () => {
  const allIds = [];
  filteredItems.value.forEach(yearGroup => {
    yearGroup.months.forEach(monthGroup => {
      monthGroup.sessions.forEach(session => {
        allIds.push(session.id);
      });
    });
  });
  return allIds;
};

const isAllSelected = computed(() => {
  const allIds = getAllSessionIds();
  return allIds.length > 0 && selectedSessions.value.size === allIds.length;
});

const isSomeSelected = computed(() => {
  return selectedSessions.value.size > 0;
});

const deletingSessions = ref(false);
const handleBulkDelete = () => {
  if (selectedSessions.value.size === 0) return;
  
  if (confirm(`Tem certeza que deseja excluir ${selectedSessions.value.size} sessão(ões)?`)) {
    deletingSessions.value = true;

    
    router.post(route("sessions.bulkDestroy"), {
      data: {
        session_ids: Array.from(selectedSessions.value).map(id => Number(id))
      },
      preserveScroll: true,
      preserveState: true,
      onSuccess: () => {

        toast.success("Sessões excluídas com sucesso!");
        selectedSessions.value.clear();
        deletingSessions.value = false;
      },
      onError: () => {

        toast.error("Erro ao excluir sessões. Tente novamente.");
        deletingSessions.value = false;
      }
    });
  }
};
</script>

<template>
  <div class="space-y-4">
    <div v-if="props.useSearch" class="space-y-4">
      <div class="flex items-center justify-between gap-4">
        <div class="flex items-center gap-4 flex-1">
          <!-- <input 
            type="checkbox" 
            :checked="isAllSelected"
            :indeterminate="isSomeSelected && !isAllSelected"
            @change="toggleAllSessions"
            class="w-4 h-4 text-indigo-600 border-gray-300 rounded focus:ring-indigo-500 dark:border-gray-600 dark:bg-gray-700 dark:ring-offset-gray-800"
          /> -->
          <InputIconWrapper class="flex-1">
            <template #icon>
              <SearchIcon class="w-5 h-5 text-gray-400" />
            </template>
            <Input
              withIcon
              v-model="searchTerm"
              type="text"
              placeholder="Pesquise por mês ou ano"
              class="rounded-xl block w-full bg-transparent dark:bg-transparent"
            />
          </InputIconWrapper>
        </div>

        <!-- <Button
          v-if="selectedSessions.size > 0"
          @click="handleBulkDelete"
          :disabled="deletingSessions"
          variant="danger"
          class="flex items-center gap-2"
        >
          <template v-if="deletingSessions">
            <svg class="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Processando...</span>
          </template>
          <template v-else>
            <TrashIcon class="w-5 h-5" />
            <span>Excluir ({{ selectedSessions.size }})</span>
          </template>
        </Button> -->
      </div>

      <div v-if="searchTerm">
        <p class="text-sm text-gray-600 dark:text-gray-400">
          Resultados com
          <span class="text-indigo-600 font-semibold">"{{ searchTerm }}"</span>
        </p>
      </div>
    </div>

    <FilterButtons
                :options="filterOptions"
                v-model="selectedFilter"
              />


    <div v-if="filteredItems.length > 0" class="space-y-4">
      <!-- Accordion do Ano -->
      <div v-for="yearGroup in filteredItems" :key="yearGroup.year" class="space-y-4">
        <div
          class="w-full flex items-center justify-between gap-2 cursor-pointer"
          @click="toggleYear(yearGroup.year)"
        >
          <div class="w-full flex items-center justify-start gap-2">
            <h2 class="text-xl font-semibold text-gray-800 dark:text-gray-200">
              {{ yearGroup.year }}
            </h2>
            <p
              class="text-sm p-1 px-2 bg-gray-200 dark:bg-gray-700 rounded-full text-gray-600 dark:text-gray-400"
            >
              {{
                yearGroup.months.reduce(
                  (total, month) => total + month.sessions.length + month.packages.length,
                  0
                )
              }}
            </p>
          </div>
          <div class="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-dark-eval-2 transition duration-300 cursor-pointer">
              <svg
                :class="['size-5 transform transition-transform', expandedYears.has(yearGroup.year) ? 'rotate-180' : '']"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
              >
                <path
                  fill-rule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clip-rule="evenodd"
                />
              </svg>
          </div>
        </div>

        <!-- Conteúdo do Ano -->
        <div v-show="expandedYears.has(yearGroup.year)" class="space-y-6">
          <!-- Accordion dos Meses -->
          <div v-for="monthGroup in yearGroup.months" :key="monthGroup.monthYear" class="space-y-3">
            <div
              class="w-full flex items-center justify-between gap-2 cursor-pointer"
              @click="toggleMonth(monthGroup.monthYear)"
            >
              <div class="w-full flex items-center justify-start gap-2">
                <p class="text-base text-gray-800 dark:text-gray-200">
                  {{ monthGroup.monthName }}
                </p>
                <span
                  class="w-auto text-center text-xs p-1 px-2 bg-gray-200 dark:bg-gray-700 rounded-full text-gray-600 dark:text-gray-400"
                >
                  {{ monthGroup.sessions.length + monthGroup.packages.length }}
                </span>
              </div>
              <div class="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-dark-eval-2 transition duration-300 cursor-pointer">
                <svg
                :class="['transform transition-transform', expandedMonths.has(monthGroup.monthYear) ? 'rotate-180' : '']"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 20 20"
                fill="currentColor"
                class="size-5"
              >
                <path
                  fill-rule="evenodd"
                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                  clip-rule="evenodd"
                />
              </svg>
              </div>
            </div>

            <!-- Conteúdo do Mês -->
            <div v-show="expandedMonths.has(monthGroup.monthYear)" class="space-y-4">
              <!-- <h4 class="text-sm font-medium text-gray-500 dark:text-gray-400">Registros de {{ monthGroup.monthYear }}</h4> -->

         
              <!-- Sessões -->
              <div v-if="monthGroup.sessions.length > 0" class="space-y-3">
                <SessionCard
                  v-for="session in monthGroup.sessions"
                  :key="session.id"
                  :session="session"
                  :patient="patient"
                  :show-date-below-name="true"
                  :selected="selectedSessions.has(session.id)"
                  @toggle-done="toggleSessionDone"
                  @toggle-select="toggleSessionSelection"
                />
              </div>

              <!-- Pacotes -->
              <div v-if="monthGroup.packages.length > 0" class="space-y-3">
                <PackageCard
                  v-for="pkg in monthGroup.packages"
                  :key="pkg.id"
                  :package="pkg"
                  :patient="patient"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else>
      <p class="w-full text-center text-gray-500">
        {{
          searchTerm
            ? "Nenhum resultado encontrado."
            : "Nenhum resultado encontrado."
        }}
      </p>
    </div>
  </div>
</template>
