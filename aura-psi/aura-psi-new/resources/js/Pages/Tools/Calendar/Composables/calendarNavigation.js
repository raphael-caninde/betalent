import { computed } from 'vue'
import { useCalendarStore } from '../Stores/calendarStore'
import { months, monthsShort, weekdays, getStartOfWeek, thisDate } from '../Utils/calendarDateUtils'

/**
 * @module useCalendarNavigation
 * @description Composable que encapsula toda a lógica de navegação do calendário.
 * Responsável pelo cálculo do título exibido e pela manipulação das ações de navegação temporal.
 * 
 * Atualizado para a nova estrutura da store (Pinia v3.x Setup Store)
 */
export function useCalendarNavigation() {
    const calendarStore = useCalendarStore()

    /**
     * Calcula o título dinâmico do período exibido no calendário,
     * levando em conta o tipo de visualização atual.
     * Ex: "Julho 2025" (mensal), "20 - 26 de Julho 2025" (semanal), "Seg, 22 de Julho de 2025" (diário)
     */
    const currentPeriodTitle = computed(() => {
        const date = calendarStore.currentDate
        const view = calendarStore.currentView

        // Helper para formatar dia com zero à esquerda
        const formatDay = (day) => String(day).padStart(2, '0')

        // Visualização mensal
        if (view === 'month') {
            return `${months[date.getMonth()]} ${date.getFullYear()}`
        }

        // Visualização diária
        if (view === 'day') {
            const day = formatDay(date.getDate())
            const month = formatDay(date.getMonth() + 1)
            return `${weekdays[date.getDay()]}, ${day}/${month}/${date.getFullYear()}`
        }

        // Visualização semanal (padrão)
        const startOfWeek = getStartOfWeek(date)
        const endOfWeek = new Date(startOfWeek.getTime() + 6 * 24 * 60 * 60 * 1000)

        const startDay = startOfWeek.getDate()
        const endDay = endOfWeek.getDate()
        const startMonth = startOfWeek.getMonth()
        const endMonth = endOfWeek.getMonth()
        const startYear = startOfWeek.getFullYear()
        const endYear = endOfWeek.getFullYear()

        const startDayFormatted = formatDay(startDay)
        const endDayFormatted = formatDay(endDay)

        // Semana dentro do mesmo mês e ano
        if (startMonth === endMonth && startYear === endYear) {
            const yearShort = String(startYear).slice(-2)
            return `${startDayFormatted} - ${endDayFormatted} ${monthsShort[startMonth]} ${yearShort}`
        }

        // Semana que cruza meses no mesmo ano
        if (startYear === endYear) {
            const yearShort = String(startYear).slice(-2)
            return `${startDayFormatted} ${monthsShort[startMonth]} - ${endDayFormatted} ${monthsShort[endMonth]} ${yearShort}`
        }

        // Semana que cruza anos (raro, mas possível)
        const startMonthShort = monthsShort[startOfWeek.getMonth()]
        const endMonthShort = monthsShort[endOfWeek.getMonth()]
        const endYearShort = String(endYear).slice(-2)
        return `${startDayFormatted} ${startMonthShort} - ${endDayFormatted} ${endMonthShort} ${endYearShort}`
    })

    /**
     * Verifica se a data atual é hoje
     */
    const isToday = computed(() => {
        const today = new Date()
        const current = calendarStore.currentDate

        return today.toDateString() === current.toDateString()
    })

    /**
     * Verifica se estamos no mês atual
     */
    const isCurrentMonth = computed(() => {
        const today = new Date()
        const current = calendarStore.currentDate

        return today.getFullYear() === current.getFullYear() &&
            today.getMonth() === current.getMonth()
    })

    /**
     * Navega para o período anterior, considerando a visão atual.
     * Sempre reseta o dia para o primeiro do mês ao trocar de mês (evita bugs de "overflow")
     */
    const previousPeriod = () => {
        const newDate = new Date(calendarStore.currentDate)
        const view = calendarStore.currentView

        switch (view) {
            case 'month':
                newDate.setMonth(newDate.getMonth() - 1)
                newDate.setDate(1) // Evita overflow em meses com dias diferentes
                break

            case 'week':
                newDate.setDate(newDate.getDate() - 7)
                break

            case 'day':
                newDate.setDate(newDate.getDate() - 1)
                break
        }

        calendarStore.navigateToDate(newDate)
    }

    /**
     * Navega para o próximo período (mês, semana ou dia).
     * Sempre reseta o dia para o primeiro do mês ao trocar de mês.
     */
    const nextPeriod = () => {
        const newDate = new Date(calendarStore.currentDate)
        const view = calendarStore.currentView

        switch (view) {
            case 'month':
                newDate.setMonth(newDate.getMonth() + 1)
                newDate.setDate(1) // Evita overflow em meses com dias diferentes
                break

            case 'week':
                newDate.setDate(newDate.getDate() + 7)
                break

            case 'day':
                newDate.setDate(newDate.getDate() + 1)
                break
        }

        calendarStore.navigateToDate(newDate)
    }

    /**
     * Retorna o calendário para a data de hoje.
     * Usa uma cópia de thisDate para evitar efeitos colaterais.
     */
    const goToToday = () => {
        calendarStore.navigateToDate(new Date(thisDate))
    }

    /**
     * Navega diretamente para uma data específica
     */
    const goToDate = (date) => {
        if (date instanceof Date) {
            calendarStore.navigateToDate(new Date(date))
        } else if (typeof date === 'string') {
            calendarStore.navigateToDate(new Date(date))
        }
    }

    /**
     * Muda a visualização do calendário
     */
    const changeView = (view) => {
        calendarStore.changeView(view)
    }

    /**
     * Navega para uma data e muda a visualização simultaneamente
     */
    const goToDateWithView = (date, view) => {
        changeView(view)
        goToDate(date)
    }

    /**
     * Navega para o primeiro dia do mês atual
     */
    const goToStartOfMonth = () => {
        const newDate = new Date(calendarStore.currentDate)
        newDate.setDate(1)
        calendarStore.navigateToDate(newDate)
    }

    /**
     * Navega para o último dia do mês atual
     */
    const goToEndOfMonth = () => {
        const newDate = new Date(calendarStore.currentDate)
        newDate.setMonth(newDate.getMonth() + 1, 0) // Último dia do mês
        calendarStore.navigateToDate(newDate)
    }

    /**
     * Navega para o início da semana atual
     */
    const goToStartOfWeek = () => {
        const startOfWeek = getStartOfWeek(calendarStore.currentDate)
        calendarStore.navigateToDate(startOfWeek)
    }

    /**
     * Obtém informações úteis sobre o período atual
     */
    const currentPeriodInfo = computed(() => {
        const date = calendarStore.currentDate
        const view = calendarStore.currentView

        return {
            date: new Date(date),
            view,
            year: date.getFullYear(),
            month: date.getMonth(),
            day: date.getDate(),
            dayOfWeek: date.getDay(),
            monthName: months[date.getMonth()],
            weekdayName: weekdays[date.getDay()],
            isToday: isToday.value,
            isCurrentMonth: isCurrentMonth.value
        }
    })

    // Shortcuts para as funções da store (para compatibilidade)
    const { goToNext, goToPrevious } = calendarStore

    return {
        // Propriedades computadas
        currentPeriodTitle,
        isToday,
        isCurrentMonth,
        currentPeriodInfo,

        // Navegação principal
        previousPeriod,
        nextPeriod,
        goToToday,
        goToDate,

        // Navegação avançada
        goToDateWithView,
        goToStartOfMonth,
        goToEndOfMonth,
        goToStartOfWeek,

        // Controle de visualização
        changeView,

        // Shortcuts da store (métodos alternativos)
        goToNext,
        goToPrevious,

        // Acesso direto à store (se necessário)
        store: calendarStore
    }
}