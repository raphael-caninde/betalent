declare global {
  interface Window {
    countdown: any
  }
}
;(() => {
  interface RemainingTime {
    years: number
    months: number
    weeks: number
    days: number
    hours: number
    minutes: number
    seconds: number
  }

  function addCountdownScript() {
    const countdownJs = document.createElement('script')
    countdownJs.type = 'text/javascript'
    countdownJs.src = 'https://cdn.jsdelivr.net/gh/mckamey/countdownjs@master/countdown.min.js'
    countdownJs.onload = () => initStopwatch()

    firstScriptTag.parentNode?.insertBefore(countdownJs, firstScriptTag)
  }

  function initStopwatch() {
    const stopwatchReferences = new Map<string, Stopwatch>()

    const units: Array<keyof RemainingTime> = [
      'years',
      'months',
      'weeks',
      'days',
      'hours',
      'minutes',
      'seconds',
    ]
    const labels: Record<keyof RemainingTime, { singular: string; plural: string }> = {
      days: { plural: 'Dias', singular: 'Dia' },
      hours: { plural: 'Horas', singular: 'Hora' },
      minutes: { plural: 'Minutos', singular: 'Minuto' },
      months: { plural: 'Meses', singular: 'Mês' },
      seconds: { plural: 'Segundos', singular: 'Segundo' },
      weeks: { plural: 'Semanas', singular: 'Semana' },
      years: { plural: 'Anos', singular: 'Ano' },
    }

    function padLeft(number: number) {
      return number.toString().padStart(2, '0')
    }

    function toNumber(value?: string) {
      if (!value) return 0

      return Number.isNaN(+value) ? 0 : +value
    }

    class Stopwatch {
      element: HTMLDivElement
      private interval: NodeJS.Timeout | undefined

      constructor(element: HTMLDivElement) {
        this.element = element
      }

      setup() {
        stopwatchReferences.set(this.element.id, this)

        const endDateAttribute = this.element.getAttribute('data-end-date') || ''
        const endTimeAttribute = this.element.getAttribute('data-end-time') || ''

        const [hours, minutes] = endTimeAttribute.split(':')
        const [year, month, day] = endDateAttribute.split('-')

        const endDate = new Date()
        endDate.setFullYear(
          toNumber(year),
          toNumber(month) > 0 ? toNumber(month) - 1 : 0,
          toNumber(day),
        )
        endDate.setHours(toNumber(hours))
        endDate.setMinutes(toNumber(minutes))
        endDate.setSeconds(0)

        if (isEditor) {
          this.displayRemainingTime(this.calculateRemainingTime(endDate))
        } else {
          this.interval = setInterval(() => {
            const time = this.calculateRemainingTime(endDate)

            const keepRunning = Object.values(time).some((value) => value > 0)

            this.displayRemainingTime(time)

            if (!keepRunning) {
              this.onComplete()

              return
            }
          }, 1000)
        }
      }

      private calculateRemainingTime(endDate: Date): RemainingTime {
        const countdown = window.countdown

        const visibleUnits = units
          .filter((unit) => this.unitIsVisible(unit))
          .map((unit) => countdown[unit.toUpperCase()] as number)

        const currentDate = new Date()
        const { seconds, minutes, hours, days, weeks, months, years } = countdown(
          currentDate,
          endDate,
          visibleUnits.reduce((acc, value) => acc | value, 0),
        )

        const isPast = currentDate.getTime() > endDate.getTime()

        const _toNumber = (value: string) => (isPast ? 0 : toNumber(value))

        return {
          seconds: _toNumber(seconds),
          minutes: _toNumber(minutes),
          hours: _toNumber(hours),
          days: _toNumber(days),
          weeks: _toNumber(weeks),
          months: _toNumber(months),
          years: _toNumber(years),
        }
      }

      private displayRemainingTime(time: RemainingTime) {
        units.forEach((unit) => {
          const valueElement = this.getValueElement(unit)
          const value = padLeft(time[unit])

          const labelElement = this.getLabelElement(unit)
          const labelValues = labels[unit]
          const showLabelInSingular = +value === 1

          if (labelElement) {
            labelElement.innerText = showLabelInSingular ? labelValues.singular : labelValues.plural
          }

          if (valueElement && valueElement.innerText !== value) {
            valueElement.innerText = value
          }
        })
      }

      private getUnitElement(unit: string) {
        return this.element.querySelector(`[data-unit="${unit}"]`)
      }

      private getValueElement(unit: string) {
        const block = this.getUnitElement(unit)
        return block?.querySelector<HTMLParagraphElement>('.cm-stopwatch-value')
      }

      private getLabelElement(unit: string) {
        const block = this.getUnitElement(unit)
        return block?.querySelector<HTMLParagraphElement>('.cm-stopwatch-label')
      }

      private unitIsVisible(unit: string) {
        return !!this.getUnitElement(unit)?.classList.contains('visible-block')
      }

      private getElementsFromStringId(stringId: string) {
        const elementsId = stringId.split(',')
        return elementsId.map((id) => document.getElementById(id)).filter(Boolean)
      }

      private hideElements() {
        const elements = this.getElementsFromStringId(this.element.getAttribute('data-hide') || '')

        elements.forEach((element) => {
          element?.classList.add('not-visible')
        })
      }

      private showElements() {
        const elements = this.getElementsFromStringId(this.element.getAttribute('data-show') || '')

        elements.forEach((element) => {
          element?.classList.remove('not-visible', 'start-hidden')
        })
      }

      private onComplete() {
        this.hideElements()
        this.showElements()
        this.dispose()
      }

      dispose() {
        stopwatchReferences.delete(this.element.id)

        clearInterval(this.interval)

        this.interval = undefined
      }
    }

    document.querySelectorAll<HTMLDivElement>('.cm-stopwatch').forEach((element) => {
      new Stopwatch(element).setup()
    })

    if (isEditor) {
      window.parent?.addEventListener('setup-stopwatch', (event) => {
        const customEvent = event as CustomEvent<string>

        const stopwatch = stopwatchReferences.get(customEvent.detail)

        if (stopwatch) {
          stopwatch.dispose()
          stopwatch.setup()

          return
        }

        const stopwatchElement = document.getElementById(customEvent.detail) as HTMLDivElement

        if (!stopwatchElement) return

        new Stopwatch(stopwatchElement).setup()
      })
    }
  }

  addCountdownScript()
})()
