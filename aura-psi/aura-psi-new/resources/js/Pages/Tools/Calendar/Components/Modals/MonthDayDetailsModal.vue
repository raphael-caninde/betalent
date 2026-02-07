<script setup>
import Button from '@/Components/Button.vue';
import Modal from '@/Components/Modal.vue';
import { CalendarIcon, XIcon } from '@heroicons/vue/outline';
import { useModalManager } from '../../Composables/modalManager';
import { watch } from 'vue';
import { ref } from 'vue';
import { onBeforeUnmount } from 'vue';
import LiteEventStatusBadge from '../Badges/LiteEventStatusBadge.vue';

const props = defineProps({
    show: {
        type: Boolean,
        default: false
    },
});

const { modalData, openModal } = useModalManager();
const selectedDay = ref(null);
const dayEvents = ref([]);
const emit = defineEmits(["close"]);

function formatEventType(type){
    return type.charAt(0).toUpperCase() + type.slice(1).toLowerCase();
}

function dateFormatter(rawDate){
    // Retornar uma string em um formato do tipo: "Terça, 14/10/2025"
    const date = new Date(rawDate);
    
    const day = date.toLocaleString('pt-BR', { weekday: 'long' }).split('-')[0];
    const dayUpper = day.charAt(0).toUpperCase() + day.slice(1);
    
    const dayNumber = date.toLocaleString('pt-BR', { day: 'numeric' });    
    const month = date.toLocaleString('pt-BR', { month: 'long' });
    const year = date.toLocaleString('pt-BR', { year: 'numeric' });
    
    return `${dayUpper}, ${dayNumber} de ${month} de ${year}`
}

watch(() => modalData.events, (newEvents) => {
    selectedDay.value = dateFormatter(modalData.date);
    dayEvents.value = newEvents
});

// --- LÓGICA DE AÇÕES ---
const closeModal = () => emit("close");

onBeforeUnmount(() => {
    closeModal();
})
</script>

<template>
    <Modal :show="show" @close="closeModal" maxWidth="xl">
        <div class="p-6 space-y-4">
            <div class="flex items-center justify-between">
                <div class="flex flex-row items-center justify-start gap-4">
                    <div
                        class="border border-gray-200 dark:border-gray-600 flex-shrink-0 flex items-center justify-center h-14 w-14 rounded-xl bg-gray-100 dark:bg-gray-500/20">
                        <CalendarIcon class="size-6 text-gray-600 dark:text-white" aria-hidden="true" />
                    </div>
                    <div class="w-auto flex flex-col items-start space-y-1">
                        <h1 class="w-auto text-xl font-semibold text-gray-900 dark:text-white">
                            {{ selectedDay }}
                        </h1>
                        <span class="text-sm text-gray-600 dark:text-gray-400">
                            Abaixo estão as sessões que você agendou nesse dia
                        </span>
                    </div>
                </div>
                <Button @click="closeModal" :icon-only="true" variant="secondary" class="shadow-none">
                    <XIcon class="size-5" />
                </Button>
            </div>

            <div class="border-b border-gray-200 dark:border-gray-700"></div>

            <div class="flex flex-col space-y-2">
                <div v-for="event in dayEvents" :key="event.id" @click="openModal('eventDetail', { event })"
                class="w-full bg-white dark:bg-dark-eval-3 p-3 rounded-xl border border-gray-200 dark:border-gray-700 
                hover:cursor-pointer hover:bg-gray-100 dark:hover:bg-dark-eval-3 transition duration-300">
                    <div class="flex flex-row items-center justify-start gap-4">
                        <div class="flex size-10 items-center justify-center rounded-lg bg-indigo-100 dark:bg-indigo-500/10">
                            <CalendarIcon class="size-5 text-indigo-600 dark:text-indigo-400" />
                        </div>
                        <div class="w-full flex flex-col items-start space-y-1">
                            <div class="w-full flex flex-row items-center justify-between">
                                <h1 class="w-auto text-sm text-gray-900 dark:text-white">
                                    <span class="font-semibold">{{ event.title }}</span>, às {{ event.time.slice(0, 5) }}
                                </h1>

                                <LiteEventStatusBadge class="w-auto" :event="event" />
                            </div>
                            <span class="text-xs text-gray-600 dark:text-gray-400">
                                {{ event.description ?? formatEventType(event.type) }}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </Modal>
</template>