export const productDeliverable = {
  link: 'link',
  file: 'file',
  event: 'event',
  membership: 'membership',
} as const

export type ProductDeliverableType = keyof typeof productDeliverable
