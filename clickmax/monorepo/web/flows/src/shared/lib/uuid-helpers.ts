import * as uuid from 'uuid'

export const isValidUuid = (id?: string | null) => !!id && uuid.validate(id) && id !== uuid.NIL
