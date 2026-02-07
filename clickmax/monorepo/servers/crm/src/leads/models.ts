import {
  DateSchema,
  EmailSchema,
  Nullable,
  PaginateInputSchema,
  TelephoneSchema,
  Uuid,
} from '@clickmax/models/base'
import {
  AddressSchema,
  CrmListFilterSchema,
  GenderSchema,
  LeadSubmissionsSchema,
  LeadsOrderBy,
  LeadsSchema,
  ListsSchema,
  TagsSchema,
} from '@clickmax/models/crm'
import { IntervalRecurrenceSchema, SubscriptionsStatusSchema } from '@clickmax/models/payments'
import { OfferCurrencySchema, OfferTypeSchema } from '@clickmax/models/products'
import { TransactionTypeSchema } from '@clickmax/payments-events'
import { type Static, Type } from '@sinclair/typebox'
import { IngestTokenSchema } from '../ingest/models.js'
import { AjvInstance } from '../util/validate.js'

// TODO substituir por SearchLeadsByFilterSchema
export type ListLeadsWithKanbanSchema = Static<typeof ListLeadsWithKanbanSchema>
export const ListLeadsWithKanbanSchema = PaginateInputSchema({
  email: Type.Optional(EmailSchema),
  tagIds: Type.Array(Uuid),
  orderBy: Type.Optional(LeadsOrderBy),
  emptyEmail: Type.Optional(Type.Boolean()),
  emptyTelephone: Type.Optional(Type.Boolean()),
})

export type SearchLeadsByFilterSchema = Static<typeof SearchLeadsByFilterSchema>
export const SearchLeadsByFilterSchema = PaginateInputSchema({
  filter: Type.Optional(CrmListFilterSchema),
  paymentsFilter: Type.Optional(
    Type.Partial(
      Type.Object({
        utm_campaign: Type.Optional(Type.Array(Type.String())),
        utm_content: Type.Optional(Type.Array(Type.String())),
        utm_medium: Type.Optional(Type.Array(Type.String())),
        utm_source: Type.Optional(Type.Array(Type.String())),
        utm_term: Type.Optional(Type.Array(Type.String())),

        productName: Type.Optional(Type.String()),

        subscriptionStatus: Type.Optional(Type.Array(SubscriptionsStatusSchema)),
        subscriptionPlan: Type.Optional(IntervalRecurrenceSchema),
        recurrenceFrequency: Type.Optional(IntervalRecurrenceSchema),
        searchTransactionCode: Type.Optional(Type.String()),
        transactionType: Type.Optional(Type.Array(TransactionTypeSchema)),

        transactionStatus: Type.Optional(
          Type.Array(
            Type.Union([
              Type.Literal('paid'),
              Type.Literal('pending'),
              Type.Literal('failed'),
              Type.Literal('canceled'),
            ]),
          ),
        ),

        offerType: Type.Optional(OfferTypeSchema),
        offerCurrency: Type.Optional(OfferCurrencySchema),
        offerIds: Type.Optional(Type.Array(Uuid)),
        productIds: Type.Optional(Type.Array(Uuid)),
        projectIds: Type.Optional(Type.Array(Uuid)),

        transactionRecurrence: Type.Union([Type.Literal('Recurrent'), Type.Literal('OneTime')]),

        lastPurchaseDate: Type.Object({
          from: Type.Optional(DateSchema),
          to: Type.Optional(DateSchema),
        }),

        transactionCreatedAt: Type.Object({
          from: Type.Optional(DateSchema),
          to: Type.Optional(DateSchema),
        }),

        subscriptionCreatedAt: Type.Object({
          from: Type.Optional(DateSchema),
          to: Type.Optional(DateSchema),
        }),

        numberOfPurchases: Type.Object({
          min: Type.Optional(Type.Number({ minimum: 0 })),
          max: Type.Optional(Type.Number({ minimum: 0 })),
        }),
        lastPurchaseValue: Type.Object({
          min: Type.Optional(Type.Number({ minimum: 0 })),
          max: Type.Optional(Type.Number({ minimum: 0 })),
        }),
        averageTicket: Type.Object({
          min: Type.Optional(Type.Number({ minimum: 0 })),
          max: Type.Optional(Type.Number({ minimum: 0 })),
        }),
        lifeTimeValue: Type.Object({
          min: Type.Optional(Type.Number({ minimum: 0 })),
          max: Type.Optional(Type.Number({ minimum: 0 })),
        }),
      }),
    ),
  ),
  orderBy: Type.Optional(LeadsOrderBy),
  emptyEmail: Type.Optional(Type.Boolean()),
  emptyTelephone: Type.Optional(Type.Boolean()),
})

export type CreateLeadWithIngestTokenSchema = Static<typeof CreateLeadWithIngestTokenSchema>
export const CreateLeadWithIngestTokenSchema = Type.Composite([
  IngestTokenSchema,
  Type.Object({
    referer: Type.String(),
  }),
])

export type CreateLeadManualSchema = Static<typeof CreateLeadManualSchema>
export const CreateLeadManualSchema = Type.Object({
  visitorId: Type.Optional(Type.String()),
  projectId: Type.Optional(Uuid),
  pageId: Type.Optional(Uuid),
  name: Type.String(),
  email: Type.Optional(EmailSchema),
  telephone: Type.Optional(TelephoneSchema),
  tagIds: Type.Optional(Type.Array(Uuid)),
})

export type ImportInternalLeadSchema = Static<typeof ImportInternalLeadSchema>
export const ImportInternalLeadSchema = Type.Composite([
  Type.Object({
    email: EmailSchema,
  }),
  Type.Partial(Type.Pick(LeadsSchema, ['name', 'telephone', 'city', 'state', 'address'])),
  Type.Partial(
    Type.Pick(LeadSubmissionsSchema, [
      'utmCampaign',
      'utmContent',
      'utmMedium',
      'utmSource',
      'utmTerm',
    ]),
  ),
])

export type GetOrCreateLeadManualWithTagNamesSchema = Static<
  typeof GetOrCreateLeadManualWithTagNamesSchema
>
export const GetOrCreateLeadManualWithTagNamesSchema = Type.Object({
  tagNames: Type.Array(Type.String({ default: [] })),
  ownerId: Uuid,
  lead: ImportInternalLeadSchema,
})

export type CreateManyLeadsManuallyWithTagNamesSchema = Static<
  typeof CreateManyLeadsManuallyWithTagNamesSchema
>
export const CreateManyLeadsManuallyWithTagNamesSchema = Type.Object({
  tagNames: Type.Array(Type.String()),
  ownerId: Uuid,
  leads: Type.Array(ImportInternalLeadSchema),
})

export type UpdateLeadSchema = Static<typeof UpdateLeadSchema>
export const UpdateLeadSchema = Type.Object({
  id: Uuid,
  name: Type.Optional(Type.String()),
  email: Type.Optional(EmailSchema),
  telephone: Type.Optional(TelephoneSchema),
  address: Type.Optional(AddressSchema),
  city: Type.Optional(Type.String()),
  state: Type.Optional(Type.String()),
  profession: Type.Optional(Type.String()),
  language: Type.Optional(Type.String()),
  genderIdentity: Type.Optional(GenderSchema),
  document: Type.Optional(Type.String()),
  birthday: Type.Optional(DateSchema),
})

export type SimpleLeadsSchema = Static<typeof SimpleLeadsSchema>
export const SimpleLeadsSchema = Type.Composite([
  Type.Pick(LeadsSchema, [
    'id',
    'name',
    'email',
    'telephone',
    'createdAt',
    'updatedAt',
    'projectId',
    'emailStatus',
  ]),
  Type.Object({ projectName: Nullable(Type.String()) }),
])

export type LeadsWithDealsSchema = Static<typeof LeadsWithDealsSchema>
export const LeadsWithDealsSchema = Type.Composite([
  SimpleLeadsSchema,
  Type.Object({
    tags: Type.Array(Type.Pick(TagsSchema, ['id', 'name', 'color'])),
  }),
  Type.Object({
    submissions: Type.Array(
      Type.Pick(LeadSubmissionsSchema, [
        'utmCampaign',
        'utmContent',
        'utmMedium',
        'utmSource',
        'utmTerm',
      ]),
    ),
  }),
  Type.Object({
    address: Nullable(AddressSchema),
  }),
  Type.Object({
    lists: Type.Optional(Type.Array(ListsSchema)),
  }),
  Type.Optional(
    Type.Object({
      lifetimeValue: Type.Optional(Type.Number()),
      ticketAverage: Type.Optional(Type.Number()),
      lastBuy: Nullable(Type.Optional(DateSchema)),
      lastBuyPrice: Type.Optional(Type.Number()),
      purchasesCount: Type.Optional(Type.Number()),
      productsCount: Type.Optional(Type.Number()),
    }),
  ),
])

export type LeadProductEntry = {
  product: {
    id: string
    name: string
  }
  transactions: {
    code: string
    createdAt: Date
    offer: string
    offerName: string
    type: string
    value: number
    status: string
    commission: number
    statusLabel: string
    paymentMethodIcon: string
  }[]
  LTV: number
  qtdPaidTransactions: number
  isRecurrent: boolean
  recurrence: string | null
  offerPrice: number
  offerHash: string
}

export type GetLeadPaymentsSchema = Static<typeof GetLeadPaymentsSchema>

const LeadTransactionSchema = Type.Object({
  code: Type.String(),
  shortenCode: Type.String(),
  createdAt: Type.String({ format: 'date-time' }),
  offer: Uuid,
  offerName: Type.String(),
  offerHash: Type.String(),
  offerPrice: Type.Number(),
  ownerId: Type.String(),
  isRecurrent: Type.Boolean(),
  recurrence: Nullable(Type.String()),
  value: Type.Number(),
  type: Type.String(),
  status: Type.String(),
  commission: Type.Number(),
  statusLabel: Type.String(),
  paymentMethodIcon: Type.String(),
})

const LeadProductWithTransactionsSchema = Type.Object({
  product: Type.Object({
    id: Uuid,
    name: Type.String(),
    qtdPaidTransactions: Type.Number(),
    LTV: Type.Number(),
  }),
  transactions: Type.Array(LeadTransactionSchema),
})

export const GetLeadPaymentsSchema = Type.Object({
  data: Type.Object({
    qtdProducts: Type.Number(),
    qtdTransactions: Type.Number(),
    LTV: Type.Number(),
    avgTicket: Type.Number(),
    products: Type.Array(LeadProductWithTransactionsSchema),
  }),
})

export type ListLeadsWithKanbanGroupedByTagsOutputSchema = Static<
  typeof ListLeadsWithKanbanGroupedByTagsOutputSchema
>
export const ListLeadsWithKanbanGroupedByTagsOutputSchema = Type.Object({
  tagId: Uuid,
  tagName: Type.String(),
  tagColor: Type.String(),
  totalLeads: Type.Number(),
  // TODO trocar para LeadsWithDealsSchema
  leads: Type.Array(SimpleLeadsSchema),
})

export type LeadsToImportSchema = Static<typeof LeadsToImportSchema>
export const LeadsToImportSchema = Type.Object({
  nome: Type.String(),
  email: EmailSchema,
  telefone: Type.Optional(TelephoneSchema),
  data: Type.Optional(DateSchema),
})

export const LeadsToImportSchemaValidator =
  AjvInstance.compile<LeadsToImportSchema>(LeadsToImportSchema)

export type KanbanSettingsWithTagsSchema = Static<typeof KanbanSettingsWithTagsSchema>
export const KanbanSettingsWithTagsSchema = Type.Object({
  id: Uuid,
  name: Type.String(),
  description: Nullable(Type.String()),
  isMain: Type.Boolean(),
  color: Type.Optional(Type.String({ maxLength: 6 })),
  tags: Type.Array(Type.Pick(TagsSchema, ['id', 'name', 'color'])),
})

export type CreateKanbanSettingsSchema = Static<typeof CreateKanbanSettingsSchema>
export const CreateKanbanSettingsSchema = Type.Object({
  name: Type.String(),
  description: Type.Optional(Type.String()),
  color: Type.Optional(Type.String({ maxLength: 6 })),
  tags: Type.Array(Uuid, { minItems: 1 }),
  isMain: Type.Optional(Type.Boolean()),
})

export type TurnKanbanSettingIntoMainSchema = Static<typeof TurnKanbanSettingIntoMainSchema>
export const TurnKanbanSettingIntoMainSchema = Type.Object({
  id: Uuid,
})

export type UpdateKanbanSettingsSchema = Static<typeof UpdateKanbanSettingsSchema>
export const UpdateKanbanSettingsSchema = Type.Object({
  id: Uuid,
  name: Type.Optional(Type.String()),
  description: Type.Optional(Type.String()),
  color: Type.Optional(Type.String({ maxLength: 6 })),
})

export type SetTagsOnKanbanSettingsSchema = Static<typeof SetTagsOnKanbanSettingsSchema>
export const SetTagsOnKanbanSettingsSchema = Type.Object({
  id: Uuid,
  tags: Type.Array(Uuid, { minItems: 1 }),
})

export type ImportLeadCsvOutputSchema = Static<typeof ImportLeadCsvOutputSchema>
export const ImportLeadCsvOutputSchema = Type.Object({
  metrics: Type.Object({
    total: Type.Number(),
    success: Type.Number(),
    tagsApplied: Type.Number(),
    failedWithDuplicatedEmail: Type.Number(),
  }),
  validationErrors: Type.Array(
    Type.Object({
      line: Type.Number(),
      errorMessage: Type.String(),
    }),
  ),
})

export type GetLeadByIdSchema = Static<typeof GetLeadByIdSchema>
export const GetLeadByIdSchema = Type.Composite([
  Type.Omit(LeadsWithDealsSchema, [
    'lifetimeValue',
    'ticketAverage',
    'lastBuy',
    'lastBuyPrice',
    'purchasesCount',
    'productsCount',
  ]),
  Type.Object({
    birthday: Type.Optional(DateSchema),
    document: Type.Optional(Type.String()),
  }),
  Type.Object({ address: Nullable(AddressSchema) }),
])

export type HasUtmSchema = Static<typeof HasUtmSchema>
export const HasUtmSchema = Type.Partial(
  Type.Pick(LeadSubmissionsSchema, [
    'utmCampaign',
    'utmContent',
    'utmMedium',
    'utmSource',
    'utmTerm',
  ]),
)

export type SearchLeadsArchivedSchema = Static<typeof SearchLeadsArchivedSchema>
export const SearchLeadsArchivedSchema = PaginateInputSchema({
  filter: Type.Optional(Type.Pick(CrmListFilterSchema, ['searchText'])),
  orderBy: Type.Optional(LeadsOrderBy),
})

export type LeadsArchivedSchema = Static<typeof LeadsArchivedSchema>
export const LeadsArchivedSchema = Type.Pick(LeadsSchema, [
  'id',
  'name',
  'email',
  'telephone',
  'createdAt',
  'projectId',
  'emailStatus',
  'deletedAt',
  'document',
])
