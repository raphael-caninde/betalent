<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import { auth } from "@/Composables/index.js";
import { computed } from 'vue'
import { usePage } from '@inertiajs/vue3'

const page = usePage()

const hoursSavedWithAuraPerWeek = computed(() => {
    return page.props.hours_saved_with_aura_per_week;
})

const costSavePerWeek = computed(() => {
    if(page.props.cost_save_per_week){
        let decimal = page.props.cost_save_per_week.split(',')[1];
        let integer = page.props.cost_save_per_week.split(',')[0];
        
        let float = parseFloat(`${integer}.${decimal}`);
        return float.toFixed(2).replace('.', ',');
    }
    
    return 0;
})

function hourSanitizer(hours){
    // Converte numeros decimais para horas e minutos
    let hoursFloored = Math.floor(hours);
    let minutes = Math.round((hours - Math.floor(hours)) * 60);
    return `${hoursFloored}h ${minutes}m`;
}

const months = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
];

const date = new Date();
const day = date.getDate();
const month = date.getMonth();

const monthName = months[month];

function greeting() {
    const now = new Date();
    const hour = now.getHours();

    if (hour >= 6 && hour < 12) {
        return "Bom dia,";
    } else if (hour >= 12 && hour < 18) {
        return "Boa tarde,";
    } else if (hour >= 18 && hour < 22) {
        return "Boa noite,";
    } else {
        return "Boa madrugada,";
    }
}
</script>

<template>
<AuthenticatedLayout title="Dashboard">
    <template #header>
        <div class="flex flex-row max-w-6xl mx-auto items-center justify-between">
            <div class="flex items-center justify-center">
                <p class="text-base md:text-lg mr-2 text-gray-600 dark:text-gray-400 ">
                    {{ greeting() }}&nbsp;<span>{{ auth.user.name.split(" ")[0] }}</span>!
                </p>
                <div>
                    <picture v-show="greeting() === 'Boa tarde,'">
                        <source srcset="https://fonts.gstatic.com/s/e/notoemoji/latest/1f31e/512.webp" type="image/webp">
                        <img src="https://fonts.gstatic.com/s/e/notoemoji/latest/1f31e/512.gif" alt="🌞" width="32" height="32">
                    </picture>
                    <picture v-show="greeting() === 'Boa noite,'">
                        <source srcset="https://fonts.gstatic.com/s/e/notoemoji/latest/1f31b/512.webp" type="image/webp">
                        <img src="https://fonts.gstatic.com/s/e/notoemoji/latest/1f31b/512.gif" alt="🌛" width="32" height="32">
                    </picture>
                    <picture v-show="greeting() === 'Bom dia,'">
                        <source srcset="https://fonts.gstatic.com/s/e/notoemoji/latest/1f31e/512.webp" type="image/webp">
                        <img src="https://fonts.gstatic.com/s/e/notoemoji/latest/1f31e/512.gif" alt="🌞" width="32" height="32">
                    </picture>
                    <picture v-show="greeting() === 'Boa madrugada,'">
                        <source srcset="https://fonts.gstatic.com/s/e/notoemoji/latest/1f31b/512.webp" type="image/webp">
                        <img src="https://fonts.gstatic.com/s/e/notoemoji/latest/1f31b/512.gif" alt="🌛" width="32" height="32">
                    </picture>
                </div>
            </div>

            <div class="collapse md:visible">
                <p class="text-base md:text-lg text-gray-600 dark:text-gray-400 text-center">
                    <span class="font-bold">{{ day }} de {{ monthName }}.</span>
                </p>
            </div>
        </div>
    </template>
    <div class="flex flex-col max-w-6xl mx-auto">
        <div class="space-y-4">

            <div class="space-y-2">
                <div class="space-y-5 p-5 overflow-hidden bg-white rounded-2xl shadow-md dark:bg-dark-eval-1">
                    <p class="text-base text-gray-600 dark:text-gray-400">
                        Esse é o tempo que você está economizando com a Aura todas as semanas:
                    </p>

                    <p class="break-keep text-5xl sm:text-6xl text-indigo-600 w-full text-center">
                        {{ hourSanitizer(hoursSavedWithAuraPerWeek)}}

                        <span class="text-2xl sm:text-4xl text-gray-500">/ R$ {{ costSavePerWeek }}</span>
                    </p>

                    <p class="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                        *  Isso equivale a uma economia de R$ {{ costSavePerWeek }} todas as semanas (com base no valor que você cobra por sessão).
                    </p>
                </div>
            </div>
        </div>
    </div>
</AuthenticatedLayout>
</template>
