<script setup>
import { defineProps, computed } from "vue";
import { weekdays } from "../../Utils/calendarDateUtils";
import { useEventManagement } from "../../Composables/eventManager";
import { useDragAndDrop } from "../../Composables/dragAndDrop";
import { useModalManager } from "../../Composables/modalManager";

const props = defineProps({
    isMobile: { type: Boolean, required: true },
    weekDays: { type: Array, required: true },
    events: { type: Array, required: true },
    timeSlots: { type: Array, required: true },
    isToday: { type: Function, required: true },
    getEventClass: { type: Function, required: true },
});

const { rescheduleEvent } = useEventManagement();
const { openModal } = useModalManager();
const {
    dragOverSlot,
    dragOverSlots,
    handleDragStart,
    handleDragEnd,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    dragOverDay,
    handleEventMouseEnter,
    handleEventMouseLeave,
    hoveredEvent,
    hoveredSlots,
} = useDragAndDrop(rescheduleEvent);

const toMinutes = (hhmm) => {
    const [h, m] = hhmm.split(":").map(Number);
    return h * 60 + m;
};
const pad = (n) => String(n).padStart(2, "0");
const addMinutes = (hhmm, add) => {
    const total = toMinutes(hhmm) + add;
    const h = Math.floor(total / 60);
    const m = total % 60;
    return `${pad(h)}:${pad(m)}`;
};

const displaySlots = computed(() =>
    props.timeSlots.filter((t) => t.endsWith(":00") || t.endsWith(":30"))
);

const eventsByDate = computed(() => {
    const map = new Map();
    for (const event of props.events) {
        if (!map.has(event.date)) map.set(event.date, []);
        map.get(event.date).push(event);
    }
    return map;
});

// Detecta se dois eventos se sobrepõem
const eventsOverlap = (event1, event2) => {
    const start1 = toMinutes(event1.time.slice(0, 5));
    const end1 = start1 + (event1.duration || 50);
    const start2 = toMinutes(event2.time.slice(0, 5));
    const end2 = start2 + (event2.duration || 50);

    return start1 < end2 && start2 < end1;
};

// Calcula colunas para eventos que se sobrepõem
const calculateEventColumns = (events) => {
    const columns = [];

    events.forEach((event) => {
        // Encontra a primeira coluna disponível
        let columnIndex = 0;
        while (true) {
            const columnEvents = columns[columnIndex] || [];
            const hasOverlap = columnEvents.some((e) => eventsOverlap(e, event));

            if (!hasOverlap) {
                if (!columns[columnIndex]) columns[columnIndex] = [];
                columns[columnIndex].push(event);
                event._columnIndex = columnIndex;
                break;
            }
            columnIndex++;
        }
    });

    // Calcula o número total de colunas para cada evento
    events.forEach((event) => {
        const start = toMinutes(event.time.slice(0, 5));
        const end = start + (event.duration || 50);

        // Conta quantas colunas existem no mesmo período
        let maxColumns = 1;
        events.forEach((otherEvent) => {
            if (eventsOverlap(event, otherEvent)) {
                maxColumns = Math.max(maxColumns, otherEvent._columnIndex + 1);
            }
        });

        event._totalColumns = maxColumns;
    });

    return events;
};

// Eventos que COMEÇAM dentro do bloco de 30 min com informações de coluna
const getEventsStartingInBlock = (day, blockStartHHMM) => {
    const dayKey = `${day.year}-${pad(day.month + 1)}-${pad(day.date)}`;
    const dayEvents = eventsByDate.value.get(dayKey) || [];
    const blockStart = toMinutes(blockStartHHMM);
    const blockEnd = blockStart + 30;

    const eventsInBlock = dayEvents.filter((ev) => {
        if (!ev.time) return false;
        const evStart = toMinutes(ev.time.slice(0, 5));
        return evStart >= blockStart && evStart < blockEnd;
    });

    // Calcula as colunas para eventos que se sobrepõem
    return calculateEventColumns(eventsInBlock);
};

const eventsOverlappingAt = (day, hhmm) => {
    const dayKey = `${day.year}-${pad(day.month + 1)}-${pad(day.date)}`;
    const dayEvents = eventsByDate.value.get(dayKey) || [];
    const t = toMinutes(hhmm);
    return dayEvents.filter((ev) => {
        if (!ev.time) return false;
        const start = toMinutes(ev.time.slice(0, 5));
        const end = start + (ev.duration || 50);
        return start <= t && end > t;
    });
};

const isSubSlotOccupied = (day, hhmm) => eventsOverlappingAt(day, hhmm).length > 0;

const activeHighlightSlots = computed(() => {
    return [...new Set([...dragOverSlots.value, ...hoveredSlots.value])];
});

const isSlotHighlighted = (day, timeSlot) => {
    const slotKey = `${day.year}-${day.month}-${day.date}-${timeSlot}`;
    return activeHighlightSlots.value.includes(slotKey);
};

const pxPerMinute = 64 / 30;
const getEventHeightPx = (duration) => `${duration * pxPerMinute}px`;
const getEventTopOffsetPx = (eventStartHHMM, blockStartHHMM) => {
    const delta = toMinutes(eventStartHHMM) - toMinutes(blockStartHHMM);
    return `${delta * pxPerMinute}px`;
};

// Calcula largura e posição horizontal baseado nas colunas
const getEventWidth = (event) => {
    // 90% para evento único, proporcional se houverem mais colunas
    if (!event._totalColumns || event._totalColumns === 1) return '95%';
    // Por exemplo, para 2 colunas → cada uma terá 45% (ou 42-44% se quiser mais gap)
    return `calc(${100 / event._totalColumns * 0.95}%)`;
};

const getEventLeftPosition = (event) => {
    // Para evento único: centraliza horizontalmente
    if (!event._totalColumns || event._totalColumns === 1) return '2.5%';

    // Para múltiplos: distribui de acordo com o número de colunas, centrando o conjunto de todos.
    const widthPercent = (100 / event._totalColumns) * 0.95; // mesma proporção da largura
    const totalWidth = widthPercent * event._totalColumns;
    const offset = (100 - totalWidth) / 2; // espaço vazio dividido por 2 para centralizar

    return `calc(${offset}% + ${event._columnIndex * widthPercent}%)`;
};

const getEventZIndex = () => 15;
</script>

<template>
    <div>
        <!-- Cabeçalho com dias da semana -->
        <div
            class="grid grid-cols-8 gap-1 p-3 sticky top-0 z-20 bg-white dark:bg-dark-eval-1 border-b border-gray-200 dark:border-dark-eval-3">
            <div class="p-3"></div>
            <div v-for="day in weekDays" :key="`header-${day.date}-${day.month}`" class="text-center">
                <div class="text-sm sm:text-lg text-gray-500 dark:text-gray-400">
                    {{
                        isMobile
                            ? weekdays[day.dayOfWeek][0]
                            : weekdays[day.dayOfWeek]
                    }}
                </div>
                <div class="text-sm sm:text-lg mt-1 rounded-full size-10 flex items-center justify-center mx-auto font-semibold"
                    :class="isToday(day.date, day.month, day.year)
                        ? 'text-aura_blue-main'
                        : 'text-gray-600 dark:text-gray-200'
                        ">
                    {{ day.date }}
                </div>
            </div>
        </div>

        <!-- Grade dos horários x dias -->
        <div class="bg-gray-50 dark:bg-dark-eval-2 rounded-xl overflow-hidden mt-4">
            <div class="grid grid-cols-8 gap-px bg-gray-200 dark:bg-dark-eval-3">
                <!-- Horários na lateral -->
                <div class="bg-gray-50 dark:bg-dark-eval-2">
                    <div v-for="slot in displaySlots" :key="slot"
                        class="h-16 flex items-center justify-center text-xs sm:text-sm text-gray-600 dark:text-gray-400 border-b border-gray-200 dark:border-dark-eval-1">
                        {{ slot }}
                    </div>
                </div>

                <!-- Dias -->
                <div v-for="day in weekDays" :key="`day-col-${day.date}-${day.month}`"
                    class="bg-white dark:bg-dark-eval-1 relative">
                    <!-- Cada bloco visual de 30 min -->
                    <div v-for="blockStart in displaySlots" :key="`${day.date}-${blockStart}`"
                        class="relative h-16 border-b cursor-pointer hover:bg-indigo-50 hover:dark:bg-dark-eval-3 border-gray-200 dark:border-dark-eval-3">
                        <!-- Subslot invisível 0..15 -->
                        <div class="absolute inset-x-0 top-0 h-1/2 drop-zone"
                            :class="{ 'bg-indigo-50 dark:bg-dark-eval-3': isSlotHighlighted(day, blockStart) }" @click="
                                !isSubSlotOccupied(day, blockStart) &&
                                openModal('createEvent', {
                                    date: new Date(
                                        day.year,
                                        day.month,
                                        day.date
                                    ),
                                    time: blockStart,
                                })
                                " @dragover.prevent="handleDragOver($event, day, blockStart)"
                            @dragleave="handleDragLeave()" @drop="handleDrop($event, day, blockStart)"></div>

                        <!-- Subslot invisível 15..30 -->
                        <div class="absolute inset-x-0 bottom-0 h-1/2 drop-zone"
                            :class="{ 'bg-indigo-50 dark:bg-dark-eval-3': isSlotHighlighted(day, addMinutes(blockStart, 15)) }"
                            @click="
                                !isSubSlotOccupied(day, addMinutes(blockStart, 15)) &&
                                openModal('createEvent', {
                                    date: new Date(
                                        day.year,
                                        day.month,
                                        day.date
                                    ),
                                    time: addMinutes(blockStart, 15),
                                })
                                " @dragover.prevent="handleDragOver($event, day, addMinutes(blockStart, 15))"
                            @dragleave="handleDragLeave()" @drop="handleDrop($event, day, addMinutes(blockStart, 15))">
                        </div>

                        <!-- Eventos que começam dentro deste bloco de 30 min -->
                        <div v-for="event in getEventsStartingInBlock(day, blockStart)" :key="event.id"
                            class="absolute p-2 rounded-lg text-xs font-medium cursor-grab transition-all duration-200 hover:shadow-lg draggable-event"
                            :class="getEventClass(event.status, true)" :style="{
                                height: getEventHeightPx(event.duration),
                                top: getEventTopOffsetPx(event.time.slice(0, 5), blockStart),
                                left: getEventLeftPosition(event),
                                width: getEventWidth(event),
                                zIndex: getEventZIndex(),
                            }" :draggable="true" role="button"
                            @dragover.prevent="handleDragOver($event, day, addMinutes(blockStart, 0))"
                            @drop="handleDrop($event, day, addMinutes(blockStart, 0))"
                            @mouseenter="handleEventMouseEnter(event, day)" @mouseleave="handleEventMouseLeave"
                            @dragstart="handleDragStart($event, event)" @dragend="handleDragEnd($event)"
                            @click.stop="openModal('eventDetail', { event })">
                            <div class="truncate font-semibold">
                                {{ event.title }}
                            </div>
                            <div v-if="!isMobile" class="text-xs opacity-75">
                                {{ event.time.slice(0, 5) }}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>