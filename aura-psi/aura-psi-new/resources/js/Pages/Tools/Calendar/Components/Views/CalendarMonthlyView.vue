<script setup>
import { defineProps, ref, watch, computed } from 'vue'
import { weekdays } from '../../Utils/calendarDateUtils'

import { useEventManagement } from '../../Composables/eventManager'
import { useDragAndDrop } from '../../Composables/dragAndDrop'
import { useModalManager } from '../../Composables/modalManager'
import { useCalendarStore } from '../../Stores/calendarStore'
import MonthDayDetailsModal from '../Modals/MonthDayDetailsModal.vue'

/**
 * Props que controlam grid e lógica de seleção
 */
const props = defineProps({
    isMobile: { type: Boolean, required: true },
    calendarDays: { type: Array, required: true },
    isToday: { type: Function, required: true },
    getEventClass: { type: Function, required: true },
})

const { rescheduleEvent } = useEventManagement()
const { openModal, closeModal, isModalOpen } = useModalManager()
const { setViewingMonth } = useCalendarStore()
const {
    dragOverDay,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
    handleDrop
} = useDragAndDrop(rescheduleEvent)

// Estado e lógica para a versão mobile (agenda do dia expandida)
const selectedDay = ref(null)
const SCHEDULE_START_HOUR = 6
const SCHEDULE_END_HOUR = 22

const handleMobileDayClick = (day) => {
    if (selectedDay.value?.date === day.date && selectedDay.value?.month === day.month) {
        selectedDay.value = null
    } else {
        selectedDay.value = day
    }
}

// Reseta o dia selecionado ao trocar de mês e atualiza o store
watch(() => props.calendarDays[15]?.month, (newMonth) => {
    selectedDay.value = null

    // Atualiza o mês visualizado no store
    if (props.calendarDays[15]) {
        const currentViewingDate = new Date(
            props.calendarDays[15].year,
            props.calendarDays[15].month,
            1
        )
        setViewingMonth(currentViewingDate)
    }
})

// Gera a lista de horários do dia selecionado (mobile)
const daySchedule = computed(() => {
    if (!selectedDay.value) return []
    const schedule = []
    const eventsMap = new Map(selectedDay.value.events.map(event => [event.time, event]))
    for (let hour = SCHEDULE_START_HOUR; hour < SCHEDULE_END_HOUR; hour++) {
        const timeSlot = `${String(hour).padStart(2, '0')}:00`
        const event = eventsMap.get(timeSlot)
        schedule.push({
            time: timeSlot,
            status: event ? 'occupied' : 'available',
            event: event || null,
        })
    }
    return schedule
})

// Só permite criar evento em dias vazios (desktop)
function handleDayClick(day) {
    if (day.events.length === 0) {
        return openModal('createEvent', { date: new Date(day.year, day.month, day.date) })
    }

    return openModal('monthDayDetails', { 
        date: new Date(day.year, day.month, day.date),
        events: day.events
    })
}
</script>

<template>
    <!-- Desktop grid -->
    <template v-if="!isMobile">
        <MonthDayDetailsModal :show="isModalOpen('monthDayDetails')" @close="closeModal('monthDayDetails')" />

        <div class="grid grid-cols-7 gap-1 mb-2">
            <div v-for="day in weekdays" :key="day"
                class="p-3 text-center font-semibold text-gray-600 bg-gray-50 dark:bg-dark-eval-3 dark:text-gray-400 rounded-xl">
                {{ day }}
            </div>
        </div>

        <div class="grid grid-cols-7 gap-1 bg-gray-100 dark:bg-dark-eval-3 rounded-xl p-1">

            <div v-for="day in calendarDays" :key="`${day.date}-${day.month}`"
            class="min-h-[120px] p-2 bg-white dark:bg-dark-eval-1 rounded-xl cursor-pointer transition-all duration-200 hover:bg-gray-100 hover:dark:bg-dark-eval-3 drop-zone"
            :class="{
                'bg-gray-50 text-gray-400 dark:bg-dark-eval-2 dark:text-gray-600': day.month !== props.calendarDays[15].month,
                'bg-indigo-50 border-2 border-indigo-200 dark:border-indigo-700': isToday(day.date, day.month, day.year),
                'bg-indigo-100 border-2 border-indigo-500 ring-2 ring-indigo-300 dark:bg-indigo-900/50 dark:border-indigo-700': dragOverDay === `${day.year}-${day.month}-${day.date}`,
            }" @click="handleDayClick(day)" @dragover.prevent="handleDragOver($event, day)"
            @dragleave="handleDragLeave" @drop="handleDrop($event, day)">
            
                <div class="font-semibold text-xs mb-1">{{ day.date }}</div>

                <div class="space-y-1">
                    <div v-for="event in day.events.slice(0, 3)" :key="event.id"
                        class="p-1 rounded text-xs font-medium transition-all duration-200 hover:shadow-sm draggable-event"
                        :class="getEventClass(event.status)" :draggable="true" role="button"
                        @dragstart="handleDragStart($event, event)" @dragend="handleDragEnd"
                        @click.stop="openModal('eventDetail', { event })">
                        <div class="truncate">{{ event.title }}</div>
                    </div>

                    <div v-if="day.events.length > 3" class="text-xs text-gray-500 dark:text-gray-400 text-center">
                        +{{ day.events.length - 3 }} mais
                    </div>
                </div>
            </div>
        </div>
    </template>

    <!-- Mobile agenda -->
    <template v-else>
        <div class="grid grid-cols-7 gap-1 mb-2">
            <div v-for="day in weekdays" :key="day"
                class="text-center font-semibold text-gray-500 dark:text-gray-400 text-sm">
                {{ day.substring(0, 3) }}
            </div>
        </div>

        <div class="grid grid-cols-7 gap-1 bg-gray-100 dark:bg-dark-eval-3 rounded-xl p-1">
            <div v-for="day in calendarDays" :key="`${day.date}-${day.month}`"
                class="relative h-12 flex items-center justify-center bg-white dark:bg-dark-eval-1 rounded-xl cursor-pointer transition-colors duration-200"
                :class="{
                    'text-gray-400 dark:text-gray-600': day.month !== props.calendarDays[15].month,
                    'font-bold text-indigo-600 dark:text-indigo-400': isToday(day.date, day.month, day.year),
                    'bg-indigo-100 dark:bg-indigo-900/50 ring-2 ring-indigo-300': selectedDay && selectedDay.date === day.date && selectedDay.month === day.month,
                }" @click="handleMobileDayClick(day)">

                <span class="text-sm">{{ day.date }}</span>

                <div v-if="day.events.length > 0" class="absolute bottom-1.5 w-1.5 h-1.5 bg-indigo-500 rounded-full"></div>
            </div>
        </div>

        <!-- <div v-if="selectedDay" class="mt-4 p-4 bg-white dark:bg-dark-eval-1 rounded-xl shadow-md">
            <h3 class="font-bold text-lg mb-4 text-gray-800 dark:text-gray-200 border-b pb-2 dark:border-gray-600">
                Agenda do dia {{ selectedDay.date }}/{{ selectedDay.month + 1 }}
            </h3>
            <div class="space-y-2">
                <div v-for="slot in daySchedule" :key="slot.time">
                    <MonthDayDetailsModal :show="isModalOpen('monthDayDetails')" @close="closeModal('monthDayDetails')" />

                    <div v-if="slot.status === 'occupied'"
                        class="flex items-center space-x-4 p-2 rounded-lg cursor-pointer"
                        :class="getEventClass(slot.event.status)"
                        @click="openModal('eventDetail', { event: slot.event })">
                        <span class="font-semibold text-sm w-12">{{ slot.time }}</span>
                        <div class="flex-grow font-medium truncate">{{ slot.event.title }}</div>
                        <span class="text-xs font-bold uppercase opacity-80">Ocupado</span>
                    </div>
                    <div v-else
                        @click="openModal('createEvent', { date: new Date(selectedDay.year, selectedDay.month, selectedDay.date), hour: slot.time })"
                        class="flex items-center space-x-4 p-2 rounded-lg bg-gray-50 dark:bg-dark-eval-2 border border-dashed border-gray-300 dark:border-gray-600 cursor-pointer">
                        <span class="font-semibold text-sm w-12 text-gray-700 dark:text-gray-300">{{ slot.time }}</span>
                        <div class="flex-grow text-sm text-gray-500 dark:text-gray-400">Horário disponível</div>
                        <span class="text-xs font-bold uppercase text-green-600 dark:text-green-500">Disponível</span>
                    </div>
                </div>
            </div>
        </div> -->
    </template>
</template>
