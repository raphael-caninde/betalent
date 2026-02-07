import {
    addWeeks,
    addMonths,
    lastDayOfMonth,
    format,
    parseISO,
    isBefore,
    isEqual
} from 'date-fns';

/**
 * Gera um identificador de string pseudo-único para novos eventos ou IDs temporários.
 * @returns {string} Um ID pseudo-único.
 */
export const generateUniqueId = () => Date.now().toString(36) + Math.random().toString(36).substring(2, 9);

/**
 * Verifica se um novo evento conflita com qualquer evento em uma lista existente.
 * Esta função é "pura", pois suas dependências de cálculo de tempo são injetadas.
 * Otimizada para sessões de duração fixa de 50 minutos.
 *
 * @param {object} newEvent - O evento a ser verificado.
 * @param {Array<object>} eventsList - A lista de eventos existentes.
 * @param {object} dateUtils - Objeto contendo as funções { timeToMinutes, intervalsOverlap }.
 * @returns {boolean} - True se houver um conflito.
 */
export const hasTimeConflict = (newEvent, eventsList, dateUtils) => {
    if (!eventsList || !newEvent.time || !dateUtils) return false;

    const { timeToMinutes, intervalsOverlap } = dateUtils;
    const newStart = timeToMinutes(newEvent.time);
    const newEnd = newStart + 50; // sempre 50 minutos

    return eventsList.some(existingEvent => {
        if ((newEvent.id && existingEvent.id === newEvent.id) || !existingEvent.time) {
            return false;
        }
        if (existingEvent.date === newEvent.date) {
            const existingStart = timeToMinutes(existingEvent.time);
            const existingEnd = existingStart + 50; // sempre 50 minutos
            return intervalsOverlap(newStart, newEnd, existingStart, existingEnd);
        }
        return false;
    });
};

/**
 * Encontra o primeiro evento conflitante em uma lista de eventos propostos.
 *
 * @param {Array<object>} proposedEvents - Novos eventos a serem verificados.
 * @param {Array<object>} existingEvents - Eventos já existentes na agenda.
 * @param {object} dateUtils - Objeto contendo as funções { timeToMinutes, intervalsOverlap }.
 * @returns {object|null} - O primeiro evento que causa conflito, ou null se não houver conflitos.
 */
export const findFirstConflict = (proposedEvents, existingEvents, dateUtils) => {
    const combinedEvents = [...existingEvents];
        
    for (const event of proposedEvents) {
        if (hasTimeConflict(event, combinedEvents, dateUtils)) {
            return event;
        }

        combinedEvents.push(event);
    }

    return null;
};

/**
 * Gera uma série de eventos recorrentes a partir de um evento base.
 *
 * @param {object} baseEvent - Evento de origem. Deve conter as regras de recorrência.
 * @returns {Array<object>} Apenas os novos eventos a serem criados.
 */
export function generateRecurringEvents(baseEvent) {
    if (!baseEvent.recurrence || baseEvent.recurrence === 'none') {
        return [];
    }

    const newEvents = [];
    const startDate = parseISO(baseEvent.date);
    let endDate;

    switch (baseEvent.recurrence_repeats_until) {
        case 'end_of_month':
            endDate = lastDayOfMonth(startDate);
            break;
        case 'three_months_after':
            endDate = addMonths(startDate, 3);
            break;
        case 'twelve_months_after':
            endDate = addMonths(startDate, 12);
            break;
        default:
            endDate = lastDayOfMonth(startDate);
    }

    const getNextDateFn = {
        'weekly': (date) => addWeeks(date, 1),
        'biweekly': (date) => addWeeks(date, 2),
        'monthly': (date) => addMonths(date, 1),
    }[baseEvent.recurrence];

    if (!getNextDateFn) return [];

    let nextDate = getNextDateFn(startDate);

    while (isBefore(nextDate, endDate) || isEqual(nextDate, endDate)) {
        const newEventDateStr = format(nextDate, 'yyyy-MM-dd');

        newEvents.push({
            ...baseEvent,
            id: generateUniqueId(), // ATUALIZADO: Usando a função padronizada
            date: newEventDateStr,
            recurrence_id: baseEvent.id,
        });

        nextDate = getNextDateFn(nextDate);
    }

    return newEvents;
}

/**
 * Remove todas as instâncias de uma série recorrente (exceto o próprio evento, se necessário).
 *
 * @param {string|number} recurrenceId - ID da série recorrente (recurrence_id).
 * @param {Array<object>} allEvents - Lista total de eventos.
 * @returns {Array<object>} Nova lista sem as instâncias da série informada.
 */
export function removeFutureRecurrences(recurrenceId, allEvents) {
    return allEvents.filter(event => event.recurrence_id !== recurrenceId);
}