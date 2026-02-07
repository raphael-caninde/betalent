export const customSort = (a, b, orders) => {
  if (orders.order === 'asc') {
    return a[orders.type]?.localeCompare(b[orders.type])
  } else if (orders.order === 'desc') {
    return b[orders.type]?.localeCompare(a[orders.type])
  } else {
    return 0
  }
}
