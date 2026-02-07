export default function() {
  return function buildWhereInQuery({
    query,
    conditions,
  }) {
    for (const key in conditions) {
      if (conditions[key] !== null) {
        const values = conditions[key].split(',')
        query.whereIn(key, values)
      }
    }
  }
}
