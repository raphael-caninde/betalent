import { addDays, setHours, setMilliseconds, setMinutes, setSeconds } from 'date-fns'

export class DateBuilder {
  private date: Date

  constructor(date?: Date) {
    this.date = date ?? new Date()
  }

  getDate() {
    return this.date
  }

  backOneMonth() {
    this.date.setMonth(this.date.getMonth() - 1)
    return this
  }

  toISOString() {
    return this.date.toISOString().slice(0, 19).replace('T', ' ')
  }

  tomorrowAtMidnight() {
    const tomorrowAtMidnight = addDays(
      setMilliseconds(setSeconds(setMinutes(setHours(new Date(), 0), 0), 0), 0),
      1,
    )
    this.date = tomorrowAtMidnight
    return this
  }
}
