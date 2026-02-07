export const productUrlType = ['internal', 'external'] as const

export type ProductUrlType = (typeof productUrlType)[number]
