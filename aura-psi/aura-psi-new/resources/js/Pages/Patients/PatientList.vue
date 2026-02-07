<script setup>
import { Link, router } from "@inertiajs/vue3";
import { computed, ref } from "vue";

const props = defineProps({
    patients: {
        type: Array,
        default: () => [],
    },
});

const openSections = ref({});

const groupedPatients = computed(() => {
    const sorted = [...props.patients].sort((a, b) =>
        a.name.localeCompare(b.name, "pt-BR")
    );

    const grouped = {};
    sorted.forEach((patient) => {
        const firstLetter = patient.name.charAt(0).toUpperCase();
        if (!grouped[firstLetter]) {
            grouped[firstLetter] = [];
            openSections.value[firstLetter] = true;
        }
        grouped[firstLetter].push(patient);
    });

    return Object.keys(grouped)
        .sort()
        .map((letter) => ({
            letter,
            patients: grouped[letter],
        }));
});

function toggleSection(letter) {
    openSections.value[letter] = !openSections.value[letter];
}

function getInitials(name) {
    return name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
}

function getRandomColor(name) {
    const colors = [
        "bg-blue-500",
        "bg-emerald-500",
        "bg-violet-500",
        "bg-amber-500",
        "bg-rose-500",
        "bg-cyan-500",
    ];

    const index = name
        .split("")
        .reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
}

function formattedCreatedAt(date) {
    const parsedDate = new Date(date);
    const now = new Date();

    // Calcula a diferença em milissegundos
    const diffInMs = now - parsedDate;
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
    const diffInMonths = Math.floor(diffInDays / 30);
    const diffInYears = Math.floor(diffInDays / 365);

    // Lógica para exibir o tempo apropriado
    if (diffInMinutes < 60) {
        return `Adicionado(a) há ${diffInMinutes} minuto${
            diffInMinutes > 1 ? "s" : ""
        }`;
    } else if (diffInHours < 24) {
        return `Adicionado(a) há ${diffInHours} hora${
            diffInHours > 1 ? "s" : ""
        }`;
    } else if (diffInDays < 30) {
        return `Adicionado(a) há ${diffInDays} dia${diffInDays > 1 ? "s" : ""}`;
    } else if (diffInDays < 365) {
        return `Adicionado(a) há ${diffInMonths} mês${
            diffInMonths > 1 ? "es" : ""
        }`;
    } else {
        return `Adicionado(a) há ${diffInYears} ano${
            diffInYears > 1 ? "s" : ""
        }`;
    }
}

function seePatientSessions(patientId) {
    return router.get(route("patients.show", patientId));
}
</script>

<template>
    <div class="space-y-4">
        <div
            v-for="group in groupedPatients"
            :key="group.letter"
            class="space-y-2"
        >
            <!-- Accordion Header -->
            <button
                @click="toggleSection(group.letter)"
                class="flex items-center justify-between w-full p-4 transition-colors bg-gray-100 rounded-xl dark:bg-dark-eval-2 hover:bg-gray-200 dark:hover:bg-dark-eval-3"
            >
                <div class="flex items-center gap-3">
                    <div
                        class="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600"
                    >
                        <span class="text-lg font-bold text-white">{{
                            group.letter
                        }}</span>
                    </div>
                    <span class="font-semibold text-gray-900 dark:text-white">
                        {{ group.patients.length }} paciente{{
                            group.patients.length !== 1 ? "s" : ""
                        }}
                    </span>
                </div>
                <svg
                    :class="[
                        'w-5 h-5 text-gray-600 dark:text-gray-400 transition-transform',
                        { 'rotate-180': openSections[group.letter] },
                    ]"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M19 9l-7 7-7-7"
                    />
                </svg>
            </button>

            <!-- Accordion Content -->
            <div v-show="openSections[group.letter]" class="pl-2 space-y-3">
                <div
                    v-for="patient in group.patients"
                    :key="patient.id"
                    class="relative overflow-hidden transition-all duration-300 bg-white shadow-md cursor-pointer group rounded-2xl hover:shadow-none hover:bg-gray-200 dark:bg-dark-eval-1 dark:hover:bg-dark-eval-2"
                    @click="seePatientSessions(patient.id)"
                >
                    <div class="p-4">
                        <!-- Cabeçalho -->
                        <div class="flex items-center justify-between">
                            <div class="flex items-center gap-3">
                                <!-- Avatar -->
                                <div class="relative shrink-0">
                                    <div
                                        :class="[
                                            'w-12 h-12 rounded-xl flex items-center justify-center text-base font-bold text-white',
                                            getRandomColor(patient.name),
                                        ]"
                                    >
                                        {{ getInitials(patient.name) }}
                                    </div>
                                </div>

                                <div class="flex flex-col">
                                    <h3
                                        class="font-semibold text-gray-900 dark:text-white"
                                    >
                                        {{ patient.name }}
                                    </h3>

                                    <div
                                        class="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400"
                                    >
                                        {{
                                            formattedCreatedAt(
                                                patient.created_at
                                            )
                                        }}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>
