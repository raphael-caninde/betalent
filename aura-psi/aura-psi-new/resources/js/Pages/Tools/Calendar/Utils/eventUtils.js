import { storeToRefs } from 'pinia';
import { useCalendarStore } from '../Stores/calendarStore.js';
import { getNextWeekdayDate, getNextWeekdayInViewingMonth, formatDateForEvent, thisYear, thisMonth, thisDate } from './calendarDateUtils.js'

/**
 * @fileoverview Utilitários para manipulação e comparação de objetos.
 */

/**
 * Compara dois objetos de forma rasa para verificar se são idênticos em conteúdo.
 * Esta função é imune à ordem das propriedades nos objetos.
 *
 * @param {object} ev1 - O primeiro objeto.
 * @param {object} ev2 - O segundo objeto.
 * @returns {boolean} Retorna `true` se os objetos forem iguais, `false` caso contrário.
 *
 * @example
 * eventsAreEqual({ a: 1, b: 2 }, { b: 2, a: 1 }) // true
 */
export function eventsAreEqual(ev1, ev2) {
    if (!ev1 || !ev2) return ev1 === ev2;

    const keys1 = Object.keys(ev1);
    const keys2 = Object.keys(ev2);

    if (keys1.length !== keys2.length) {
        return false;
    }

    for (const key of keys1) {
        if (!ev2.hasOwnProperty(key) || ev1[key] !== ev2[key]) {
            return false;
        }
    }

    return true;
}

/**
 * Transforma um array de eventos recorrentes gerados no cliente
 * em um único payload otimizado para o backend.
 * @param {Array} events - O array de objetos de evento.
 * @returns {Object|null} - O payload otimizado ou nulo se a entrada for inválida.
*/
export function organizeForBackend(events, eventType = 'recurrent') {
    // Se não houver eventos, retorna nulo
    if (!events || events.length === 0) {
        return null;
    }

    const firstEvent = events[0];

    // 1. Crie um payload base com todos os campos comuns
    const basePayload = {
        id: firstEvent.id,
        patient_id: firstEvent.patient_id,
        title: firstEvent.title,
        description: firstEvent.description,
        time: firstEvent.time.slice(0, 5),
        duration: firstEvent.duration,
        type: firstEvent.type,
        send_reminder: firstEvent.send_reminder,
        send_reminder_at: firstEvent.send_reminder_at,
        status: firstEvent.status ?? 'pending',
        sync_google_calendar: firstEvent.sync_google_calendar,
    };

    // 2. Verifique o tipo de evento para montar o payload final
    if (eventType === 'recurrent') {
        // Para eventos recorrentes, coletamos todas as datas
        const allDates = events.map(event => event.date);

        return {
            ...basePayload, // Adiciona todos os campos do payload base
            recurrence: firstEvent.recurrence,
            recurrence_id: firstEvent.recurrence_id ?? '',
            recurrence_duration: firstEvent.recurrence_duration,
            dates: allDates, // Chave 'dates' com um array
            isSeries: firstEvent.recurrence_id !== null, // Verificação simplificada
        };
    }

    if (eventType === 'single') {
        // Para um evento único, geralmente enviamos apenas a data do próprio evento
        return {
            ...basePayload,
            date: firstEvent.date, // Chave 'date' com uma string
            // Os campos de recorrência podem ser nulos ou omitidos aqui,
            // mas mantive para seguir sua estrutura original.
            recurrence: 'none',
            recurrence_id: '',
            recurrence_duration: null,
            isSeries: false,
        };
    }

    // Se um eventType desconhecido for passado, retorne nulo ou lance um erro
    console.error(`Tipo de evento desconhecido: ${eventType}`);
    return null;
}

/**
 * Aplica as configurações do paciente selecionado ao formulário
 * @param {Object} selectedPatient - Dados do paciente selecionado
 * @param {Object} props - Props do componente (selectedDate, selectedHour)
 * @returns {Object} Dados para atualizar no formulário
 */
export const applyPatientSettings = (selectedPatient, props = {}) => {
    const store = useCalendarStore();
    const { currentView, viewingMonth } = storeToRefs(store);
    const settings = selectedPatient.appointment_setting || {}
    const updates = {}

    // Define dados básicos
    updates.patient_id = selectedPatient.id
    updates.title = `Sessão de ${selectedPatient.name}`

    // Define data apenas se não há data pré-selecionada
    if (!props.selectedDate && settings.weekday) {
        switch (currentView.value) {
            case 'day':
                updates.date = formatDateForEvent(thisYear, thisMonth, thisDate.getDate())
                break;
            case 'week':
                updates.date = getNextWeekdayDate(settings.weekday, settings.start_time)
                break;
            case 'month':
                updates.date = getNextWeekdayInViewingMonth(settings.weekday, viewingMonth.value, settings.start_time)
                break;
        }
    } else {
        updates.date = new Date(props.selectedDate).toISOString().split('T')[0]
    }

    // Define horário apenas se não há horário pré-selecionado
    if (!props.selectedHour && settings.start_time) {
        updates.time = settings.start_time
    }

    // Aplica configurações de agendamento
    updates.recurrence = settings.recurrence || 'none'
    updates.send_reminder = settings.send_reminder ?? true
    updates.send_reminder_at = settings.send_reminder_at || '24h_before'

    return updates
}
