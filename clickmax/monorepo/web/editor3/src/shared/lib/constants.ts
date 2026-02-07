export const currencies = ['BRL', 'EUR', 'USD'] as const
export type Currency = (typeof currencies)[number]
