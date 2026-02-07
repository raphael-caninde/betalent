<script setup>
import { ref, computed, onMounted, onUnmounted } from "vue";
import { useCalendarStore } from "../Stores/calendarStore";
import { storeToRefs } from "pinia";

// --- ARQUITETURA MODULAR ---
import { useCalendarNavigation } from "../Composables/calendarNavigation";
import { useModalManager } from "../Composables/modalManager";
import { useEventManagement } from "../Composables/eventManager";
import { useNotifications } from "@/utils/notifications";

// --- COMPONENTES DE UI ---
import CalendarHeader from "../Components/CalendarHeader.vue";
import DailyView from "../Components/Views/CalendarDailyView.vue";
import WeeklyView from "../Components/Views/CalendarWeeklyView.vue";
import MonthlyView from "../Components/Views/CalendarMonthlyView.vue";
import CreateEventModal from "./Modals/CreateEventModal.vue";
import EventDetailsModal from "./Modals/EventDetailsModal.vue";
import EditEventModal from "./Modals/EditEventModal.vue";
import UpdateRecurringEventsModal from "../Components/Modals/UpdateRecurringEventsModal.vue";
import DeleteSingleEventModal from "../Components/Modals/DeleteSingleEventModal.vue";
import DeleteRecurringEventsModal from "../Components/Modals/DeleteRecurringEventsModal.vue";
import NotificationCard from "@/Components/NotificationCard.vue";

// --- UTILS DE APOIO ---
import {
    isToday,
    getStartOfWeek,
    thisDate,
    thisMonth,
    thisYear,
} from "../Utils/calendarDateUtils";

// --- CONFIGURAÇÃO CENTRAL ---
const store = useCalendarStore();
// Utiliza storeToRefs para manter a reatividade do estado e getters.
const { events, currentDate, currentView, weekDays, calendarDays } =
    storeToRefs(store);

// Consome a API final dos composables
const { currentPeriodTitle, previousPeriod, nextPeriod, goToToday } =
    useCalendarNavigation();
const { modalData, openModal, closeModal, closeAllModals, isModalOpen } =
    useModalManager();
// A função updateRecurringEvent foi adicionada de volta ao composable para esta integração.
const {
    createEvent,
    changeEventStatus,
    eventUpdator,
    updateRecurringEvent,
    deleteEvent,
    requestDeletion,
    isLoading,
} = useEventManagement();
const { notifications, removeNotification } = useNotifications();

// Função personalizada para lidar com exclusão
const handleEventDeletion = (option) => {
    deleteEvent(option);
    closeAllModals(); // Fecha todos os modais quando o evento é excluído
};

// Função para determinar qual modal de exclusão abrir
const handleEventDelete = (event) => {
    const isSeries =
        event.recurrence_id ||
        store.events.some((e) => e.recurrence_id === event.id);
    openModal(isSeries ? "deleteRecurring" : "deleteSingle", { event });
};

// Função para lidar com atualização de evento
const handleEventUpdate = (editedEvent) => {
    eventUpdator(editedEvent);
    // O eventUpdator já lida com o fechamento de modais internamente
};

// --- LÓGICA DE UI DA INDEX ---
const isMobile = ref(false);

const timeSlots = computed(() => {
    const slots = [];
    for (let hour = 6; hour < 24; hour++) {
        for (let minute = 0; minute < 60; minute += 15) {
            slots.push(
                `${hour.toString().padStart(2, "0")}:${minute
                    .toString()
                    .padStart(2, "0")}`
            );
        }
    }
    return slots;
});

const getEventClass = (status, withBorder = false) => {
    const classesWithBorder = {
        done: "border border-indigo-300 bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 dark:hover:bg-indigo-800",
        confirmed: "border border-green-300 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 dark:hover:bg-green-800",
        pending: "border border-amber-300 bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-200 dark:hover:bg-yellow-800",
        canceled: "border border-red-300 bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 dark:hover:bg-red-800",
        patient_absent: "border border-gray-300 bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800",
        patient_wants_to_reschedule: "border border-organge-300 bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 dark:hover:bg-orange-800",
    };

    const classesWithoutBorder = {
        done: "bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200 dark:hover:bg-indigo-800",
        confirmed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 dark:hover:bg-green-800",
        pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900 dark:text-yellow-200 dark:hover:bg-yellow-800",
        canceled: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 dark:hover:bg-red-800",
        patient_absent: "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200 dark:hover:bg-gray-800",
        patient_wants_to_reschedule: "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 dark:hover:bg-orange-800",
    };

    const classes = withBorder ? classesWithBorder : classesWithoutBorder;

    return classes[status] || "";
};

const showTodayBtn = computed(() => {
    if (currentView.value === "month") {
        return (
            currentDate.value.getFullYear() !== thisYear ||
            currentDate.value.getMonth() !== thisMonth
        );
    } else if (currentView.value === "week") {
        const start = getStartOfWeek(currentDate.value);
        const end = new Date(start);
        end.setDate(start.getDate() + 6);
        return !(thisDate >= start && thisDate <= end);
    } else {
        return (
            currentDate.value.getFullYear() !== thisYear ||
            currentDate.value.getMonth() !== thisMonth ||
            currentDate.value.getDate() !== thisDate.getDate()
        );
    }
});

function checkIfMobile() {
    isMobile.value = window.matchMedia("(max-width: 640px)").matches;
}

onMounted(() => {
    checkIfMobile();
    window.addEventListener("resize", checkIfMobile);
});

onUnmounted(() => {
    window.removeEventListener("resize", checkIfMobile);
});
</script>

<template>
    <div class="max-w-6xl mx-auto p-4 sm:p-6 bg-white dark:bg-dark-eval-1 rounded-3xl shadow-lg">
        <CalendarHeader :show-today-btn="showTodayBtn" :current-period-title="currentPeriodTitle"
            :current-view="currentView" @previous="previousPeriod" @next="nextPeriod"
            @view-change="store.changeView($event)" @add-event="
                () =>
                    openModal('createEvent', {
                        date: currentView === 'day' ? currentDate : null,
                    })
            " @back-to-today="goToToday" />

        <DailyView v-if="currentView === 'day'" :events="events" :current-date="currentDate" :time-slots="timeSlots"
            @changeEventStatus="changeEventStatus($event)"
            @createEvent="openModal('createEvent', { date: currentDate })" />

        <WeeklyView v-else-if="currentView === 'week'" :is-mobile="isMobile" :week-days="weekDays" :is-today="isToday"
            :events="events" :time-slots="timeSlots" :get-event-class="getEventClass" />

        <MonthlyView v-else-if="currentView === 'month'" :is-mobile="isMobile" :calendar-days="calendarDays"
            :is-today="isToday" :get-event-class="getEventClass" />

        <!-- ACTION MODALS -->

        <!-- NEW EVENT -->
        <CreateEventModal :show="isModalOpen('createEvent')" :isLoading="isLoading" :selectedDate="modalData?.date"
            :selectedHour="modalData?.time" @close="closeModal" @save="createEvent" />

        <!-- EVENT INFO -->
        <EventDetailsModal :show="isModalOpen('eventDetail')" :event="modalData.event"
            :event-status-class="getEventClass(modalData.event?.status, true)" @close="closeModal"
            @edit="() => openModal('eventEdit', { event: modalData.event })" @delete="handleEventDelete"
            @change-status="changeEventStatus($event)" />

        <!-- EDIT EVENT -->
        <EditEventModal :show="isModalOpen('eventEdit')" :event="modalData.event" @close="closeModal"
            @save="handleEventUpdate" />

        <!-- UPDATE OPTIONS -->
        <UpdateRecurringEventsModal :show="isModalOpen('updateRecurringConfirmation')" :event="modalData.event"
            @close="closeModal" @update-this="() => updateRecurringEvent('only-this')"
            @update-future="() => updateRecurringEvent('this-and-future')"
            @update-all="() => updateRecurringEvent('all')" />

        <!-- DELETE EVENT -->
        <DeleteSingleEventModal :show="isModalOpen('deleteSingle')" :event="modalData.event" @close="closeModal"
            @delete="() => handleEventDeletion('only-this')" />

        <!-- DELETE OPTIONS -->
        <DeleteRecurringEventsModal :show="isModalOpen('deleteRecurring')" @close="closeModal"
            @delete-only-this="() => handleEventDeletion('only-this')" @delete-this-and-future="
                () => handleEventDeletion('this-and-future')
            " @delete-all="() => handleEventDeletion('all')" />

        <div class="fixed top-4 right-4 z-50 space-y-2">
            <NotificationCard v-for="notification in notifications" :key="notification.id" :notification="notification"
                @remove="removeNotification(notification.id)" />
        </div>
    </div>
</template>
