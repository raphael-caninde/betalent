<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue'
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import MonthEventsList from './Components/MonthEventsList.vue';

const props = defineProps({
    month: {
        type: String,
        default: '',
    },
    year: {
        type: String,
        default: ''
    },
    events: {
        type: Object,
        default: () => ({}),
    },
});

function getMonthBrlFormat(monthIndex){
    return new Date(2000, monthIndex - 1, 1).toLocaleString('pt-BR', { month: 'long' })
        .replace(/^\w/, c => c.toUpperCase());
}
</script>

<template>
    <AuthenticatedLayout title="Sessões">
        <template #header>
            <div class="max-w-2xl mx-auto space-y-4">
                <RedirectBackButton type="left" :outline="false" :route="route('tool.calendar.events.all')" />
              
                <div class="w-full">
                    <h2 class="text-xl font-semibold leading-tight">
                        Sessões de {{ getMonthBrlFormat(month) }}, {{ year }}
                    </h2>
                    <p class="text-gray-600 dark:text-gray-400 text-sm mt-2">Você teve um total de {{ Object.values(events).length }} sessões neste mês.</p>
                </div>
            </div>
        </template>

        <div class="max-w-2xl mx-auto">
            <MonthEventsList :events="events" />
        </div>
    </AuthenticatedLayout>
</template>
