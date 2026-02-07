export function convertToCSV(data: any) {
  if (!data.length) return ''

  const headers = Object.keys(data[0])
  const csvRows = [
    headers.join(','),
    ...data.map((row: { [x: string]: any }) =>
      headers
        .map((fieldName) => JSON.stringify(row[fieldName] === null ? '' : row[fieldName]))
        .join(','),
    ),
  ]

  return csvRows.join('\n')
}
