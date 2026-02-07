import type { Insertable, Selectable, Updateable } from 'kysely'
import type { DocumentTypeTable } from '~/server/database/types'

export type DocumentType = Selectable<DocumentTypeTable>
export type UpdateDocumentType = Updateable<DocumentTypeTable>
export type NewDocumentType = Insertable<DocumentTypeTable>
