export interface Page {
  description: string | null
  domainName: string
  editorVersion: string
  id: string
  imageUrl: string | null
  name: string
  projectId: string
  slug: string
  template: boolean
  type: string
  category: string
  url: string
  hex: string
  tags: Array<string>
  productIds?: Array<string>
}

export type PageCard = Pick<Page, 'imageUrl' | 'name' | 'type' | 'category' | 'hex'>
