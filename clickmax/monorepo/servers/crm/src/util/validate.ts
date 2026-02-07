import { Ajv } from 'ajv'
import addFormats from 'ajv-formats'

export const AjvInstance = new Ajv({
  strict: true,
  removeAdditional: 'all',
  allowUnionTypes: true,
})

//@ts-expect-error addFormats typed
addFormats(AjvInstance, [
  'date-time',
  'time',
  'date',
  'email',
  'hostname',
  'ipv4',
  'ipv6',
  'uri',
  'uri-reference',
  'uuid',
  'uri-template',
  'json-pointer',
  'relative-json-pointer',
  'regex',
])
