export type GenericRecord<T extends string> = Record<T, string>

export interface PageFilters {
  category: GenericRecord<string>
  themes: GenericRecord<string>
  color: GenericRecord<string>
  elements: GenericRecord<string>
}

export const pageTypes: Record<string, string>
export const webhookPlatforms: Record<string, string>
export const webhookPlatformsOutgoings: Record<string, string>
export const pageFilters: PageFilters
export const funnelFilters: Record<string, Record<string, string>>
export const funnelTemplateData: {
  key: string
  id: string
  imageUrl: string
  gradientImageUrl: string
  steps: number
  type: 'leadsOrContacts' | 'sales' | 'event' | 'highTicket'
}[]
export const pageBlockTypes: Record<string, string>
export const pageOrders: Record<string, string>
export const countries: Record<string, string>
export const browsers: Record<string, string>
export const platforms: Record<string, string>
export const systems: Record<string, string>
