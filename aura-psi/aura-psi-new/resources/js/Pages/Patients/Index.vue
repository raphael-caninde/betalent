<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import { computed, ref, watch } from "vue";
import PatientList from "@/Pages/Patients/PatientList.vue";
import { usePage } from "@inertiajs/vue3";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import {
    SearchIcon,
    FilterIcon,
    BookmarkIcon,
    CalendarIcon,
    ClockIcon,
    ViewListIcon,
    ViewGridIcon,
    XIcon
} from "@heroicons/vue/outline";
import FilterButtons from "@/Components/FilterButtons.vue";
import ShowTutorial from "../Components/ShowTutorial.vue";
import Button from "@/Components/Button.vue";
import NotificationCard from "@/Components/NotificationCard.vue";
import { useNotifications } from "@/utils/notifications";

const { notifications, removeNotification } = useNotifications();

const props = defineProps({
    patients: {
        type: Array,
        default: [],
    },
});

const searchQuery = ref("");
const selectedPatient = ref(null);
const isEditing = ref(false);
const selectedRecurrence = ref("all");
const showFilter = ref(false);

const filteredPatients = computed(() => {
    // Primeiro filtramos por texto de busca
    const query = searchQuery.value.toLowerCase().trim();
    let result = props.patients;

    if (query) {
        result = result.filter(
            (patient) =>
                patient.name.toLowerCase().includes(query) ||
                (patient.phone && patient.phone.toLowerCase().includes(query))
        );
    }

    // Agora filtramos por recorrência, se um filtro estiver ativo
    if (selectedRecurrence.value !== "all") {
        result = result.filter(
            (patient) =>
                patient.settings &&
                patient.settings.recurrence === selectedRecurrence.value
        );
    }

    return result;
});

const filterOptions = [
    { value: "all", label: "Todos", icon: ViewListIcon },
    { value: "weekly", label: "Semanal", icon: ViewGridIcon },
    { value: "biweekly", label: "Quinzenal", icon: ClockIcon },
    { value: "monthly", label: "Mensal", icon: CalendarIcon },
    { value: "custom", label: "Única", icon: BookmarkIcon },
];
</script>

<template>
    <AuthenticatedLayout title="Pacientes">
        <template #header>
            <div class="max-w-2xl mx-auto gap-4 flex flex-row items-center justify-between">
                <h2 class="text-xl font-semibold leading-tight">Pacientes</h2>

                <div class="flex items-center justify-end gap-1.5">
                    <!-- <ShowTutorial :video-url="null" /> -->

                    <!-- <Button :href="route('patients.import.index')" :icon-only="true" size="base" variant="secondary" class="shadow-none gap-2 flex items-center" >
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
                        </svg>
                    </Button> -->

                    <Button :href="route('patients.create')" :icon-only="true" size="base" variant="primary"
                        class="items-center gap-2 max-w-xs">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5"
                            stroke="currentColor" class="size-5">
                            <path stroke-linecap="round" stroke-linejoin="round"
                                d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
                        </svg>
                    </Button>
                </div>
            </div>
        </template>

        <div class="fixed top-4 right-4 z-50 space-y-2">
            <NotificationCard
                v-for="notification in notifications"
                :key="notification.id"
                :notification="notification"
                @remove="removeNotification(notification.id)"
            />
        </div>

        <div class="max-w-2xl mx-auto">
            <div v-if="props.patients.length > 0" class="space-y-4">
                <div class="w-full flex items-center justify-between gap-2">
                    <div class="w-full">
                        <!-- Barra de pesquisa -->
                        <InputIconWrapper>
                            <template #icon>
                                <SearchIcon aria-hidden="true" class="size-4 dark:text-gray-400" />
                            </template>
                            <Input withIcon id="patient_search" v-model="searchQuery" type="text" shadow="none"
                                class="rounded-xl w-full bg-transparent dark:bg-transparent"
                                placeholder="Procure pelo nome" required />
                        </InputIconWrapper>
                    </div>

                    <!-- Button open filter -->
                    <button @click="showFilter = !showFilter" class="bg-transparent p-3 px-4 rounded-xl border border-gray-300 dark:border-gray-700 hover:bg-gray-200 
                dark:hover:bg-dark-eval-1 transition duration-300">
                        <FilterIcon v-if="!showFilter" aria-hidden="true"
                            class="size-5 text-gray-600 dark:text-gray-400" />
                        <XIcon v-else aria-hidden="true" class="size-4 text-gray-600 dark:text-gray-400" />
                    </button>
                </div>

                <!--filtro de pacientes-->
                <FilterButtons v-show="showFilter" :options="filterOptions" v-model="selectedRecurrence" />

                <div v-if="searchQuery">
                    <p class="text-sm text-gray-600 dark:text-gray-400">
                        Resultados com
                        <span class="text-indigo-600 font-semibold dark:text-indigo-400">"{{ searchQuery }}"</span>
                        <span v-if="selectedRecurrence !== 'all'">
                            em recorrência:
                            <span class="text-indigo-600 font-semibold dark:text-indigo-400">
                                {{filterOptions.find((option) => option.value === selectedRecurrence)?.label}}
                            </span>
                        </span>
                    </p>
                </div>

                <p v-if="selectedRecurrence !== 'all' && !searchQuery" class="text-sm text-gray-600 dark:text-gray-400">
                    Filtrando por recorrência:
                    <span class="text-indigo-600 font-semibold dark:text-indigo-400">
                        {{filterOptions.find((option) => option.value === selectedRecurrence)?.label}}
                    </span>
                </p>

                <div v-if="filteredPatients.length > 0" class="space-y-3">
                    <PatientList :patients="filteredPatients" />
                </div>

                <div v-else>
                    <p class="w-full text-center text-gray-500">
                        <!-- Não consegui encontrar alguém com "{{ searchQuery }}"... -->
                        Não encontramos nenhum paciente...
                    </p>
                </div>
            </div>

            <div v-else>
                <div class="w-full space-y-4 flex flex-col items-center p-3 
                overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1">
                    <p class="text-center text-gray-600 dark:text-gray-400">
                        Você ainda não adicionou um paciente. Clique no botão acima para
                        fazer isso!
                    </p>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
