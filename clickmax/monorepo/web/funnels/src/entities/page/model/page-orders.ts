export const pageOrders = {
  popular: 'popular',
  recent: 'recent',
  asc: 'asc',
  desc: 'desc',
} as const

export const orderParamMapping = {
  asc: { column: 'name', order: 'ASC' },
  desc: { column: 'name', order: 'DESC' },
  recent: { column: 'created_at', order: 'DESC' },
  popular: { column: 'popular', order: 'DESC' },
} as const
