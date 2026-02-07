export interface DocumentTypeDTO {
  name: string
  description?: string
}

export interface UpdateDocumentTypeDTO extends DocumentTypeDTO {
  id: string
}
