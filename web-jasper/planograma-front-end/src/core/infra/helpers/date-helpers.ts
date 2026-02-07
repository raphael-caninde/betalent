import { format } from 'date-fns'

export class DateHelpers {
  static isoToLocaleDateString(dateString?: string | null, locale?: string) {
    if (!dateString) return
    const [year, month, day] = dateString.split('T')[0].split('-')
    return new Date(Number(year), Number(month) - 1, Number(day)).toLocaleDateString(locale)
  }

  static isoToLocaleIso(dateString: string) {
    const [year, month, day] = dateString
      .split('T')[0]
      .split('-')
      .map((date) => {
        return Number(date)
      })
    return new Date(year, month - 1, day)
  }

  static localeToIsoDateString(dateString?: string | Date | null) {
    if (!dateString) return
    const date = new Date(dateString)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')

    const isoFormat = `${year}-${month}-${day}`

    return isoFormat
  }

  static formatDate(dateString: string) {
    const year = parseInt(dateString.substring(0, 4), 10)
    const month = parseInt(dateString.substring(4, 6), 10) - 1
    const day = parseInt(dateString.substring(6, 8), 10)

    const date = new Date(year, month, day)

    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }

  /**
   * Função para formatar uma data no formato "dd/MM/yyyy" a partir de uma string no formato "yyyy-MM-dd"
   * @param {string} dateString - A string de data no formato "yyyy-MM-dd"
   * @returns {string} A data formatada no formato "dd/MM/yyyy"
   */
  static formatDateCreatePlanogram(dateString: string) {
    const [year, month, day] = dateString.split(' ')[0].split('-')

    const date = new Date(Number(year), Number(month) - 1, Number(day))

    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    })
  }
}

export class TimeHelpers {
  static isoToLocaleTimeString(dateString: string, locale?: string) {
    return new Date(dateString).toLocaleTimeString(locale, {
      hour: '2-digit',
      minute: '2-digit'
    })
  }
}

export class DateTimeHelpers {
  static formatDateTime(dateString: string, locale?: string) {
    const formatedDateTime = dateString.replace('-', '')
    const date = DateHelpers.isoToLocaleDateString(formatedDateTime, locale)
    const time = TimeHelpers.isoToLocaleTimeString(formatedDateTime, locale)
    return date + ' - ' + time
  }

  static formatDateTimeWithSpace(utcDate: string | Date | null): string {
    if (!utcDate) return ''
    return format(new Date(utcDate), 'dd/MM/yyyy HH:mm')
  }

  /**
   *
   * @param dateString formato yyyy-mm-dd HH:mm:ss
   * @returns Retorna data no formato dd/mm/yyyy - HH:mm
   */
  static isoToLocateDateTimeString(dateString: string) {
    const date = new Date(dateString)

    return date
      .toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
      .replace(',', ' -')
  }

  static isoToLocateDateTimeString2(dateString: string) {
    const date = new Date(dateString)

    return date.toLocaleString('pt-BR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }
}
