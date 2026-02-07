export type Assets = {
  id: string
  name: string
  path: string
  alt: string
  type: 'image' | 'video' | 'document'
  size: number
  folderId: string
  userId: string
  createdAt: string
  updatedAt: string
  relations: {
    folder: Record<string, unknown>
  }
  addedAt: string
  folderName: string
  associations: {
    projectIds: string[]
    productIds: string[]
    affiliateIds: string[]
  }
}

export type ProjectSummary = {
  id: string
  image: number
  video: number
  audio: number
  file: number
  code: number
  zip: number
  total: number
}

export type Folder = {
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
  projectId: null
  userId: string
  createdAt: string
  updatedAt: string
  deletedAt: null
}

export type AssetsListResponse = {
  data: Assets[]
  meta: {
    countItens: number
    countPages: number
    perPage: string
  }
}

export type ListFoldersResponse = Folder[]

export type ShowFolderResponse = Folder

export type ProjectAssetsResponse = {
  project: ProjectSummary
  folders: Folder[]
}
