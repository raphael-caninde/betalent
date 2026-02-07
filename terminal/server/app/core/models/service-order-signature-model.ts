import type { Insertable, Selectable, Updateable } from 'kysely'
import type { ServiceOrderSignatureTable } from '~/server/database/types'

export type ServiceOrderSignature = Selectable<ServiceOrderSignatureTable>
export type NewServiceOrderSignature = Insertable<ServiceOrderSignatureTable>
export type ServiceOrderSignatureUpdate = Updateable<ServiceOrderSignatureTable>
