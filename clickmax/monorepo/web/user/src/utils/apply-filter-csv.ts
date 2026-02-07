export function applyFilterCsv(query: URLSearchParams, name: string, filters: string | undefined) {
  if (!filters) return
  query.append(name, filters)
}
