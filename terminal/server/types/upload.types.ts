export interface FilePart {
  name: string
  filename?: string
  type: string
  data: ArrayBuffer
}

export interface UploadedFile {
  id: string
  fileName: string
  url: string
  mimeType: string
  size: number
  key: string
}

export interface FieldPart {
  name: string
  value: string
  data: string | Buffer | Uint8Array
}

export type Part = FieldPart | FilePart
