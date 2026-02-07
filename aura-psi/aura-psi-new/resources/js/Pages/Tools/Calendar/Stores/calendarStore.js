import { ref, computed, readonly } from 'vue'
import { defineStore } from 'pinia'
import { thisDate, getStartOfWeek } from '../Utils/calendarDateUtils'

/**
 * Store centralizado de calendário usando Setup Store do Pinia v3.x
 * Gerencia eventos, navegação de datas e operações CRUD do calendário
 * 
 * Estrutura otimizada para JavaScript:
 * - Estado reativo com ref()
 * - Getters com computed()
 * - Actions como funções normais
 * - Performance otimizada com Map para consultas O(1)
 */
export const useCalendarStore = defineStore('calendar', () => {

    // =====================================
    // ESTADO REATIVO (STATE)
    // =====================================

    const events = ref([])
    const currentDate = ref(new Date(thisDate))
    const currentView = ref('week') // 'day' | 'week' | 'month'
    const viewingMonth = ref(new Date(thisDate)) // Mês que o usuário está visualizando
    const isLoading = ref(false)
    const error = ref(null)

    // =====================================
    // GETTERS (COMPUTED)
    // =====================================

    /**
     * Agrupa eventos por data para consultas rápidas O(1)   
     * Retorna Map<string, Array> onde key é 'YYYY-MM-DD'
     */
    const eventsByDate = computed(() => {
        const map = new Map()

        events.value.forEach(event => {
            if (!event.date) return

            if (!map.has(event.date)) {
                map.set(event.date, [])
            }

            map.get(event.date).push(event)
        })

        return map
    })

    /**
     * Retorna array com 7 dias da semana atual
     * Cada dia contém informações da data e eventos
     */
    const weekDays = computed(() => {
        const startOfWeek = getStartOfWeek(currentDate.value)
        const days = []
        const currentDay = new Date(startOfWeek)

        for (let i = 0; i < 7; i++) {
            const dateString = currentDay.toISOString().split('T')[0]

            days.push({
                date: currentDay.getDate(),
                month: currentDay.getMonth(),
                year: currentDay.getFullYear(),
                dayOfWeek: currentDay.getDay(),
                dateString,
                isToday: dateString === new Date().toISOString().split('T')[0],
                isCurrentMonth: currentDay.getMonth() === currentDate.value.getMonth(),
                events: eventsByDate.value.get(dateString) || []
            })

            currentDay.setDate(currentDay.getDate() + 1)
        }

        return days
    })

    /**
     * Retorna grade de 42 dias (6 semanas) para visualização mensal
     * Inclui dias do mês anterior/seguinte para UI estável
     */
    const calendarDays = computed(() => {
        const year = currentDate.value.getFullYear()
        const month = currentDate.value.getMonth()
        const firstDayOfMonth = new Date(year, month, 1)

        // Começa no domingo da primeira semana
        const startDate = new Date(firstDayOfMonth)
        startDate.setDate(startDate.getDate() - startDate.getDay())

        const days = []
        const currentDay = new Date(startDate)
        const today = new Date().toISOString().split('T')[0]

        for (let i = 0; i < 42; i++) {
            const dateString = currentDay.toISOString().split('T')[0]

            days.push({
                date: currentDay.getDate(),
                month: currentDay.getMonth(),
                year: currentDay.getFullYear(),
                dateString,
                isToday: dateString === today,
                isCurrentMonth: currentDay.getMonth() === month,
                events: eventsByDate.value.get(dateString) || []
            })

            currentDay.setDate(currentDay.getDate() + 1)
        }

        return days
    })

    /**
     * Eventos do dia atual
     */
    const todayEvents = computed(() => {
        const today = new Date().toISOString().split('T')[0]
        return eventsByDate.value.get(today) || []
    })

    /**
     * Eventos do mês atual
     */
    const currentMonthEvents = computed(() => {
        const year = currentDate.value.getFullYear()
        const month = currentDate.value.getMonth()

        return events.value.filter(event => {
            // Cria a data no fuso horário local para evitar problemas de UTC
            const [eventYear, eventMonth, eventDay] = event.date.split('-').map(Number)
            const eventDate = new Date(eventYear, eventMonth - 1, eventDay)
            return eventDate.getFullYear() === year && eventDate.getMonth() === month
        })
    })

    // =====================================
    // ACTIONS (MÉTODOS)
    // =====================================

    /**
     * Ordena eventos por data e horário
     */
    function sortEvents() {
        events.value.sort((a, b) => {
            // Cria datas no fuso horário local para comparação correta
            const [yearA, monthA, dayA] = a.date.split('-').map(Number)
            const [yearB, monthB, dayB] = b.date.split('-').map(Number)
            const dateA = new Date(yearA, monthA - 1, dayA)
            const dateB = new Date(yearB, monthB - 1, dayB)

            const dateCompare = dateA.getTime() - dateB.getTime()
            if (dateCompare !== 0) return dateCompare

            const timeA = a.time || '00:00'
            const timeB = b.time || '00:00'
            return timeA.localeCompare(timeB)
        })
    }

    /**
     * Busca evento por ID
     */
    function findEventById(id) {
        return events.value.find(event => event.id == id)
    }

    /**
     * Calcula intervalo de recorrência
     */
    function getRecurrenceInterval(event) {
        if (!event?.recurrence) return null

        const intervals = {
            'weekly': { unit: 'day', value: 7 },
            'biweekly': { unit: 'day', value: 14 },
            'monthly': { unit: 'month', value: 1 }
        }

        return intervals[event.recurrence] || null
    }

    /**
     * Substitui completamente a lista de eventos. Ideal para a hidratação inicial
     * de dados vindos do servidor. Normaliza as datas para o formato 'YYYY-MM-DD'.
     * @param {Array<object>} newEvents - A nova lista de eventos.
     */
    function setEvents(newEvents) {
        if (!Array.isArray(newEvents)) {
            events.value = [];
            error.value = 'Formato de eventos inválido recebido.';
            return;
        }

        // Mapeia os eventos para garantir que a data esteja no formato 'YYYY-MM-DD'
        const formattedEvents = newEvents.map(event => {
            if (!event.date) return event; // Retorna o evento como está se não houver data

            // Converte a data (seja ISO ou outro formato reconhecível) para 'YYYY-MM-DD'
            try {
                const eventDate = new Date(event.date);
                // `toISOString()` converte para UTC, `split('T')[0]` pega a parte da data.
                // Isso funciona bem para normalizar a data sem se preocupar com fusos horários.
                const formattedDate = eventDate.toISOString().split('T')[0];
                return { ...event, date: formattedDate };
            } catch (e) {
                console.warn(`Data inválida encontrada para o evento ID ${event.id}:`, event.date);
                return event; // Retorna o evento original em caso de erro de parsing
            }
        });

        events.value = formattedEvents;
        sortEvents();
        error.value = null;
    }

    /**
     * Adiciona um ou múltiplos eventos à lista de estado, garantindo que
     * cada evento tenha as propriedades essenciais (ID, timestamps).
     * @param {object|Array<object>} newEvents - O evento ou lista de eventos a serem adicionados.
     */
    function addEvents(newEvents) {
        const eventsArray = Array.isArray(newEvents) ? newEvents : [newEvents];

        const processedEvents = eventsArray
            .filter(event => event && event.date) // Filtra eventos inválidos ou sem data.
            .map(event => ({
                ...event,
                date: event.date.split('T')[0],
                time: event.time.slice(0, 5)
            }));

        if (processedEvents.length > 0) {
            events.value.push(...processedEvents);
            sortEvents();
        }
    }

    /**
     * Remove eventos por IDs
     */
    function removeEvents(eventIds) {
        const idsArray = Array.isArray(eventIds) ? eventIds : [eventIds]
        const idsSet = new Set(idsArray.map(id => String(id)))

        events.value = events.value.filter(event => !idsSet.has(String(event.id)))
    }

    /**
     * Remove um único evento
     */
    function removeEvent(eventId) {
        const index = events.value.findIndex(event => event.id == eventId)
        if (index !== -1) {
            events.value.splice(index, 1)
            return true
        }
        return false
    }

    /**
     * Atualiza um evento específico
     */
    function updateEvent(eventId, updates) {
        const index = events.value.findIndex(event => event.id == eventId)

        if (index !== -1) {
            events.value[index] = {
                ...events.value[index],
                ...updates,
                // id: events.value[index].id, // Preserva ID original
                updated_at: new Date().toISOString()
            }

            sortEvents()
            return events.value[index]
        }

        return null
    }

    /**
     * Atualiza múltiplos eventos de uma vez
     */
    function updateMultipleEvents(updates) {
        const eventsMap = new Map(
            events.value.map(event => [String(event.id), event])
        )

        updates.forEach(({ id, values }) => {
            const existingEvent = eventsMap.get(String(id))
            if (existingEvent) {
                eventsMap.set(String(id), {
                    ...existingEvent,
                    ...values,
                    id: existingEvent.id,
                    updated_at: new Date().toISOString()
                })
            }
        })

        events.value = Array.from(eventsMap.values())
        sortEvents()
    }

    /**
     * Muda a visualização do calendário
     */
    function changeView(view) {
        const validViews = ['day', 'week', 'month']
        if (validViews.includes(view)) {
            currentView.value = view
        }
    }

    /**
     * Navega para uma data específica
     */
    function navigateToDate(date) {
        if (date instanceof Date) {
            currentDate.value = new Date(date)
        } else if (typeof date === 'string') {
            currentDate.value = new Date(date)
        }
    }

    /**
     * Define o mês que o usuário está visualizando
     */
    function setViewingMonth(date) {
        if (date instanceof Date) {
            viewingMonth.value = new Date(date)
        } else if (typeof date === 'string') {
            viewingMonth.value = new Date(date)
        }
    }

    /**
     * Navega para hoje
     */
    function goToToday() {
        currentDate.value = new Date()
    }

    /**
     * Navega para o próximo período (dia/semana/mês)
     */
    function goToNext() {
        const date = new Date(currentDate.value)

        switch (currentView.value) {
            case 'day':
                date.setDate(date.getDate() + 1)
                break
            case 'week':
                date.setDate(date.getDate() + 7)
                break
            case 'month':
                date.setMonth(date.getMonth() + 1)
                setViewingMonth(date) // Atualiza o mês visualizado
                break
        }

        currentDate.value = date
    }

    /**
     * Navega para o período anterior
     */
    function goToPrevious() {
        const date = new Date(currentDate.value)

        switch (currentView.value) {
            case 'day':
                date.setDate(date.getDate() - 1)
                break
            case 'week':
                date.setDate(date.getDate() - 7)
                break
            case 'month':
                date.setMonth(date.getMonth() - 1)
                setViewingMonth(date) // Atualiza o mês visualizado
                break
        }

        currentDate.value = date
    }

    /**
     * Obtém eventos de uma data específica
     */
    function getEventsByDate(dateString) {
        return eventsByDate.value.get(dateString) || []
    }

    /**
     * Obtém eventos em um intervalo de datas
     */
    function getEventsByDateRange(startDate, endDate) {
        const start = new Date(startDate)
        const end = new Date(endDate)

        return events.value.filter(event => {
            // Cria a data do evento no fuso horário local
            const [eventYear, eventMonth, eventDay] = event.date.split('-').map(Number)
            const eventDate = new Date(eventYear, eventMonth - 1, eventDay)
            return eventDate >= start && eventDate <= end
        })
    }

    /**
     * Eventos do mês atual de um paciente específico
     * @param {number} patientId - ID do paciente
     */
    function getPatientMonthEvents(patientId) {
        const year = currentDate.value.getFullYear()
        const month = currentDate.value.getMonth()

        return events.value.filter(event => {
            if (event.patient_id !== patientId) return false

            const [eventYear, eventMonth, eventDay] = event.date.split('-').map(Number)
            const eventDate = new Date(eventYear, eventMonth - 1, eventDay)
            return eventDate.getFullYear() === year && eventDate.getMonth() === month
        })
    }

    // =====================================
    // RECORRÊNCIA - ACTIONS AVANÇADAS
    // =====================================

    /**
     * Transforma evento recorrente em exceção
     */
    function updateEventAsException(event) {
        return updateEvent(event.id, {
            ...event,
            recurrence_id: null,
            recurrence: null
        })
    }

    /**
     * Atualiza toda a série de eventos recorrentes
     */
    function updateAllEventsInSeries(editedEvent) {
        const originalEvent = findEventById(editedEvent.id)
        if (!originalEvent || !editedEvent.recurrence_id) return false

        const seriesEvents = events.value
            .filter(event => event.recurrence_id === editedEvent.recurrence_id)
            .sort((a, b) => {
                // Cria datas no fuso horário local para ordenação correta
                const [yearA, monthA, dayA] = a.date.split('-').map(Number)
                const [yearB, monthB, dayB] = b.date.split('-').map(Number)
                const dateA = new Date(yearA, monthA - 1, dayA)
                const dateB = new Date(yearB, monthB - 1, dayB)
                return dateA.getTime() - dateB.getTime()
            })

        if (seriesEvents.length === 0) return false

        const interval = getRecurrenceInterval(editedEvent)
        if (!interval) {
            return updateEventAsException(editedEvent)
        }

        const fieldsToUpdate = { ...editedEvent }
        delete fieldsToUpdate.id
        delete fieldsToUpdate.date
        delete fieldsToUpdate.time

        // Cria data inicial no fuso horário local
        const [year, month, day] = editedEvent.date.split('-').map(Number)
        const [hours, minutes] = (editedEvent.time || '00:00').split(':').map(Number)
        let currentDate = new Date(year, month - 1, day, hours, minutes)

        const updates = seriesEvents.map(event => {
            const newDate = new Date(currentDate)
            const update = {
                id: event.id,
                values: {
                    ...fieldsToUpdate,
                    date: `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, '0')}-${String(newDate.getDate()).padStart(2, '0')}`,
                    time: editedEvent.time || event.time
                }
            }

            // Avança para próxima data da série
            if (interval.unit === 'day') {
                currentDate.setDate(currentDate.getDate() + interval.value)
            } else if (interval.unit === 'month') {
                currentDate.setMonth(currentDate.getMonth() + interval.value)
            }

            return update
        })

        updateMultipleEvents(updates)
        return true
    }

    /**
     * Atualiza evento atual e todos os futuros da série
     */
    function updateFutureEvents(editedEvent) {
        const originalEvent = findEventById(editedEvent.id)
        if (!originalEvent || !editedEvent.recurrence_id) return false

        // Cria data de referência no fuso horário local
        const [refYear, refMonth, refDay] = originalEvent.date.split('-').map(Number)
        const [refHours, refMinutes] = (originalEvent.time || '00:00').split(':').map(Number)
        const refDateTime = new Date(refYear, refMonth - 1, refDay, refHours, refMinutes)

        const futureEvents = events.value
            .filter(event => {
                if (event.recurrence_id !== editedEvent.recurrence_id) return false
                const [eventYear, eventMonth, eventDay] = event.date.split('-').map(Number)
                const [eventHours, eventMinutes] = (event.time || '00:00').split(':').map(Number)
                const eventDateTime = new Date(eventYear, eventMonth - 1, eventDay, eventHours, eventMinutes)
                return eventDateTime >= refDateTime
            })
            .sort((a, b) => {
                const [yearA, monthA, dayA] = a.date.split('-').map(Number)
                const [yearB, monthB, dayB] = b.date.split('-').map(Number)
                const dateA = new Date(yearA, monthA - 1, dayA)
                const dateB = new Date(yearB, monthB - 1, dayB)
                return dateA.getTime() - dateB.getTime()
            })

        const interval = getRecurrenceInterval(editedEvent)
        if (!interval) {
            updateEventAsException(editedEvent)
            const idsToRemove = futureEvents
                .filter(event => event.id != editedEvent.id)
                .map(event => event.id)

            if (idsToRemove.length > 0) {
                removeEvents(idsToRemove)
            }
            return true
        }

        const fieldsToUpdate = { ...editedEvent }
        delete fieldsToUpdate.id
        delete fieldsToUpdate.date
        delete fieldsToUpdate.time

        // Cria data inicial no fuso horário local
        const [year, month, day] = editedEvent.date.split('-').map(Number)
        const [hours, minutes] = (editedEvent.time || '00:00').split(':').map(Number)
        let currentDate = new Date(year, month - 1, day, hours, minutes)

        const updates = futureEvents.map(event => {
            const newDate = new Date(currentDate)
            const update = {
                id: event.id,
                values: {
                    ...fieldsToUpdate,
                    date: `${newDate.getFullYear()}-${String(newDate.getMonth() + 1).padStart(2, '0')}-${String(newDate.getDate()).padStart(2, '0')}`,
                    time: editedEvent.time || event.time
                }
            }

            if (interval.unit === 'day') {
                currentDate.setDate(currentDate.getDate() + interval.value)
            } else if (interval.unit === 'month') {
                currentDate.setMonth(currentDate.getMonth() + interval.value)
            }

            return update
        })

        updateMultipleEvents(updates)
        return true
    }

    // =====================================
    // UTILITIES E ESTADO
    // =====================================

    /**
     * Define estado de loading
     */
    function setLoading(loading) {
        isLoading.value = loading
    }

    /**
     * Define erro
     */
    function setError(errorMessage) {
        error.value = errorMessage
    }

    /**
     * Limpa erro
     */
    function clearError() {
        error.value = null
    }

    /**
     * Reseta store para estado inicial
     */
    function resetStore() {
        events.value = []
        currentDate.value = new Date(thisDate)
        currentView.value = 'week'
        viewingMonth.value = new Date(thisDate)
        isLoading.value = false
        error.value = null
    }

    // =====================================
    // EXPOSIÇÃO PÚBLICA
    // =====================================

    return {
        // Estado
        events: readonly(events),
        currentDate: readonly(currentDate),
        currentView: readonly(currentView),
        viewingMonth: readonly(viewingMonth),
        isLoading: readonly(isLoading),
        error: readonly(error),

        // Getters
        eventsByDate,
        weekDays,
        calendarDays,
        todayEvents,
        currentMonthEvents,

        // Actions básicas
        setEvents,
        addEvents,
        removeEvent,
        removeEvents,
        updateEvent,
        updateMultipleEvents,

        // Navegação
        changeView,
        navigateToDate,
        setViewingMonth,
        goToToday,
        goToNext,
        goToPrevious,

        // Consultas
        findEventById,
        getEventsByDate,
        getEventsByDateRange,
        getPatientMonthEvents,

        // Recorrência
        updateEventAsException,
        updateAllEventsInSeries,
        updateFutureEvents,

        // Utilitários
        setLoading,
        setError,
        clearError,
        resetStore
    }
})
