export const recurrenceTypes = ['unique', 'signature'] as const

export type RecurrenceType = (typeof recurrenceTypes)[number]
