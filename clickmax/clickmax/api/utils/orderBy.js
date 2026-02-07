export default function(scope) {
  return function orderBy(column, order) {
    const columnArray = column.split(',')
    const orderArray = order.split(',')

    const orderBy = columnArray.map((col, idx) => ({
      column: col.trim(),
      direction: orderArray[idx] ? orderArray[idx].trim() : 'ASC',
    }))

    return orderBy
  }
}
