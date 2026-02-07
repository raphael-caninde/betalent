export interface SelectOption<T> {
  value: T
  label: string
}

export function SelectOptionsFromDictionary<const T extends string>(dict: Record<T, string>) {
  return Object.entries(dict).map(([value, label]) => ({ value, label }) as SelectOption<T>)
}
