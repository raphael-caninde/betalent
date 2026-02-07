import { Readable } from 'node:stream'
import { tp } from '@clickmax/api-utils'
import { CrmLeadCreateV1 } from '@clickmax/crm-events'
import { PaginateOutputSchema, Uuid } from '@clickmax/models/base'
import { CrmListFilterSchema } from '@clickmax/models/crm'
import type { MultipartFile } from '@fastify/multipart'
import { httpErrors } from '@fastify/sensible'
import { Type } from '@sinclair/typebox'
import { LeadAndDealIdSchema } from '../ingest/models.js'
import {
  CreateKanbanSettingsSchema,
  CreateLeadManualSchema,
  CreateLeadWithIngestTokenSchema,
  CreateManyLeadsManuallyWithTagNamesSchema,
  GetLeadByIdSchema,
  GetLeadPaymentsSchema,
  GetOrCreateLeadManualWithTagNamesSchema,
  ImportLeadCsvOutputSchema,
  KanbanSettingsWithTagsSchema,
  LeadsArchivedSchema,
  LeadsWithDealsSchema,
  ListLeadsWithKanbanGroupedByTagsOutputSchema,
  ListLeadsWithKanbanSchema,
  SearchLeadsArchivedSchema,
  SearchLeadsByFilterSchema,
  SetTagsOnKanbanSettingsSchema,
  SimpleLeadsSchema,
  TurnKanbanSettingIntoMainSchema,
  UpdateKanbanSettingsSchema,
  UpdateLeadSchema,
} from './models.js'

export const LeadsRoutes = tp(async (scope) => {
  scope.post(
    '/leads/with-kanban-view-grouped-by-tags',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Leads'],
        operationId: 'listLeadsWithKanbanGroupedByTags',
        body: ListLeadsWithKanbanSchema,
        response: {
          '2xx': PaginateOutputSchema(ListLeadsWithKanbanGroupedByTagsOutputSchema),
        },
      },
    },
    async function (req) {
      return await this.crmServices.leads.listLeadsWithKanbanGroupedByTags(
        req.body,
        req.session.user.id,
      )
    },
  )

  scope.post(
    '/leads/list',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Leads'],
        operationId: 'listLeads',
        body: SearchLeadsByFilterSchema,
        response: {
          '2xx': PaginateOutputSchema(LeadsWithDealsSchema),
        },
      },
    },
    async function (req) {
      return await this.crmServices.leads.listLeads(
        req.body,
        req.session.user.id,
        req.body.emptyTelephone,
        req.body.emptyEmail,
      )
    },
  )

  scope.get(
    '/leads/csv',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Leads'],
        operationId: 'exportLeadsCsv',
        querystring: CrmListFilterSchema,
      },
    },
    async function (req, res) {
      return res
        .header('content-type', 'text/csv')
        .header('content-disposition', 'attachment; filename=leads.csv')
        .send(
          Readable.from(
            this.crmServices.leads.generateLeadCsvStream(req.query, req.session.user.id),
          ),
        )
    },
  )

  scope.post(
    '/leads/csv/import',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Leads'],
        operationId: 'importLeadsCsv',
        consumes: ['multipart/form-data'],
        hide: true,
        body: Type.Object({
          leadsCsv: Type.Unsafe<MultipartFile>({ isFile: true }),
          tagIds: Type.Optional(
            Type.Union([Type.Array(Type.Object({ value: Uuid })), Type.Object({ value: Uuid })]),
          ),
          listIds: Type.Optional(
            Type.Union([Type.Array(Type.Object({ value: Uuid })), Type.Object({ value: Uuid })]),
          ),
        }),
        response: {
          '2xx': ImportLeadCsvOutputSchema,
        },
      },
    },
    async function (req) {
      const files = await req.saveRequestFiles()

      const leadsCsv = files.find((file) => file.fieldname === 'leadsCsv')

      if (!leadsCsv) {
        throw httpErrors.badRequest('No leadsCsv file found')
      }

      const tagIdFields = Array.isArray(req.body.tagIds)
        ? req.body.tagIds
        : req.body.tagIds
          ? [req.body.tagIds]
          : []

      const listIdFields = Array.isArray(req.body.listIds)
        ? req.body.listIds
        : req.body.listIds
          ? [req.body.listIds]
          : []

      return await this.crmServices.leads.importLeadsCsv(
        leadsCsv.filepath,
        tagIdFields.map((field) => field.value),
        listIdFields.map((field) => field.value),
        req.session.user.id,
      )
    },
  )

  scope.get(
    '/leads/:leadId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getLeadById',
        tags: ['Leads'],
        params: Type.Object({ leadId: Uuid }),
        response: {
          '2xx': GetLeadByIdSchema,
        },
      },
    },
    async function (req) {
      return await this.crmServices.leads.getLeadById(req.params.leadId, req.session.user.id)
    },
  )

  scope.get(
    '/leads/:leadId/products',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getLeadPaymentsById',
        tags: ['Leads'],
        params: Type.Object({ leadId: Uuid }),
        response: {
          '2xx': GetLeadPaymentsSchema,
        },
      },
    },
    async function (req) {
      return await this.crmServices.leads.getLeadPaymentsById(
        req.params.leadId,
        req.session.user.id,
      )
    },
  )

  scope.put(
    '/leads',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'updateLeadManual',
        tags: ['Leads'],
        body: UpdateLeadSchema,
        response: {
          '2xx': LeadAndDealIdSchema,
        },
      },
    },
    async function (req) {
      return await this.crmServices.leads.updateLead(req.body, req.session.user.id)
    },
  )

  scope.post(
    '/leads/manual',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'createLeadManual',
        tags: ['Leads'],
        body: CreateLeadManualSchema,
        response: {
          '2xx': LeadAndDealIdSchema,
        },
      },
    },
    async function (req) {
      return await this.crmServices.leads.createLeadManual(req.body, req.session.user.id, req.log)
    },
  )

  scope.post(
    '/leads/ingest',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'createLeadFromIngestToken',
        tags: ['Leads'],
        body: CreateLeadWithIngestTokenSchema,
        response: {
          '2xx': LeadAndDealIdSchema,
        },
      },
    },
    async function (request) {
      return await this.crmServices.leads.createLeadFromIngestToken(
        request.body,
        request.session.user.id,
        undefined,
        undefined,
      )
    },
  )

  /**
   * @deprecated
   * @todo Remove this route after all clients have updated to use /leads/ingest
   */
  scope.post(
    '/leads',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'updateLead',
        deprecated: true,
        tags: ['Leads'],
        body: CreateLeadWithIngestTokenSchema,
        response: {
          '2xx': LeadAndDealIdSchema,
        },
      },
    },
    async function (request) {
      return await this.crmServices.leads.createLeadFromIngestToken(
        request.body,
        request.session.user.id,
        undefined,
        undefined,
      )
    },
  )

  scope.post(
    '/lead/internal',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'createLeadInternal',
        tags: ['Leads'],
        body: CrmLeadCreateV1,
        response: {
          '2xx': LeadAndDealIdSchema,
        },
      },
    },
    async function (request) {
      return await this.crmServices.leads.createLeadByEvent(request.body)
    },
  )

  // deprecated, o método estava duplicado.
  // usar o listLeads com as mesmas funcionalidades
  scope.post(
    '/leads/filter',
    {
      onRequest: scope.authorize,
      schema: {
        deprecated: true,
        tags: ['Leads'],
        operationId: 'searchLeadsByFilter',
        body: SearchLeadsByFilterSchema,
        response: {
          '2xx': PaginateOutputSchema(SimpleLeadsSchema),
        },
      },
    },
    async function (req) {
      return await this.crmServices.leads.searchLeadsByFilter(req.body, req.session.user.id)
    },
  )

  scope.post(
    '/leads/:leadId/tags/apply',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'applyTagsToLead',
        tags: ['Leads'],
        params: Type.Object({ leadId: Uuid }),
        body: Type.Object({ tagIds: Type.Array(Uuid) }),
        response: {
          '2xx': Type.Object({ applied: Type.Number() }),
        },
      },
    },
    async function (request) {
      return await this.crmServices.tags.applyTagsToLead(
        request.params.leadId,
        request.body.tagIds,
        request.log,
      )
    },
  )

  scope.delete(
    '/leads/:leadId/tags/remove',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'removeTagsFromLead',
        tags: ['Leads'],
        params: Type.Object({ leadId: Uuid }),
        body: Type.Object({ tagIds: Type.Array(Uuid) }),
        response: {
          '2xx': Type.Object({ deleted: Type.Number() }),
        },
      },
    },
    async function (request) {
      return await this.crmServices.tags.deleteTagsFromLead(
        request.params.leadId,
        request.body.tagIds,
        request.log,
      )
    },
  )

  scope.get(
    '/leads/kanban-settings/get-main',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getMainKanbanSetting',
        tags: ['Leads'],
        response: {
          '2xx': KanbanSettingsWithTagsSchema,
        },
      },
    },
    async function (request) {
      return await this.crmServices.leads.getMainKanbanSetting(request.session.user.id)
    },
  )

  /**
   * TODO: Aguardando o frontend parar de usar essa rota para remover
   * No lugar dela, usar a rota /leads/kanban-settings/get-main
   * (getMainKanbanSetting)
   */
  scope.get(
    '/leads/kanban-settings/get-first',
    {
      onRequest: scope.authorize,
      schema: {
        deprecated: true,
        operationId: 'getFirstKanbanSettings',
        tags: ['Leads'],
        response: {
          '2xx': KanbanSettingsWithTagsSchema,
        },
      },
    },
    async function (request) {
      return await this.crmServices.leads.getMainKanbanSetting(request.session.user.id)
    },
  )

  scope.get(
    '/leads/kanban-settings/:kanbanSettingsId',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getKanbanSettingsById',
        tags: ['Leads'],
        params: Type.Object({ kanbanSettingsId: Uuid }),
        response: {
          '2xx': KanbanSettingsWithTagsSchema,
        },
      },
    },
    async function (request) {
      return await this.crmServices.leads.getKanbanSettingsById(
        request.params.kanbanSettingsId,
        request.session.user.id,
      )
    },
  )

  scope.post(
    '/leads/kanban-settings',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'createKanbanSettings',
        tags: ['Leads'],
        body: CreateKanbanSettingsSchema,
        response: {
          '2xx': KanbanSettingsWithTagsSchema,
        },
      },
    },
    async function (request) {
      return await this.crmServices.leads.createKanbanSettings(
        request.body,
        request.session.user.id,
      )
    },
  )

  scope.put(
    '/leads/kanban-settings',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'updatePartsOfKanbanSettings',
        tags: ['Leads'],
        body: UpdateKanbanSettingsSchema,
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      return await this.crmServices.leads.updateKanbanSettings(
        request.body,
        request.session.user.id,
      )
    },
  )

  scope.put(
    '/leads/kanban-settings/tags',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'setTagsOnKanbanSettings',
        tags: ['Leads'],
        body: SetTagsOnKanbanSettingsSchema,
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      return await this.crmServices.leads.setTagsOnKanbanSettings(
        request.body,
        request.session.user.id,
      )
    },
  )

  scope.put(
    '/leads/kanban-settings/turn-in-main',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'turnKanbanSettingIntoMain',
        tags: ['Leads'],
        body: TurnKanbanSettingIntoMainSchema,
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (request) {
      return await this.crmServices.leads.turnKanbanSettingIntoMain(
        request.body,
        request.session.user.id,
      )
    },
  )

  scope.post(
    '/leads/manual/tags/apply',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getOrCreateLeadWithTags',
        tags: ['Leads'],
        body: GetOrCreateLeadManualWithTagNamesSchema,
        response: {
          '2xx': LeadAndDealIdSchema,
        },
      },
    },
    async function (request) {
      return await this.crmServices.leads.getOrCreateLeadManualWithTagNames(request.body)
    },
  )

  scope.post(
    '/leads/manual/tags/apply/batch',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'createManyLeadsWithTags',
        tags: ['Leads'],
        body: CreateManyLeadsManuallyWithTagNamesSchema,
        response: {
          '2xx': Type.Object({ success: Type.Boolean() }),
        },
      },
    },
    async function (request) {
      return await this.crmServices.leads.createManyLeadsManuallyWithTagNames(request.body)
    },
  )

  scope.put(
    '/leads/manual',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'updateLeadManualInternal',
        tags: ['Leads'],
        body: UpdateLeadSchema,
        response: {
          '2xx': LeadAndDealIdSchema,
        },
      },
    },
    async function (req) {
      return await this.crmServices.leads.updateLead(req.body, req.session.user.id)
    },
  )

  scope.post(
    '/leads/archived',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'getArchivedLeads',
        tags: ['Leads'],
        body: SearchLeadsArchivedSchema,
        response: {
          '2xx': PaginateOutputSchema(LeadsArchivedSchema),
        },
      },
    },
    async function (req) {
      return await this.crmServices.leads.getArchivedLeads(req.body, req.session.user.id)
    },
  )

  scope.put(
    '/leads/:id/archive',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'archiveLead',
        tags: ['Leads'],
        params: Type.Object({ id: Uuid }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (req) {
      return await this.crmServices.leads.archiveLead(req.session.user.id, req.params.id)
    },
  )

  scope.put(
    '/leads/:id/unarchive',
    {
      onRequest: scope.authorize,
      schema: {
        operationId: 'unarchiveLead',
        tags: ['Leads'],
        params: Type.Object({ id: Uuid }),
        response: {
          '2xx': Type.Boolean(),
        },
      },
    },
    async function (req) {
      return await this.crmServices.leads.unarchiveLead(req.session.user.id, req.params.id)
    },
  )

  scope.get(
    '/leads/detailed-csv',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['Leads'],
        operationId: 'exportLeadsDetailedCsv',
        querystring: CrmListFilterSchema,
      },
    },
    async function (req, res) {
      const { id: ownerId } = req.session.user

      return res
        .header('content-type', 'text/csv')
        .header('content-disposition', 'attachment; filename=lead-detailed.csv')
        .send(
          Readable.from(this.crmServices.leads.generateFullDetailedLeadsCsv(req.query, ownerId)),
        )
    },
  )
})
