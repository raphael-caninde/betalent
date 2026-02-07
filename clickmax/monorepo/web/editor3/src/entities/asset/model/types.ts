export interface Asset {
  id: string
  path: string
  name: string
  type: string
  alt?: string
  folderId?: string
}

export interface Folder {
  id: string
  name: string
  isGlobal: boolean
  image: number
  video: number
  audio: number
  file: number
  code: number
  zip: number
  total: number
}

export interface Project {
  id: string
  image: number
  video: number
  audio: number
  file: number
  code: number
  zip: number
  total?: number
}
