/**
 * @module calendarDateUtils
 * @description
 * Utilitários para manipulação e exibição de datas, dias da semana, meses e horários.
 * Fornece funções e constantes usadas em toda a aplicação de agenda/calendário.
 */

/**
 * Dias da semana em português, abreviados (iniciando por domingo).
 * @type {string[]}
 */
export const weekdays = [
    'Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'
];

/**
 * Meses do ano em português (indexados de 0 a 11).
 * @type {string[]}
 */
export const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

/**
 * Meses do ano abreviados em português (indexados de 0 a 11).
 * @type {string[]}
 */
export const monthsShort = [
    'Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun',
    'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'
];

/**
 * Data/hora do momento atual.
 * @type {Date}
 */
export const thisDate = new Date();

/**
 * Mês atual (0-11).
 * @type {number}
 */
export const thisMonth = thisDate.getMonth();

/**
 * Ano atual (ex: 2025).
 * @type {number}
 */
export const thisYear = thisDate.getFullYear();

/**
 * Nome do mês atual, em português.
 * @type {string}
 */
export const thisMonthName = months[thisMonth];

/**
 * Verifica se a data informada corresponde ao dia de hoje.
 *
 * @param {number} date - Dia do mês.
 * @param {number} month - Mês (0-11).
 * @param {number} year - Ano (ex: 2025).
 * @returns {boolean} true se for hoje.
 */
export const isToday = (date, month, year) => {
    const today = new Date();
    return (
        date === today.getDate() &&
        month === today.getMonth() &&
        year === today.getFullYear()
    );
};

/**
 * Retorna o primeiro dia (domingo) da semana da data fornecida.
 *
 * @param {Date|string} date - Data base.
 * @returns {Date} Data correspondente ao início da semana.
 */
export const getStartOfWeek = (date) => {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff));
};

/**
 * Formata uma data (string ISO ou Date) para o padrão pt-BR, por extenso.
 * Exemplo: '2025-07-24' => '24 de julho de 2025'
 *
 * @param {string|Date} dateString - Data a ser formatada.
 * @returns {string} Data formatada.
 */
export const formatDateDisplay = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
};

/**
 * Formata ano, mês e dia nos padrões 'YYYY-MM-DD' (útil para input de data).
 *
 * @param {number} year - Ano (ex: 2025).
 * @param {number} month - Mês (0-11).
 * @param {number} date - Dia do mês.
 * @returns {string} Data formatada (ex: '2025-07-24').
 */
export const formatDateForEvent = (year, month, date) => {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(date).padStart(2, '0')}`;
};

/**
 * Formata um horário (string) para o padrão 'HH:mm'.
 * Exemplo: '9:5' => '09:05'
 *
 * @param {string} time - Horário em formato 'HH:mm' ou 'H:mm'.
 * @returns {string} Horário formatado.
 */
export const formatHora = (time) => {
    if (!time) return '';
    const [h, m = '00'] = time.split(':');
    return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
};

// --- FUNÇÕES ADICIONADAS PARA CÁLCULOS DE LÓGICA ---

/**
 * Converte uma string de tempo 'HH:mm' para o total de minutos desde a meia-noite.
 * Crucial para cálculos de sobreposição de horários.
 *
 * @param {string} timeStr - A string de tempo no formato 'HH:mm'.
 * @returns {number} O total de minutos desde a meia-noite.
 */
export const timeToMinutes = (timeStr) => {
    if (!timeStr || !timeStr.includes(':')) return 0;
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
};

/**
 * Verifica se dois intervalos de tempo (representados como minutos) se sobrepõem.
 * Lógica fundamental para detecção de conflitos de agendamento.
 *
 * @param {number} startA - Início do primeiro intervalo.
 * @param {number} endA - Fim do primeiro intervalo.
 * @param {number} startB - Início do segundo intervalo.
 * @param {number} endB - Fim do segundo intervalo.
 * @returns {boolean} True se os intervalos se sobrepõem.
 */
export const intervalsOverlap = (startA, endA, startB, endB) => {
    return startA < endB && endA > startB;
};

/**
 * Mapeamento dos dias da semana em inglês para números JavaScript
 * @type {Object}
 */
const weekdayMap = {
    'sunday': 0,
    'monday': 1,
    'tuesday': 2,
    'wednesday': 3,
    'thursday': 4,
    'friday': 5,
    'saturday': 6
}

/**
 * Calcula a próxima data disponível baseada no dia da semana preferido do paciente
 * @param {string} weekday - Dia da semana em inglês (monday, tuesday, wednesday, thursday, friday, saturday, sunday)
 * @param {string} preferredTime - Horário preferido no formato HH:mm
 * @returns {string} Data no formato YYYY-MM-DD
 */
export const getNextWeekdayDate = (weekday, preferredTime = null) => {
    const today = new Date()
    const currentDay = today.getDay() // 0 = domingo, 1 = segunda, etc.
    
    // Converte o weekday string para número
    const targetDay = weekdayMap[weekday.toLowerCase()]
    
    // Se o weekday não for válido, retorna data de hoje
    if (targetDay === undefined) {
        console.warn(`Dia da semana inválido: ${weekday}`)
        return today.toISOString().split('T')[0]
    }
    
    let daysUntilTarget = targetDay - currentDay
    
    // Se o dia já passou nesta semana, pega da próxima semana
    if (daysUntilTarget < 0) {
        daysUntilTarget += 7
    }
    
    // Se é o mesmo dia da semana, verifica se o horário já passou
    if (daysUntilTarget === 0 && preferredTime) {
        const now = new Date()
        const [hours, minutes] = preferredTime.split(':')
        const preferredDateTime = new Date(today)
        preferredDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)
        
        // Se o horário já passou hoje, agenda para a próxima semana
        if (now >= preferredDateTime) {
            daysUntilTarget = 7
        }
    }
    
    const targetDate = new Date(today)
    targetDate.setDate(today.getDate() + daysUntilTarget)
    
    return targetDate.toISOString().split('T')[0]
}

/**
 * Encontra a próxima data de um dia da semana específico dentro do mês visualizado
 * @param {string} weekday - Dia da semana em inglês (monday, tuesday, etc.)
 * @param {Date} viewingMonth - Mês que está sendo visualizado
 * @param {string} preferredTime - Horário preferido no formato HH:mm
 * @returns {string} Data no formato YYYY-MM-DD
 */
export const getNextWeekdayInViewingMonth = (weekday, viewingMonth, preferredTime = null) => {
    const today = new Date()
    const viewingYear = viewingMonth.getFullYear()
    const viewingMonthIndex = viewingMonth.getMonth()

    const targetDay = weekdayMap[weekday.toLowerCase()]

    if (targetDay === undefined) {
        console.warn(`Dia da semana inválido: ${weekday}`)
        return today.toISOString().split('T')[0]
    }

    // Começa do primeiro dia do mês visualizado
    const firstDayOfMonth = new Date(viewingYear, viewingMonthIndex, 1)

    // Se estamos visualizando o mês atual, começamos de hoje ou do primeiro dia do mês
    let startDate = firstDayOfMonth
    if (viewingYear === today.getFullYear() && viewingMonthIndex === today.getMonth()) {
        startDate = new Date(Math.max(today.getTime(), firstDayOfMonth.getTime()))
    }

    // Encontra a próxima ocorrência do dia da semana no mês
    let targetDate = new Date(startDate)

    // Ajusta para o próximo dia da semana desejado
    const currentDay = targetDate.getDay()
    let daysUntilTarget = targetDay - currentDay

    if (daysUntilTarget < 0) {
        daysUntilTarget += 7
    }

    // Se é hoje e o horário já passou, pula para a próxima semana
    if (daysUntilTarget === 0 && preferredTime &&
        targetDate.toDateString() === today.toDateString()) {
        const [hours, minutes] = preferredTime.split(':')
        const preferredDateTime = new Date(today)
        preferredDateTime.setHours(parseInt(hours), parseInt(minutes), 0, 0)

        if (today >= preferredDateTime) {
            daysUntilTarget = 7
        }
    }

    targetDate.setDate(targetDate.getDate() + daysUntilTarget)

    // Se a data calculada passou do mês visualizado, pega a primeira ocorrência do próximo mês
    if (targetDate.getMonth() !== viewingMonthIndex) {
        // Se não encontrou no mês atual, pega a primeira ocorrência do mês
        targetDate = new Date(viewingYear, viewingMonthIndex, 1)
        const firstDayOfWeek = targetDate.getDay()
        let daysToAdd = targetDay - firstDayOfWeek

        if (daysToAdd < 0) {
            daysToAdd += 7
        }

        targetDate.setDate(1 + daysToAdd)

        // Se ainda assim passou do mês, retorna a data de hoje
        if (targetDate.getMonth() !== viewingMonthIndex) {
            return today.toISOString().split('T')[0]
        }
    }

    return targetDate.toISOString().split('T')[0]
}