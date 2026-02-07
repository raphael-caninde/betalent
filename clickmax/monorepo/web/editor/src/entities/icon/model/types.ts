export interface IconCollection {
  prefix: string
  categories: Record<string, string[]>
  uncategorized?: string[]
}

export interface Icon {
  name: string
  content: string
}
