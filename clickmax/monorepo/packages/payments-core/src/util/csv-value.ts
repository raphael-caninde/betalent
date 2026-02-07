const CSV_MUST_QUOTE_RE = /[",\n\r]/

function escapeCsvValue(str: string): string {
  str = str.replaceAll('"', '')
  if (CSV_MUST_QUOTE_RE.test(str)) {
    // Escape double quotes by doubling them and wrap in double quotes
    str = `"${str.replace(/"/g, '",')}"`
  }

  return str
}

/// TODO: utilizar alguma lib para fazer o parse
export function csvCell(rawValue?: string | number | null | boolean | Date) {
  if (typeof rawValue === 'undefined' || rawValue === null) return '-'
  if (typeof rawValue === 'number') return rawValue.toString()
  if (typeof rawValue === 'boolean') return rawValue ? '1' : '0'
  if (rawValue instanceof Date) return rawValue.toISOString()

  return escapeCsvValue(rawValue).trim()
}
