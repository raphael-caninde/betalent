<script setup>
import { computed, ref } from 'vue';
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import { SearchIcon } from '@heroicons/vue/outline';
import { Link, router } from '@inertiajs/vue3';

const props = defineProps({
    packages: {
        type: Array,
        default: [],
    },
    useSearch: {
        type: Boolean,
        default: true
    },
    listOrder: {
        type: String,
        default: 'asc'
    }
});

const searchTerm = ref("");

const filteredPackages = computed(() => {
    // 1. Filtrar pacotes
    const lowerCaseSearchTerm = searchTerm.value.toLowerCase();
    const filtered = props.packages.filter(pack => {
        const matchesTitle = pack.title.toLowerCase().includes(lowerCaseSearchTerm);
        const packYear = pack.payment_date.split('-')[0]; // Extrai o ano diretamente
        const matchesYear = packYear.toLowerCase().includes(lowerCaseSearchTerm);
        return matchesTitle || matchesYear;
    });

    // 2. Agrupar por ano
    const yearGroups = filtered.reduce((groups, pack) => {
        const year = pack.payment_date.split('-')[0];
        if (!groups[year]) {
            groups[year] = {
                year: parseInt(year, 10),
                packages: []
            };
        }
        groups[year].packages.push(pack);
        return groups;
    }, {});

    // 3. Ordenar anos
    const sortedYears = Object.values(yearGroups).sort((a, b) => {
        return props.listOrder === 'asc' ? a.year - b.year : b.year - a.year;
    });

    // 4. Ordenar pacotes dentro de cada ano
    sortedYears.forEach(group => {
        group.packages.sort((a, b) => {
            const dateA = new Date(a.date);
            const dateB = new Date(b.date);
            return props.listOrder === 'asc' ? dateA - dateB : dateB - dateA;
        });
    });

    return sortedYears;
});

function seePackage(pack){
    router.get(route('package.show', {package: pack}))
}
</script>

<template>
    <div class="space-y-4">
        <div v-if="props.useSearch" class="space-y-4">
            <InputIconWrapper>
                <template #icon>
                    <SearchIcon aria-hidden="true" class="w-5 h-5 text-gray-400" />
                </template>
                <Input withIcon v-model="searchTerm" type="text" placeholder="Pesquise por nome ou ano" class="rounded-xl block w-full bg-transparent dark:bg-transparent" />
            </InputIconWrapper>

            <div v-if="searchTerm">
                <p class="text-sm text-gray-600 dark:text-gray-400">
                    Resultados com <span class="text-indigo-600 font-semibold">"{{ searchTerm }}"</span>
                </p>
            </div>
        </div>

        <div v-if="filteredPackages.length > 0">
            <!-- Grupos por ano -->
            <div v-for="group in filteredPackages" :key="group.year" class="space-y-3">
                <h3 class="text-gray-700 dark:text-gray-400">
                    {{ group.year }}
                </h3>

                <!-- Pacotes do grupo -->
                <div v-for="pack in group.packages" :key="pack.id" @click="seePackage(pack)"
                class="group bg-white dark:bg-dark-eval-1 rounded-2xl p-4 hover:shadow-none dark:hover:bg-dark-eval-2 cursor-pointer shadow-md transition-all duration-300">
                    <div class="flex items-start justify-between">
                        <div>
                            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                                {{ pack.title }}
                            </h3>
                            <p class="mt-1 text-sm text-gray-500 dark:text-gray-400">
                                {{ pack.description }}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div v-else>
            <p class="w-full text-center text-gray-500">
                Nenhum pacote encontrado.
            </p>
        </div>
    </div>
</template>
