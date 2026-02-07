import { randomUUID } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { type CollectedIdsSchema, collectIds, type StepSchema } from '../../src/index.js'
import { extractOwnedIds } from '../../src/mappers/extract.js'
import { filterOwnedIds } from '../../src/mappers/filter.js'
import type { SchemaKeys, StepForType } from '../../src/mappers/utils.js'

/** UUID original */
const O_UUID: string = randomUUID()
/** UUID trocado */
const R_UUID: string = randomUUID()
/** UUID do ownerId para testes */
const ID_UUID: string = randomUUID()

const data = [
  // trigger
  {
    value: {
      id: ID_UUID,
      type: 'trigger',
      input: {
        type: 'whatsapp',
      },
      triggerEvent: 'hermes.whatsapp.chat.start.v1',
      triggerEventMatch: {
        instanceAllocationId: O_UUID,
      },
    },
    extracted: {
      triggerEventMatch: {
        instanceAllocationId: true,
      },
    },
    override: {
      triggerEventMatch: {
        instanceAllocationId: R_UUID,
      },
    },
    result: {
      id: ID_UUID,
      type: 'trigger',
      input: {
        type: 'whatsapp',
      },
      triggerEvent: 'hermes.whatsapp.chat.start.v1',
      triggerEventMatch: {
        instanceAllocationId: R_UUID,
      },
    },
    ids: {
      instanceAllocationId: new Set([O_UUID]),
    },
  },

  // send_message
  {
    value: {
      id: ID_UUID,
      type: 'send_message',
      input: {
        type: 'email',
        emailSenderSignatureId: O_UUID,
        message: {
          content: 'asd',
          subject: 'asd',
          type: 'html',
        },
        target: {
          messageId: O_UUID,
        },
      },
    },
    extracted: {
      input: {
        emailSenderSignatureId: true,
        target: {
          messageId: 'remove',
        },
      },
    },
    override: {
      input: {
        emailSenderSignatureId: R_UUID,
      },
    },
    result: {
      id: ID_UUID,
      type: 'send_message',
      input: {
        type: 'email',
        emailSenderSignatureId: R_UUID,
        message: {
          content: 'asd',
          subject: 'asd',
          type: 'html',
        },
        target: {},
      },
    },
    ids: {
      emailSenderSignatureId: new Set([O_UUID]),
    },
  },

  // actions
  {
    value: {
      id: ID_UUID,
      type: 'action',
      action: 'addContactToList',
      input: {
        listId: O_UUID,
      },
    },
    extracted: {
      input: {
        listId: true,
      },
    },
    override: {
      input: {
        listId: R_UUID,
      },
    },
    result: {
      id: ID_UUID,
      type: 'action',
      action: 'addContactToList',
      input: {
        listId: R_UUID,
      },
    },
    ids: {
      listId: new Set([O_UUID]),
    },
  },
  {
    value: {
      id: ID_UUID,
      type: 'action',
      action: 'addTag',
      input: {
        tagId: O_UUID,
      },
    },
    extracted: {
      input: {
        tagId: true,
      },
    },
    override: {
      input: {
        tagId: R_UUID,
      },
    },
    result: {
      id: ID_UUID,
      type: 'action',
      action: 'addTag',
      input: {
        tagId: R_UUID,
      },
    },
    ids: {
      tagId: new Set([O_UUID]),
    },
  },

  // invoke
  {
    value: {
      id: ID_UUID,
      type: 'invoke',
      input: {
        flowId: O_UUID,
        origin: 'asd',
        data: {},
      },
    },
    extracted: {
      input: {
        flowId: true,
      },
    },
    override: {
      input: {
        flowId: R_UUID,
      },
    },
    result: {
      id: ID_UUID,
      type: 'invoke',
      input: {
        flowId: R_UUID,
        origin: 'asd',
        data: {},
      },
    },
    ids: {
      flowId: new Set([O_UUID]),
    },
  },

  // collect
  {
    value: {
      id: ID_UUID,
      type: 'collect',
      input: {
        field: 'email',
      },
      target: {},
    },
    extracted: {},
    override: {},
    result: 'same',
    ids: {},
  },

  // conditionals
  {
    value: {
      id: ID_UUID,
      type: 'conditional',
      input: {
        mode: 'OR',
        statements: [
          {
            type: 'matchLeadAttribute',
            name: 'email',
            value: 'asd',
          },
        ],
      },
      target: {},
    },
    extracted: {},
    override: {},
    result: 'same',
    ids: {},
  },
  {
    value: {
      id: ID_UUID,
      type: 'conditional',
      input: {
        mode: 'OR',
        statements: [
          {
            type: 'tagApplied',
            tagId: O_UUID,
          },
          {
            type: 'matchLeadAttribute',
            name: 'email',
            value: 'asd',
          },
          {
            type: 'pageVisited',
            pageId: O_UUID,
          },
        ],
      },
      target: {},
    },
    extracted: {
      input: {
        statements: {
          0: { tagId: true },
          2: { pageId: true },
        },
      },
    },
    override: {
      input: {
        statements: {
          0: { tagId: R_UUID },
          2: { pageId: R_UUID },
        },
      },
    },
    result: {
      id: ID_UUID,
      type: 'conditional',
      input: {
        mode: 'OR',
        statements: [
          {
            type: 'tagApplied',
            tagId: R_UUID,
          },
          {
            type: 'matchLeadAttribute',
            name: 'email',
            value: 'asd',
          },
          {
            type: 'pageVisited',
            pageId: R_UUID,
          },
        ],
      },
      target: {},
    },
    ids: {
      tagId: new Set([O_UUID]),
      pageId: new Set([O_UUID]),
    },
  },
] as const satisfies {
  [K in StepSchema['type']]: {
    value: StepForType<K>
    extracted: SchemaKeys<StepForType<K>>
    override: any
    result: StepForType<K> | 'same'
    ids: Record<string, Set<string>>
  }
}[StepSchema['type']][]

describe('extractOwnedIds()', () => {
  for (const { value, extracted } of data) {
    const trueCount = JSON.stringify(extracted).match(/true|remove|/g)?.length || 0

    it(`Extracted keys for ${value.type} with ${trueCount} ids.`, () => {
      const id = randomUUID()
      const cloned = structuredClone({ ...value, id })
      expect(extractOwnedIds(cloned), value.type).toStrictEqual({ id, ...extracted })
    })
  }
})

describe('filterOwnedIds()', () => {
  for (const { value, override, result } of data) {
    const trueCount = JSON.stringify(override).split(R_UUID).length - 1

    it(`Replaces ${value.type} with ${trueCount} uuids.`, () => {
      const id = randomUUID()

      const cloned = structuredClone({ ...value, id })
      filterOwnedIds(cloned, override)

      expect(cloned, value.type).toStrictEqual({ ...(result === 'same' ? value : result), id })
    })
  }
})

describe('collectIds()', () => {
  for (const { value, ids } of data) {
    const trueCount = JSON.stringify(ids).split(O_UUID).length - 1

    it(`Collect all ids for ${value.type} with ${trueCount} uuids.`, () => {
      const source: CollectedIdsSchema = {}

      collectIds(source, value)

      expect(source, value.type).toStrictEqual(ids)
    })
  }
})
