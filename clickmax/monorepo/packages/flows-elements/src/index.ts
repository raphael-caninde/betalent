export * from './conditionals/index.js'
export * from './mappers/index.js'
export * from './steps/index.js'
export * from './triggers/index.js'
export * from './util/external.js'

import { Kind, type TSchema } from '@sinclair/typebox'
import * as Conditionals from './conditionals/index.js'
import * as Steps from './steps/index.js'
import * as Triggers from './triggers/index.js'
import { TriggerEvents } from './triggers/index.js'

/**
 * All schemas that are used as references in the project
 */
export function getAllRefSchemas() {
  return [
    ...Object.values(Steps),
    ...Object.values(Triggers),
    ...Object.values(Conditionals),
    ...TriggerEvents,
  ].filter((x) => typeof x === 'object' && Kind in x && '$id' in x) as TSchema[]
}
