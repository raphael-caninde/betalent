<script setup>
import Button from '@/Components/Button.vue';
import { PlusIcon } from '@heroicons/vue/outline';
import { defineProps, computed } from 'vue';
import LiteEventStatusBadge from '../Badges/LiteEventStatusBadge.vue';
import { useModalManager } from '../../Composables/modalManager';
import { watch } from 'vue';

const { openModal, modalData } = useModalManager();

const props = defineProps({
    events: {
        type: Array,
        required: true,
    },
    currentDate: {
        type: Date,
        required: true
    },
    timeSlots: {
        type: Array,
        required: true
    },
});

// Usar computed para reagir diretamente às mudanças nas props
const eventsForSelectedDay = computed(() => {
    if (!props.currentDate) return [];
    const selectedDateString = props.currentDate.toISOString().split('T')[0];
    return props.events.filter(event => event.date === selectedDateString);
});

const eventCount = computed(() => {
    return eventsForSelectedDay.value.length;
});

// --- ALTERAÇÃO 1: Renomear o evento emitido ---
const emit = defineEmits(['createEvent', 'changeEventStatus']);

function handleCreateEvent() {
    emit('createEvent');
}

// --- ALTERAÇÃO 2: Ajustar a função de handler ---
function handleChangeStatus(event) {
    // Lógica de toggle: se estiver 'done', volta para 'pending'. Senão, vira 'done'.
    const newStatus = event.status === 'done' ? 'pending' : 'done';

    // Emite o evento com a nova estrutura de payload
    emit('changeEventStatus', { event, to: newStatus });
}
</script>

<template>
    <div class="p-2 bg-white dark:bg-dark-eval-1 rounded-xl space-y-6">
        <div class="space-y-1">
            <p v-if="eventCount > 0" class="text-sm text-gray-500 dark:text-gray-400">
                {{ eventCount > 1 ? eventCount + ' agendamentos' : eventCount + ' agendamento' }} hoje.
            </p>
            <p v-else class="w-full text-center text-sm text-gray-500 dark:text-gray-400">
                Nada agendado pra esta data...
            </p>
        </div>

        <div class="mb-4"
            :class="{ 'hidden': eventsForSelectedDay.length == 0, 'items-center': eventsForSelectedDay.length > 0 }">
            <div v-for="event in eventsForSelectedDay" :key="event.id" @click="openModal('eventDetail', { event })"
                class="px-4 py-3 hover:bg-gray-100 transition duration-300 border-t border-gray-200 dark:border-dark-eval-2 hover:cursor-pointer">
                <div class="w-full flex items-center justify-between p-2 rounded-md">
                    <div class="w-full flex items-center gap-6">
                        <button v-if="event.status !== 'patient_absent'" @click.stop="handleChangeStatus(event)"
                            class="flex-shrink-0 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors duration-200"
                            :class="{
                                'border-gray-300 dark:border-gray-600': event.status !== 'done',
                                'bg-aura_blue-main border-aura_blue-main': event.status === 'done',
                                'bg-red-500 border-red-500': event.status === 'canceled'
                            }">
                            <svg v-if="event.status === 'done'" class="w-3 h-3 text-white" fill="none"
                                stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="3"
                                    d="M5 13l4 4L19 7"></path>
                            </svg>
                        </button>

                        <div class="w-full sm:w-auto flex flex-col gap-1 transition-opacity duration-300">
                            <div class="w-full sm:w-auto flex flex-col gap-1">
                                <div class="w-full sm:w-auto text-base font-semibold text-gray-900 dark:text-gray-100 transition-all"
                                    :class="{ 'opacity-50 line-through': event.status === 'done' || event.status === 'canceled' || event.status === 'patient_absent' }">
                                    {{ event.time.slice(0, 5) }} - {{ event.title }}
                                </div>
                                <LiteEventStatusBadge class="w-full" :event="event" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div v-if="eventsForSelectedDay.length > 1" class="border-b border-gray-200 dark:border-dark-eval-2"></div>
        </div>

        <Button v-if="eventCount > 0" @click="handleCreateEvent"
            class="w-full py-3 gap-2 p-2 items-center mt-6 shadow-none flex items-center justify-center"
            variant="secondary">
            <PlusIcon class="size-4" />
            Agendar sessão
        </Button>
    </div>
</template>