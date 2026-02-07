/**
 * Valida um evento e retorna uma lista de mensagens de erro, se houver.
 *
 * @param {object} event - Evento a ser validado.
 * @returns {string[]} Lista de erros encontrados. Vazio se estiver válido.
 *
 * @example
 * const erros = validateEvent({ title: '', date: '', time: '', duration: 3 });
 * // erros = ['Título é obrigatório', 'Data é obrigatória', 'Horário é obrigatório', 'Duração deve estar entre 30 minutos à 2 horas']
 */
export const validateEvent = (event) => {
    const errors = [];
    if (!event.title || event.title.trim() === '') {
        errors.push('Título é obrigatório');
    }
    
    if (!event.date) {
        errors.push('Data é obrigatória');
    }

    if (!event.time) {
        errors.push('Horário é obrigatório');
    }

    if (event.duration && (event.duration < 0.5 || event.duration > 2)) {
        errors.push('Duração deve estar entre 30 minutos à 2 horas');
    }

    return errors;
};
