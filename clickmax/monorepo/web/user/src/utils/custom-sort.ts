interface Orders {
  order: 'asc' | 'desc'
  type: string
}

export const customSort = (
  a: Record<string, string>,
  b: Record<string, string>,
  orders: Orders,
): number => {
  if (orders.order === 'asc') {
    return (a[orders.type] ?? '').localeCompare(b[orders.type] ?? '')
  }
  if (orders.order === 'desc') {
    return (b[orders.type] ?? '').localeCompare(a[orders.type] ?? '')
  }
  return 0
}
