import { ref } from "vue";
import { formatDateForEvent } from "../Utils/calendarDateUtils";

/**
 * @module useDragAndDrop
 * @description
 * Composable para gerenciamento de estado e handlers de eventos de drag & drop
 * na UI de calendário. Não mexe em dados da store — apenas na interface;
 * toda lógica de reordenação real é delegada ao callback `onEventDrop`.
 *
 * @param {Function} onEventDrop Função chamada ao soltar um evento, recebe (event, newDate, newTime).
 */
export function useDragAndDrop(onEventDrop) {
    const draggedEvent = ref(null);
    const dragOverDay = ref(null);
    const dragOverSlot = ref(null);
    const dragOverSlots = ref([]);
    const hoveredEvent = ref(null);
    const hoveredSlots = ref([]);

    /**
     * Handler chamado ao iniciar o drag.
     * Usa dataTransfer para interoperabilidade nativa do HTML5 e aplica classe visual.
     */
    const handleDragStart = (e, event) => {
        draggedEvent.value = event;
        e.dataTransfer.effectAllowed = "move";
        e.dataTransfer.setData("text/plain", event.id);
        // e.target.classList.add('dragging'); // feedback visual por CSS

        document.body.classList.add("dragging");
    };

    /**
     * Limpa o estado de drag, removendo qualquer classe visual e variáveis reativas.
     */
    const handleDragEnd = (e) => {
        document.body.classList.remove("dragging");

        draggedEvent.value = null;
        dragOverDay.value = null;
        dragOverSlot.value = null;
        dragOverSlots.value = [];
    };

    /**
     * Calcula quais slots devem ser destacados baseado na duração do evento
     */
    const calculateDragOverSlots = (day, startTimeSlot, durationMinutes) => {
        const slots = [];
        const dayString = `${day.year}-${day.month}-${day.date}`;

        const [startHour, startMinute] = startTimeSlot.split(":").map(Number);
        let currentMinutes = startHour * 60 + startMinute;

        // quantos slots de 15min o evento ocupa
        const steps = Math.ceil(durationMinutes / 15);

        for (let i = 0; i < steps; i++) {
            const h = Math.floor(currentMinutes / 60);
            const m = currentMinutes % 60;
            const hhmm = `${String(h).padStart(2, "0")}:${String(m).padStart(
                2,
                "0"
            )}`;
            slots.push(`${dayString}-${hhmm}`);

            currentMinutes += 15; // avança 15min
        }

        return slots;
    };

    /**
     * Atualiza qual célula do calendário está sendo sobrevoada no momento.
     * Agora destaca múltiplos slots baseado na duração do evento.
     */
    const handleDragOver = (e, day, hour = null) => {
        e.preventDefault();

        if (hour && draggedEvent.value) {
            dragOverSlot.value = `${day.year}-${day.month}-${day.date}-${hour}`;
            dragOverSlots.value = calculateDragOverSlots(day, hour, draggedEvent.value?.duration);
            dragOverDay.value = null;

        } else if (hour) {
            dragOverSlot.value = `${day.year}-${day.month}-${day.date}-${hour}`;
            dragOverSlots.value = [`${day.year}-${day.month}-${day.date}-${hour}`];
            dragOverDay.value = null;

        } else {
            dragOverDay.value = `${day.year}-${day.month}-${day.date}`;
            dragOverSlot.value = null;
            dragOverSlots.value = [];
        }
    };

    /**
     * Remove qualquer highlight visual de dragover.
     */
    const handleDragLeave = () => {
        dragOverDay.value = null;
        dragOverSlot.value = null;
        dragOverSlots.value = [];
    };

    /**
     * Handler principal do drop.
     * Calcula nova data/hora e delega para a função de callback, centralizando a regra de reschedule fora deste composable.
     */
    const handleDrop = (e, day, hour = null) => {
        e.preventDefault();

        if (!draggedEvent.value || !onEventDrop) return;

        const newDate = formatDateForEvent(day.year, day.month, day.date);
        let newTime = "";

        if (hour == null) {
            newTime = draggedEvent.value.time;
        } else {
            newTime = hour + ":00";
        }

        onEventDrop(draggedEvent.value, newDate, newTime);

        handleDragEnd(e);
    };

    const handleEventMouseEnter = (event, day) => {
        hoveredEvent.value = event;
        hoveredSlots.value = calculateDragOverSlots(day, event.time.slice(0, 5), event.duration);
    };

    const handleEventMouseLeave = () => {
        hoveredEvent.value = null;
        hoveredSlots.value = [];
    };

    return {
        dragOverDay,
        dragOverSlot,
        dragOverSlots,
        handleDragStart,
        handleDragEnd,
        handleDragOver,
        handleDragLeave,
        handleDrop,
        handleEventMouseEnter,
        handleEventMouseLeave,
        hoveredEvent,
        hoveredSlots,
    };
}
