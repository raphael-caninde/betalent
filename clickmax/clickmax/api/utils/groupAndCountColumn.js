export default function() {
  return function groupAndCountColumn({
    column,
    array,
  }) {
    const grouped = array.reduce((acc, item) => {
      const key = item[column]
      if (!acc[key]) {
        acc[key] = { key, count: 0 }
      }
      acc[key].count++
      return acc
    }, {})

    return Object.values(grouped)
  }
}
