import type { initDatabase } from '~/server/database/database'
import type { NewServiceOrder, UpdateServiceOrder } from '../../core/models/service-order-model'
import type { ApprovedServiceOrderStepDTO, RejectServiceOrderStepDTO } from '../../core/dto/service-order'
import { ServiceOrderStatusEnum } from '~/server/types/enums/service-order-status.enum'
import type { ObservationTypeEnum } from '~/server/types/enums/observation-type.enum'
import { ActionLogEnum } from '~/server/types/enums/action-log.enum'
import { NotFoundError, UpdateResourceError } from '~/server/errors'
import { sql } from 'kysely'
import { jsonObjectFrom, jsonArrayFrom } from 'kysely/helpers/postgres'
import { CriticalLevelEnum } from '~/server/types/enums/critical-level.enum'
import { ActivityClassificationEnum } from '~/server/types/enums/activity-classification-enum'
import { ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'
import { weekdayMap } from '~/server/types/constants/weekday-map.constants'
import { weekdayOrder } from '~/server/types/constants/weekday-order.constants'

export class ServiceOrderRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(serviceOrders: NewServiceOrder, companies: string[], requiredQuestions: string[]) {
    serviceOrders.status = ServiceOrderStatusEnum.SOLICITACAO
   
    return await this.db.transaction().execute(async (trx) => {
      const sequenceName = serviceOrders.serviceType === ServiceTypeEnum.A_FRIO ? 'service_cold_seq' : 'service_hot_seq'

      const result = await trx
        .selectNoFrom([sql<number>`nextval(${sql.raw(`'${sequenceName}'`)})`.as('nextval')])
        .executeTakeFirstOrThrow()

      serviceOrders.number = Number(result.nextval) - 1 // para iniciar em 0

      const serviceOrder = await trx
        .insertInto('serviceOrders')
        .values(serviceOrders)
        .returningAll()
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('serviceOrderCompanies')
        .values(
          companies.map((companyId) => ({
            serviceOrderId: serviceOrder.id,
            companyId,
          })),
        )
        .execute()

      const steps = await trx.selectFrom('steps').orderBy('order').selectAll().execute()

      // add etapas de aprovação
      await trx
        .insertInto('serviceOrderSteps')
        .values(
          steps.map((step) => ({
            serviceOrderId: serviceOrder.id,
            stepId: step.id,
            sequence: step.order,
            status: 'PENDING',
            isCurrent: step.order === 1, // A primeira etapa é a atual
          })),
        )
        .executeTakeFirstOrThrow()

      // adicionar as pergunta para o tipo de serviço

      const questions = await trx
        .selectFrom('questions')
        .where('servicesType', '=', serviceOrder.serviceType)
        .orderBy('createdAt')
        .selectAll()
        .execute()

      await trx
        .insertInto('serviceOrderQuestionAnswers')
        .values(
          questions.map((question) => ({
            serviceOrderId: serviceOrder.id,
            questionId: question.id,
            answer: null, // Inicialmente, as respostas são nulas
            metadata: null,
            answerBy: null,
          })),
        )
        .execute()

      // marcar anexos de acordo com o nivel

      if (requiredQuestions.length > 0) {
        const questions = await trx
          .selectFrom('questions')
          .select(['id', 'question'])
          .where('servicesType', '=', serviceOrder.serviceType)
          .where('question', 'in', requiredQuestions)
          .execute()

        await Promise.all(
          questions.map((q) =>
            trx
              .updateTable('serviceOrderQuestionAnswers')
              .set({ answer: 'true' })
              .where('serviceOrderId', '=', serviceOrder.id)
              .where('questionId', '=', q.id)
              .execute(),
          ),
        )
      }

      //logs
      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: serviceOrder.id,
          action: ActionLogEnum.CREATE,
          changedByUserId: serviceOrders.createdBy,
          newValue: serviceOrder,
          notes: `Service Order created with ID: ${serviceOrder.id}`,
        })
        .execute()

      return serviceOrder
    })
  }

  async getById(id: string) {
    return await this.db
      .selectFrom('serviceOrders')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getServiceOrders(params: {
    status?: string
    id?: string
    workspaceId: string
    criticalLevel?: string
    serviceType?: string
    activityClassification?: string
    areaId?: string
    primaryRequesterId?: string
    secondaryRequesterId?: string
    companyIds?: string[]
    createdBy?: string
    stepId?: string
    requesterId?: string
    startDate?: Date
    endDate?: Date
    page?: number
    limit?: number
    os?: string
    code?: string
    number?: number
    risksInvolved?: string[]
  }) {
    const {
      status,
      id,
      workspaceId,
      criticalLevel,
      serviceType,
      activityClassification,
      startDate,
      areaId,
      createdBy,
      stepId,
      companyIds,
      primaryRequesterId,
      secondaryRequesterId,
      endDate,
      page = 1,
      limit = 10,
      os,
      code,
      number,
      risksInvolved
    } = params



    let start: Date | undefined
    let end: Date | undefined

    if (startDate) {
      start = new Date(startDate)
      start.setUTCHours(0, 0, 0, 0) 
    }

    if (endDate) {
      end = new Date(endDate)
      end.setUTCHours(23, 59, 59, 999) 
    }

      
    let query = this.db
      .selectFrom('serviceOrders')
      .selectAll('serviceOrders')
      .select((eb) => [
        jsonObjectFrom(
          eb.selectFrom('employees').selectAll('employees').whereRef('employees.id', '=', 'serviceOrders.createdBy'),
        ).as('createdBy'),
        jsonObjectFrom(
          eb
            .selectFrom('employees')
            .selectAll('employees')
            .whereRef('employees.id', '=', 'serviceOrders.primaryRequesterId'),
        ).as('primaryRequester'),
        jsonObjectFrom(
          eb
            .selectFrom('employees')
            .selectAll('employees')
            .whereRef('employees.id', '=', 'serviceOrders.secondaryRequesterId'),
        ).as('secondaryRequester'),
        jsonObjectFrom(
          eb.selectFrom('areas').select(['id', 'name']).whereRef('areas.id', '=', 'serviceOrders.areaId'),
        ).as('area'),
        jsonArrayFrom(
            eb
            .selectFrom('serviceOrderCompanies')
            .innerJoin('companies', 'companies.id', 'serviceOrderCompanies.companyId')
            .selectAll('serviceOrderCompanies')
            .select([
              jsonObjectFrom(
              eb
                .selectFrom('companies')
                .selectAll('companies')
                .whereRef('companies.id', '=', sql.ref('serviceOrderCompanies.companyId')),
              ).as('company'),
            ])
            .whereRef('serviceOrderCompanies.serviceOrderId', '=', 'serviceOrders.id'),
          ).as('companies'),
        jsonArrayFrom(
          eb
            .selectFrom('serviceOrderAttachments')
            .selectAll('serviceOrderAttachments')
            .whereRef('serviceOrderAttachments.serviceOrderId', '=', 'serviceOrders.id'),
        ).as('attachments'),

        jsonArrayFrom(
          eb
            .selectFrom('serviceOrderSteps')
            .innerJoin('steps', 'serviceOrderSteps.stepId', 'steps.id')
            .leftJoin('employees', 'serviceOrderSteps.approvedBy', 'employees.id')
            .selectAll('serviceOrderSteps')
            .select([
              jsonObjectFrom(
                eb
                  .selectFrom('steps')
                  .selectAll('steps')
                  .whereRef('steps.id', '=', sql.ref('serviceOrderSteps.stepId')),
              ).as('step'),
              jsonObjectFrom(
                eb
                  .selectFrom('employees')
                  .selectAll('employees')
                  .whereRef('employees.id', '=', sql.ref('serviceOrderSteps.approvedBy')),
              ).as('approvedBy'),
            ])
            .whereRef('serviceOrderSteps.serviceOrderId', '=', 'serviceOrders.id')
            .orderBy('serviceOrderSteps.sequence', 'asc'),
        ).as('serviceOrderSteps'),

        jsonArrayFrom(
          eb
            .selectFrom('serviceOrderSteps')
            .innerJoin(
              'serviceOrderStepRejectionHistories',
              'serviceOrderStepRejectionHistories.serviceOrderStepId',
              'serviceOrderSteps.id',
            )
            .leftJoin('employees', 'employees.id', 'serviceOrderStepRejectionHistories.rejectedBy')
            .leftJoin('steps', 'serviceOrderSteps.stepId', 'steps.id')
            .selectAll('serviceOrderStepRejectionHistories')
            .select([
              jsonObjectFrom(
                eb
                  .selectFrom('employees')
                  .selectAll('employees')
                  .whereRef('employees.id', '=', sql.ref('serviceOrderStepRejectionHistories.rejectedBy')),
              ).as('rejectedByEmployee'),
              jsonObjectFrom(
                eb
                  .selectFrom('steps')
                  .selectAll('steps')
                  .whereRef(sql.ref('steps.id'), '=', sql.ref('serviceOrderSteps.stepId')),
              ).as('step'),
            ])
            .whereRef('serviceOrderSteps.serviceOrderId', '=', 'serviceOrders.id'),
        ).as('stepRejectionHistories'),

        jsonArrayFrom(
          eb
            .selectFrom('serviceOrderSignatures')
            .innerJoin('employees', 'employees.id', 'serviceOrderSignatures.employeeId')
            .selectAll('serviceOrderSignatures')
            .select([
              jsonObjectFrom(
                eb
                  .selectFrom('employees')
                  .selectAll('employees')
                  .whereRef('employees.id', '=', sql.ref('serviceOrderSignatures.employeeId')),
              ).as('employee'),
            ])
            .whereRef('serviceOrderSignatures.serviceOrderId', '=', 'serviceOrders.id'),
        ).as('signatures'),

        jsonArrayFrom(
          eb
            .selectFrom('serviceOrderRevalidates')
            .selectAll('serviceOrderRevalidates')
            .select([
              jsonObjectFrom(
                eb
                  .selectFrom('employees')
                  .selectAll('employees')
                  .whereRef('employees.id', '=', sql.ref('serviceOrderRevalidates.employeeId')),
              ).as('employee'),
            ])
            .whereRef('serviceOrderRevalidates.serviceOrderId', '=', 'serviceOrders.id'),
        ).as('revalidates'),

        jsonArrayFrom(
          eb
            .selectFrom('serviceOrderTeams')
            .innerJoin('employees', 'employees.id', 'serviceOrderTeams.employeeId')
            .selectAll('serviceOrderTeams')
            .select([
              jsonObjectFrom(
                eb
                  .selectFrom('employees')
                  .selectAll('employees')
                  .whereRef('employees.id', '=', sql.ref('serviceOrderTeams.employeeId')),
              ).as('employee'),
              jsonObjectFrom(
                eb.selectFrom('companies').selectAll('companies').whereRef('companies.id', '=', sql.ref('employees.companyId')),
              ).as('company'),
            ])
            .whereRef('serviceOrderTeams.serviceOrderId', '=', 'serviceOrders.id'),
        ).as('teams'),

        jsonArrayFrom(
          eb
            .selectFrom('serviceOrderSteps')
            .innerJoin(
              'serviceOrderObservations',
              'serviceOrderObservations.serviceOrderStepId',
              'serviceOrderSteps.id',
            )
            .innerJoin('steps', 'steps.id', 'serviceOrderSteps.stepId')
            .selectAll('serviceOrderObservations')
            .select([
              jsonObjectFrom(
                eb
                  .selectFrom('steps')
                  .selectAll('steps')
                  .whereRef('steps.id', '=', sql.ref('serviceOrderSteps.stepId')),
              ).as('step'),
            ])
            .whereRef('serviceOrderSteps.serviceOrderId', '=', 'serviceOrders.id'),
        ).as('observations'),

        jsonArrayFrom(
          eb
            .selectFrom('serviceOrderEquipments')
            .innerJoin('equipments', 'equipments.id', 'serviceOrderEquipments.equipmentId')
            .selectAll('serviceOrderEquipments')
            .select([
              jsonObjectFrom(
                eb
                  .selectFrom('equipments')
                  .selectAll('equipments')
                  .whereRef('equipments.id', '=', sql.ref('serviceOrderEquipments.equipmentId')),
              ).as('equipment'),
            ])
            .whereRef('serviceOrderEquipments.serviceOrderId', '=', 'serviceOrders.id'),
        ).as('equipments'),
      ])
      .where('serviceOrders.deletedAt', 'is', null)
      .where('serviceOrders.workspaceId', '=', workspaceId)

    if (status) {
      query = query.where('serviceOrders.status', '=', status)
    }
    if (id) {
      query = query.where('serviceOrders.id', '=', id)
    }
    if (criticalLevel) {
      query = query.where('serviceOrders.criticalLevel', '=', criticalLevel)
    }
    if (serviceType) {
      query = query.where('serviceOrders.serviceType', '=', serviceType)
    }
    if (activityClassification) {
      query = query.where('serviceOrders.activityClassification', '=', activityClassification)
    }

    if (createdBy) {
      query = query.where('serviceOrders.createdBy', '=', createdBy)
    }

    if (os) {
      const osValue = String(os).trim()
      query = query.where((eb) =>
        eb.or([
          eb(sql`CAST(${eb.ref('serviceOrders.number')} AS text)`, 'ilike', `%${osValue}%`),
          eb('serviceOrders.code', 'ilike', `%${osValue}%`),
        ])
      )
  }


    if (number) {
      query = query.where('serviceOrders.number', '=', number)
    }
    if (code) {
      query = query.where('serviceOrders.code', '=', code)
    }

    if (os) {
      const osValue = String(os).trim()
      query = query.where((eb) =>
        eb.or([
          eb(sql`CAST(${eb.ref('serviceOrders.number')} AS text)`, 'ilike', `%${osValue}%`),
          eb('serviceOrders.code', 'ilike', `%${osValue}%`),
        ])
      )
    }

    if (number) {
      query = query.where('serviceOrders.number', '=', number)
    }
    if (code) {
      query = query.where('serviceOrders.code', '=', code)
    }

    if (risksInvolved?.length) {
      const arrRisksSql = sql.join(risksInvolved.map(r => sql.lit(r)), sql`,`)
      query = query.where((eb) => sql`service_orders.risks_involved && ARRAY[${arrRisksSql}]`)
    }

    if (companyIds && companyIds.length > 0) {
      query = query.where((eb) =>
        eb.exists(
          eb
            .selectFrom('serviceOrderCompanies')
            .select('serviceOrderCompanies.id')
            .whereRef('serviceOrderCompanies.serviceOrderId', '=', 'serviceOrders.id')
            .where('serviceOrderCompanies.companyId', 'in', companyIds)
        )
      )
    }

    if (stepId) {
      query = query.where((eb) =>
        eb.exists(
          eb
            .selectFrom('serviceOrderSteps')
            .select('serviceOrderSteps.id')
            .whereRef('serviceOrderSteps.serviceOrderId', '=', 'serviceOrders.id')
            .where('serviceOrderSteps.stepId', '=', stepId)
            .where('serviceOrderSteps.isCurrent', '=', true)
        )
      )
    }

    if (primaryRequesterId) {
      query = query.where('serviceOrders.primaryRequesterId', '=', primaryRequesterId)
    }
    
    if (secondaryRequesterId) {
      query = query.where('serviceOrders.secondaryRequesterId', '=', secondaryRequesterId)
    }

    if (areaId) {
      query = query.where('serviceOrders.areaId', '=', areaId)
    }

    if (start && end) {
      query = query.where('serviceOrders.createdAt', '>=', start)
                  .where('serviceOrders.createdAt', '<=', end)
    } else if (start) {
      query = query.where('serviceOrders.createdAt', '>=', start)
    } else if (end) {
      query = query.where('serviceOrders.createdAt', '<=', end)
    }

    query = query.orderBy('serviceOrders.updatedAt', 'desc')

    const offset = (page - 1) * limit
    query = query.limit(limit).offset(offset)

    let totalQuery = this.db
      .selectFrom('serviceOrders')
      .select((eb) => [eb.fn.count('serviceOrders.id').as('total')])
      .where('serviceOrders.deletedAt', 'is', null)
      .where('serviceOrders.workspaceId', '=', workspaceId)

    if (status) {
      totalQuery = totalQuery.where('serviceOrders.status', '=', status)
    }
    if (id) {
      totalQuery = totalQuery.where('serviceOrders.id', '=', id)
    }
    if (criticalLevel) {
      totalQuery = totalQuery.where('serviceOrders.criticalLevel', '=', criticalLevel)
    }
    if (serviceType) {
      totalQuery = totalQuery.where('serviceOrders.serviceType', '=', serviceType)
    }
    if (activityClassification) {
      totalQuery = totalQuery.where('serviceOrders.activityClassification', '=', activityClassification)
    } 

    if (createdBy) {
      totalQuery = totalQuery.where('serviceOrders.createdBy', '=', createdBy)
    }

    if (os) {
      const osValue = String(os).trim()
      totalQuery = totalQuery.where((eb) =>
        eb.or([
          eb(sql`CAST(${eb.ref('serviceOrders.number')} AS text)`, 'ilike', `%${osValue}%`),
          eb('serviceOrders.code', 'ilike', `%${osValue}%`),
        ])
      )
    }


    if (number) {
      totalQuery = totalQuery.where('serviceOrders.number', '=', number)
    }
    if (code) {
      totalQuery = totalQuery.where('serviceOrders.code', '=', code)
    }

    if (risksInvolved && risksInvolved.length > 0) {
      const arrRisksSql = sql.join(risksInvolved.map(r => sql.lit(r)), sql`,`)
      totalQuery = totalQuery.where((eb) => sql`service_orders.risks_involved && ARRAY[${arrRisksSql}]`)
    }

    if (companyIds && companyIds.length > 0) {
          totalQuery = totalQuery.where((eb) =>
            eb.exists(
              eb
                .selectFrom('serviceOrderCompanies')
                .select('serviceOrderCompanies.id')
                .whereRef('serviceOrderCompanies.serviceOrderId', '=', 'serviceOrders.id')
                .where('serviceOrderCompanies.companyId', 'in', companyIds)
            )
          )
    }

    if (stepId) {
      totalQuery = totalQuery.where((eb) =>
        eb.exists(
          eb
            .selectFrom('serviceOrderSteps')
            .select('serviceOrderSteps.id')
            .whereRef('serviceOrderSteps.serviceOrderId', '=', 'serviceOrders.id')
            .where('serviceOrderSteps.stepId', '=', stepId)
            .where('serviceOrderSteps.isCurrent', '=', true)
        )
      )
    }

    if (primaryRequesterId) {
     totalQuery = totalQuery.where('serviceOrders.primaryRequesterId', '=', primaryRequesterId)
    }

    if (secondaryRequesterId) {
      totalQuery = totalQuery.where('serviceOrders.secondaryRequesterId', '=', secondaryRequesterId)
    }

    if (areaId) {
      totalQuery = totalQuery.where('serviceOrders.areaId', '=', areaId)
    }
    
    if (start && end) {
      totalQuery = totalQuery.where('serviceOrders.createdAt', '>=', start).where('serviceOrders.createdAt', '<=', end)
    } else if (start) {
      totalQuery = totalQuery.where('serviceOrders.createdAt', '>=', start)
    } else if (end) {
      totalQuery = totalQuery.where('serviceOrders.createdAt', '<=', end)
    }


    const [data, totalResult] = await Promise.all([query.execute(), totalQuery.executeTakeFirst()])
    const total = Number(totalResult?.total ?? 0)
    const totalPages = Math.ceil(total / limit)

    return {
      data,
      total,
      page,
      limit,
      totalPages,
    }
  }

  async getServiceOrdersQuestionAnswers(serviceOrderId: string) {
    const result = await this.db
      .selectFrom('serviceOrders')
      .selectAll('serviceOrders')
      .select((eb) => [
        jsonObjectFrom(
          eb.selectFrom('employees').selectAll('employees').whereRef('employees.id', '=', 'serviceOrders.createdBy'),
        ).as('createdBy'),
        jsonObjectFrom(
          eb
            .selectFrom('employees')
            .selectAll('employees')
            .whereRef('employees.id', '=', 'serviceOrders.primaryRequesterId'),
        ).as('primaryRequester'),
        jsonObjectFrom(
          eb
            .selectFrom('employees')
            .selectAll('employees')
            .whereRef('employees.id', '=', 'serviceOrders.secondaryRequesterId'),
        ).as('secondaryRequester'),
        jsonObjectFrom(
          eb.selectFrom('areas').select(['id', 'name']).whereRef('areas.id', '=', 'serviceOrders.areaId'),
        ).as('area'),
        jsonArrayFrom(
          eb
            .selectFrom('serviceOrderCompanies')
            .selectAll('serviceOrderCompanies')
            .whereRef('serviceOrderCompanies.serviceOrderId', '=', 'serviceOrders.id'),
        ).as('companies'),
        jsonArrayFrom(
          this.db
            .selectFrom('serviceOrderQuestionAnswers')
            .innerJoin('questions', 'questions.id', 'serviceOrderQuestionAnswers.questionId')
            .leftJoin('employees', 'employees.id', 'serviceOrderQuestionAnswers.answerBy')
            .selectAll('serviceOrderQuestionAnswers')
            .select([
              jsonObjectFrom(
                this.db
                  .selectFrom('questions')
                  .selectAll('questions')
                  .whereRef('questions.id', '=', sql.ref('serviceOrderQuestionAnswers.questionId')),
              ).as('question'),
            ])
            .whereRef('serviceOrderQuestionAnswers.serviceOrderId', '=', sql.ref('serviceOrders.id')),
        ).as('questionAnswers'),
      ])
      .where('serviceOrders.id', '=', serviceOrderId)
      .executeTakeFirstOrThrow()

    return result
  }

  async update(params: { id: string; data: UpdateServiceOrder; changedByUserId: string; companies?: string[] }) {
    const { id, data, changedByUserId, companies } = params

    return await this.db.transaction().execute(async (trx) => {
      const previousValue = await trx
        .selectFrom('serviceOrders')
        .where('id', '=', id)
        .where('deletedAt', 'is', null)
        .selectAll()
        .executeTakeFirst()

      const serviceOrder = await trx
        .updateTable('serviceOrders')
        .set(data)
        .where('id', '=', id)
        .where('deletedAt', 'is', null)
        .returningAll()
        .executeTakeFirstOrThrow()

      await trx.deleteFrom('serviceOrderCompanies').where('serviceOrderId', '=', serviceOrder.id).execute()

      if (companies && companies.length > 0) {
        await trx
          .insertInto('serviceOrderCompanies')
          .values(
            companies.map((companyId) => ({
              serviceOrderId: serviceOrder.id,
              companyId,
            })),
          )
          .execute()
      }

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: serviceOrder.id,
          action: ActionLogEnum.UPDATE,
          changedByUserId,
          newValue: serviceOrder,
          previousValue,
          notes: 'Service Order updated',
        })
        .execute()

      return serviceOrder
    })
  }

  async approveStep(data: ApprovedServiceOrderStepDTO, isFireSystemDisabled = false) {
    const { serviceOrderId, approvedBy } = data
    return await this.db.transaction().execute(async (trx) => {
      const { currentStep, nextSequence } = await this.getCurrentStep(serviceOrderId)

      if (!currentStep) {
        throw new NotFoundError('Current step not found for service order')
      }

      // Aprovar a etapa anterior
      await trx
        .updateTable('serviceOrderSteps')
        .set({ status: 'APPROVED', approvedBy })
        .where('sequence', '=', currentStep.sequence - 1)
        .execute()

      if (currentStep.stepName === 'Etapa 5') {
        await trx
          .updateTable('serviceOrderSteps')
          .set({ status: 'APPROVED', approvedBy })
          .where('id', '=', currentStep.id)
          .execute()
        // Coloca a etapa atual como aprovada
        await trx
          .updateTable('serviceOrderSteps')
          .set({ isCurrent: true, status: 'APPROVED' })
          .where('id', '=', currentStep.id)
          .where('serviceOrderId', '=', serviceOrderId)
          .returningAll()
          .executeTakeFirstOrThrow()

        // colocar a ultima etapa como a atual, etapa de execução
        // await trx
        //   .updateTable('serviceOrderSteps')
        //   .set({ isCurrent: true, status: 'APPROVED' })
        //   .where('sequence', '=', nextSequence)
        //   .where('serviceOrderId', '=', serviceOrderId)
        //   .executeTakeFirstOrThrow()

        let newValue;
        if (isFireSystemDisabled) {
          const now = new Date()
          now.setHours(0, 0, 0, 0)
          const expectedEndDate = new Date(now.getTime() + 72 * 60 * 60 * 1000)

          newValue = await trx
                    .updateTable('serviceOrders')
                    .set({
                      status: ServiceOrderStatusEnum.EM_ANDAMENTO,
                      expectedStartDate: new Date(),
                      expectedEndDate
                    })
                    .where('id', '=', serviceOrderId)
                    .returningAll()
                    .executeTakeFirstOrThrow()
        }else{

          newValue = await trx
                .updateTable('serviceOrders')
                .set({
                  status: ServiceOrderStatusEnum.EM_ANDAMENTO,
                })
                .where('id', '=', serviceOrderId)
                .returningAll()
                .executeTakeFirstOrThrow()
        
        }

        await trx
          .insertInto('serviceOrderLogs')
          .values({
            serviceOrderId,
            action: ActionLogEnum.APPROVE,
            changedByUserId: approvedBy,
            newValue,
            previousValue: currentStep,
            notes: `Service order approved at step ${currentStep.stepOrder}`,
          })
          .execute()
      } else {
        // definira a próxima etapa como  a atual


        const newValue = await trx
          .updateTable('serviceOrderSteps')
          .set({ isCurrent: true, status: 'PENDING' })
          .where('sequence', '=', nextSequence)
          .where('serviceOrderId', '=', serviceOrderId)
          .returningAll()
          .executeTakeFirstOrThrow()

        // colocar a etapa anterior como em revisão
        await trx
          .updateTable('serviceOrderSteps')
          .set({ isCurrent: false, status: 'REVISION' })
          .where('id', '=', currentStep.id)
          .where('serviceOrderId', '=', serviceOrderId)
          .returningAll()
          .executeTakeFirstOrThrow()

        const serviceOrder = await trx
          .selectFrom('serviceOrders')
          .where('id', '=', serviceOrderId)
          .selectAll()
          .executeTakeFirstOrThrow()

      

      let newRevalidateUntilWeekday = serviceOrder.revalidateUntilWeekday;

        // Aplica regra apenas para atividades críticas planejadas
        if (serviceOrder.activityClassification === ActivityClassificationEnum.ATIVIDADE_CRITICA_PLANEJADA) {

          const currentStepWeekday = weekdayMap[currentStep.sequence]; // Dia correspondente ao passo atual

          if (!serviceOrder.revalidateUntilWeekday) {
            // Se não existe ainda, define diretamente
            newRevalidateUntilWeekday = currentStepWeekday;
          } else {
            const existingWeekdayNum = weekdayOrder[serviceOrder.revalidateUntilWeekday.toLowerCase()];
            const currentWeekdayNum = weekdayOrder[currentStepWeekday.toLowerCase()];

            // Se o dia do passo atual for maior que o já definido (mais distante), atualiza
            if (currentWeekdayNum > existingWeekdayNum) {
              newRevalidateUntilWeekday = currentStepWeekday;
            }
          }
        }

      
        await trx
          .updateTable('serviceOrders')
          .set({
            status: ServiceOrderStatusEnum.AGUARDANDO_APROVACAO,
            revalidateUntilWeekday: newRevalidateUntilWeekday
          })
          .where('id', '=', serviceOrderId)
          .executeTakeFirstOrThrow()

        await trx
          .insertInto('serviceOrderLogs')
          .values({
            serviceOrderId,
            action: ActionLogEnum.APPROVE,
            changedByUserId: approvedBy,
            newValue,
            previousValue: currentStep,
            notes: `Service order approved at step ${currentStep.stepOrder}`,
          })
          .execute()
      }
    })
  }

  async rejectStep(data: RejectServiceOrderStepDTO) {
    const { serviceOrderId, rejectedBy, reason } = data
    return await this.db.transaction().execute(async (trx) => {
      const { currentStep } = await this.getCurrentStep(serviceOrderId)

      if (!currentStep) {
        throw new NotFoundError('Current step not found for service order')
      }

      // registra a rejeição do step
      const newValue = await trx
        .updateTable('serviceOrderSteps')
        .set({ isCurrent: false, status: 'REJECTED'})
        .where('id', '=', currentStep.id)
        .returningAll()
        .executeTakeFirstOrThrow()

      // Coloca todas as etapas anteriores em status 'REVISION'
      await trx
        .updateTable('serviceOrderSteps')
        .set({ status: 'REVISION' })
        .where('serviceOrderId', '=', serviceOrderId)
        .where('sequence', '<', currentStep.sequence)
        .execute()

      // Retorna para a primeira etapa
      await trx
        .updateTable('serviceOrderSteps')
        .set({ isCurrent: true })
        .where('serviceOrderId', '=', serviceOrderId)
        .where('sequence', '=', 1)
        .execute()

      // caso seja reporvada na primeira etapa deve ser suspensa.
      if (currentStep.stepName === 'Etapa 1') {
        await trx
          .updateTable('serviceOrders')
          .set({
            status: ServiceOrderStatusEnum.SUSPENSA,
          })
          .where('id', '=', serviceOrderId)
          .executeTakeFirstOrThrow()
      } else {
        await trx
          .updateTable('serviceOrders')
          .set({
            status: ServiceOrderStatusEnum.REPROVADO,
            revalidateUntilWeekday: currentStep.dueDay 
          })
          .where('id', '=', serviceOrderId)
          .executeTakeFirstOrThrow()
      }

      // Registra o historico da rejeição
      await trx
        .insertInto('serviceOrderStepRejectionHistories')
        .values({
          serviceOrderStepId: currentStep.id,
          rejectedBy,
          reason,
        })
        .execute()

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId,
          action: ActionLogEnum.REJECT,
          changedByUserId: rejectedBy,
          newValue,
          previousValue: currentStep,
          notes: `Service order rejected at step ${currentStep.stepOrder}`,
        })
        .execute()
    })
  }

  async addObservation(params: {
    serviceOrderStepId: string
    description: string
    createdBy: string
    observationType?: ObservationTypeEnum
  }) {
    const { serviceOrderStepId, description, createdBy, observationType } = params
    return await this.db.transaction().execute(async (trx) => {
      const observation = await trx
        .insertInto('serviceOrderObservations')
        .values({
          serviceOrderStepId,
          description,
          createdBy,
          observationType,
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      const serviceOrder = await trx
        .selectFrom('serviceOrderSteps')
        .where('id', '=', serviceOrderStepId)
        .select('serviceOrderId')
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: serviceOrder.serviceOrderId,
          action: ActionLogEnum.OBSERVATION_CREATED,
          changedByUserId: createdBy,
          newValue: observation,
        })
        .execute()

      return observation
    })
  }

  async getStepByOrder(order: number) {
    return await this.db.selectFrom('steps').where('order', '=', order).selectAll().executeTakeFirst()
  }

  async getCurrentStep(serviceOrderId: string) {
    const currentStep = await this.db
      .selectFrom('serviceOrderSteps')
      .innerJoin('steps', 'serviceOrderSteps.stepId', 'steps.id')
      .where('serviceOrderSteps.serviceOrderId', '=', serviceOrderId)
      .where('serviceOrderSteps.isCurrent', '=', true)
      .selectAll('serviceOrderSteps')
      .select(['steps.order as stepOrder', 'name as stepName' , 'dueDay'])
      .executeTakeFirst()

    if (!currentStep) {
      throw new NotFoundError('Current step not found for service order')
    }

    const nextSequence = currentStep.sequence + 1

    return {
      currentStep,
      nextSequence,
    }
  }

  async updateColors(params: { id: string; data: UpdateServiceOrder }) {
    const { id, data } = params

    return await this.db
      .updateTable('serviceOrders')
      .set(data)
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  async getInvolvedEmails(serviceOrderId: string): Promise<string[]> {
    const serviceOrder = await this.db
      .selectFrom('serviceOrders')
      .select(['createdBy', 'primaryRequesterId', 'secondaryRequesterId'])
      .where('id', '=', serviceOrderId)
      .where('deletedAt', 'is', null)
      .executeTakeFirst()

    if (!serviceOrder) {
      throw new NotFoundError('Service order not found')
    }

    const employeeIds = [
      serviceOrder.createdBy,
      serviceOrder.primaryRequesterId,
      serviceOrder.secondaryRequesterId,
    ].filter(Boolean)

    // Get team members
    const teamMembers = await this.db
      .selectFrom('serviceOrderTeams')
      .select('employeeId')
      .where('serviceOrderId', '=', serviceOrderId)
      .execute()

    const allEmployeeIds = [...employeeIds, ...teamMembers.map((tm) => tm.employeeId)]

    const uniqueEmployeeIds = Array.from(new Set(allEmployeeIds))

    if (uniqueEmployeeIds.length === 0) {
      return []
    }

    const emails = await this.db
      .selectFrom('employees')
      .select('email')
      .where('id', 'in', uniqueEmployeeIds)
      .where('email', 'is not', null)
      .execute()

    return emails.map((e) => e.email)
  }

  async getServiceTypeReports(params: {
    serviceType: string
    startDate?: Date
    endDate?: Date
    status?: string
    page?: number
    limit?: number
    criticalLevel?: CriticalLevelEnum
    workspaceId: string
  }) {
    const { criticalLevel, serviceType, startDate, endDate, status, page = 1, limit = 20, workspaceId } = params
    let query = this.db
      .selectFrom('serviceOrders')
      .selectAll()
      .select((eb) => [eb.fn.count('id').over().as('total')])
      .where('serviceType', '=', serviceType)
      .where('deletedAt', 'is', null)
      .where('workspaceId', '=', workspaceId)

    if (status) {
      query = query.where('status', '=', status)
    }
    if (startDate) {
      query = query.where('createdAt', '>=', startDate)
    }
    if (endDate) {
      query = query.where('createdAt', '<=', endDate)
    }

    if (criticalLevel) {
      query = query.where('criticalLevel', '=', criticalLevel)
    }
    const offset = (page - 1) * limit
    const data = await query.limit(limit).offset(offset).execute()

    if (data.length === 0) {
      return {
        data: [],
        total: 0,
        page,
        limit,
        totalPages: 0,
      }
    }

    const total = Number(data[0].total) ?? 0
    const totalPages = Math.ceil(Number(total) / limit)

    return {
      data: data.map(({ total, ...rest }) => rest),
      total,
      page,
      limit,
      totalPages,
    }
  }

  async getByCompanyReports(params: {
    startDate?: Date
    endDate?: Date
    status?: string
    page?: number
    limit?: number
    companyId: string
    criticalLevel?: CriticalLevelEnum
    workspaceId: string
  }) {
    const { criticalLevel, companyId, startDate, endDate, status, page = 1, limit = 20, workspaceId } = params

    const company = await this.db.selectFrom('companies').where('id', '=', companyId).selectAll().executeTakeFirst()

    if (!company) {
      throw new NotFoundError('Company not found')
    }

    let query = this.db
      .selectFrom('serviceOrders')
      .selectAll()
      .select((eb) => [
        eb.fn.count('id').over().as('total'),
        jsonObjectFrom(
          eb.selectFrom('companies').selectAll('companies').whereRef('companies.id', '=', 'serviceOrders.companyId'),
        ).as('company'),
      ])
      .where('companyId', '=', companyId)
      .where('deletedAt', 'is', null)
      .where('workspaceId', '=', workspaceId)

    if (status) {
      query = query.where('status', '=', status)
    }
    if (startDate) {
      query = query.where('createdAt', '>=', startDate)
    }
    if (endDate) {
      query = query.where('createdAt', '<=', endDate)
    }
    if (criticalLevel) {
      query = query.where('criticalLevel', '=', criticalLevel)
    }

    const offset = (page - 1) * limit
    const data = await query.limit(limit).offset(offset).execute()

    if (data.length === 0) {
      return {
        data: [],
        total: 0,
        page,
        limit,
        totalPages: 0,
      }
    }

    const total = Number(data[0].total) ?? 0
    const totalPages = Math.ceil(Number(total) / limit)

    return {
      data: data.map(({ total, ...rest }) => rest),
      total,
      page,
      limit,
      totalPages,
    }
  }

  async getByAreaReports(params: {
    startDate?: Date
    endDate?: Date
    status?: string
    page?: number
    limit?: number
    areaId: string
    criticalLevel?: CriticalLevelEnum
    workspaceId: string
  }) {
    const { criticalLevel, areaId, startDate, endDate, status, page = 1, limit = 20, workspaceId } = params

    const area = await this.db.selectFrom('areas').where('id', '=', areaId).selectAll().executeTakeFirst()

    if (!area) {
      throw new NotFoundError('Area not found')
    }

    let query = this.db
      .selectFrom('serviceOrders')
      .selectAll()
      .select((eb) => [
        eb.fn.count('id').over().as('total'),
        jsonObjectFrom(eb.selectFrom('areas').selectAll('areas').whereRef('areas.id', '=', 'serviceOrders.areaId')).as(
          'area',
        ),
      ])
      .where('areaId', '=', areaId)
      .where('deletedAt', 'is', null)
      .where('workspaceId', '=', workspaceId)

    if (status) {
      query = query.where('status', '=', status)
    }
    if (startDate) {
      query = query.where('createdAt', '>=', startDate)
    }
    if (endDate) {
      query = query.where('createdAt', '<=', endDate)
    }

    if (criticalLevel) {
      query = query.where('criticalLevel', '=', criticalLevel)
    }

    const offset = (page - 1) * limit
    const data = await query.limit(limit).offset(offset).execute()

    if (data.length === 0) {
      return {
        data: [],
        total: 0,
        page,
        limit,
        totalPages: 0,
      }
    }

    const total = Number(data[0].total) ?? 0
    const totalPages = Math.ceil(Number(total) / limit)

    return {
      data: data.map(({ total, ...rest }) => rest),
      total,
      page,
      limit,
      totalPages,
    }
  }

  async getByRequesterReports(params: {
    startDate?: Date
    endDate?: Date
    status?: string
    page?: number
    limit?: number
    requesterId: string
    criticalLevel?: CriticalLevelEnum
    workspaceId: string
  }) {
    const { criticalLevel, requesterId, startDate, endDate, status, page = 1, limit = 20, workspaceId } = params

    const requester = await this.db.selectFrom('employees').where('id', '=', requesterId).selectAll().executeTakeFirst()

    if (!requester) {
      throw new NotFoundError('Requester not found')
    }

    let query = this.db
      .selectFrom('serviceOrders')
      .selectAll()
      .select((eb) => [
        eb.fn.count('serviceOrders.id').over().as('total'),
        jsonObjectFrom(
          eb
            .selectFrom('employees')
            .selectAll('employees')
            .whereRef('employees.id', '=', 'serviceOrders.primaryRequesterId'),
        ).as('requester'),
      ])
      .where('primaryRequesterId', '=', requesterId)
      .where('deletedAt', 'is', null)
      .where('workspaceId', '=', workspaceId)

    if (status) {
      query = query.where('status', '=', status)
    }
    if (startDate) {
      query = query.where('createdAt', '>=', startDate)
    }
    if (endDate) {
      query = query.where('createdAt', '<=', endDate)
    }

    if (criticalLevel) {
      query = query.where('criticalLevel', '=', criticalLevel)
    }

    const offset = (page - 1) * limit
    const data = await query.limit(limit).offset(offset).execute()

    if (data.length === 0) {
      return {
        data: [],
        total: 0,
        page,
        limit,
        totalPages: 0,
      }
    }

    const total = Number(data[0].total) ?? 0
    const totalPages = Math.ceil(Number(total) / limit)

    return {
      data: data.map(({ total, ...rest }) => rest),
      total,
      page,
      limit,
      totalPages,
    }
  }

  async completeServiceOrder(id: string, changedByUserId: string) {
    return await this.db.transaction().execute(async (trx) => {
      const previousValue = await trx
        .selectFrom('serviceOrders')
        .where('id', '=', id)
        .where('deletedAt', 'is', null)
        .selectAll()
        .executeTakeFirst()

      if (!previousValue) {
        throw new NotFoundError('Service order not found')
      }

      if (previousValue.status !== ServiceOrderStatusEnum.EM_ANDAMENTO) {
        throw new UpdateResourceError('A ordem de serviço só pode ser finalizada quando o status for EM ANDAMENTO')
      }

      // vai para status aguardando anexo de devolução de ferramentas
      const serviceOrder = await trx
        .updateTable('serviceOrders')
        .set({ status: ServiceOrderStatusEnum.AGUARDANDO_ANEXO_DEVOLUCAO, completionDate: new Date() })
        .where('id', '=', id)
        .where('deletedAt', 'is', null)
        .returningAll()
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: id,
          action: ActionLogEnum.WAITING_FOR_RETURN_ATTACHMENT,
          changedByUserId: changedByUserId,
          newValue: serviceOrder,
          previousValue,
          notes: 'Service Order status changed to WAITING FOR RETURN ATTACHMENT',
        })
        .execute()

      return serviceOrder
    })
  }

  async setStatusRevalidation(id: string, changedByUserId: string) {
    return await this.db.transaction().execute(async (trx) => {
      const previousValue = await trx
        .selectFrom('serviceOrders')
        .where('id', '=', id)
        .where('deletedAt', 'is', null)
        .selectAll()
        .executeTakeFirst()

      if (!previousValue) {
        throw new NotFoundError('Service order not found')
      }

      if (previousValue.status !== ServiceOrderStatusEnum.EM_ANDAMENTO) {
        throw new UpdateResourceError(
          'A ordem de serviço só pode ser marcada para revalidação quando o status for EM ANDAMENTO',
        )
      }

      const serviceOrder = await trx
        .updateTable('serviceOrders')
        .set({ status: ServiceOrderStatusEnum.PRECISA_DE_REVALIDACAO })
        .where('id', '=', id)
        .where('deletedAt', 'is', null)
        .returningAll()
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: id,
          action: ActionLogEnum.REVALIDATE,
          changedByUserId: changedByUserId,
          newValue: serviceOrder,
          previousValue,
          notes: 'Service Order status set to REVALIDACAO',
        })
        .execute()

      return serviceOrder
    })
  }

  async updateCriticalLevel(params: { id: string; criticalLevel: CriticalLevelEnum; changedByUserId: string }) {
    const { id, criticalLevel, changedByUserId } = params

    return await this.db.transaction().execute(async (trx) => {
      const previousValue = await trx
        .selectFrom('serviceOrders')
        .where('id', '=', id)
        .where('deletedAt', 'is', null)
        .selectAll()
        .executeTakeFirst()

      if (!previousValue) {
        throw new NotFoundError('Service order not found')
      }

      const serviceOrder = await trx
        .updateTable('serviceOrders')
        .set({ criticalLevel })
        .where('id', '=', id)
        .where('deletedAt', 'is', null)
        .returningAll()
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: id,
          action: ActionLogEnum.UPDATE,
          changedByUserId,
          newValue: serviceOrder,
          previousValue,
          notes: `Critical level updated to ${criticalLevel}`,
        })
        .execute()

      return serviceOrder
    })
  }

  async getMetrics(params: { workspaceId: string; startDate?: Date; endDate?: Date }) {
    const { workspaceId, startDate, endDate } = params

    let query = this.db
      .selectFrom('serviceOrders')
      .select([
        this.db.fn.count('id').as('total'),
        this.db.fn.count('id').filterWhere('status', '=', ServiceOrderStatusEnum.FINALIZADA).as('finalized'),
        this.db.fn.count('id').filterWhere('status', '=', ServiceOrderStatusEnum.REPROVADO).as('rejected'),
        this.db.fn.count('id').filterWhere('status', '=', ServiceOrderStatusEnum.SOLICITACAO).as('requested'),
        this.db.fn
          .count('id')
          .filterWhere('status', '=', ServiceOrderStatusEnum.AGUARDANDO_APROVACAO)
          .as('awaitingApproval'),
        this.db.fn.count('id').filterWhere('status', '=', ServiceOrderStatusEnum.EM_ANDAMENTO).as('available'),
        this.db.fn
          .count('id')
          .filterWhere('status', '=', ServiceOrderStatusEnum.PRECISA_DE_REVALIDACAO)
          .as('needsRevalidation'),
        this.db.fn
          .count('id')
          .filterWhere('criticalLevel', '=', CriticalLevelEnum.NIVEL_1_EMITIR_PT_E_AST)
          .as('level1'),
        this.db.fn
          .count('id')
          .filterWhere('criticalLevel', '=', CriticalLevelEnum.NIVEL_2_EMITIR_PT_LISTA_DE_VERIFICACOES_E_AST)
          .as('level2'),
        this.db.fn
          .count('id')
          .filterWhere('criticalLevel', '=', CriticalLevelEnum.NIVEL_3_EMITIR_PT_LISTA_DE_VERIFICACOES_E_AST_E_APR)
          .as('level3'),

        this.db.fn.count('id').filterWhere('serviceType', '=', ServiceTypeEnum.A_FRIO).as('serviceCold'),
        this.db.fn.count('id').filterWhere('serviceType', '=', ServiceTypeEnum.A_QUENTE).as('serviceHot'),
        this.db.fn
          .count('id')
          .filterWhere('activityClassification', '=', ActivityClassificationEnum.ATIVIDADE_CRITICA_NAO_PLANEJADA)
          .as('activityCriticalUnplanned'),
        this.db.fn
          .count('id')
          .filterWhere('activityClassification', '=', ActivityClassificationEnum.ATIVIDADE_CRITICA_PLANEJADA)
          .as('activityCriticalPlanned'),
        this.db.fn
          .count('id')
          .filterWhere('activityClassification', '=', ActivityClassificationEnum.DESATIVACAO_TEMPORARIA_SISTEMA_INCENDIO)
          .as('activityEmergency'),
        sql`COUNT(id) FILTER (WHERE ${ServiceTypeEnum.ELETRICA} = ANY("risks_involved"))`.as('risksElectrical'),
        sql`COUNT(id) FILTER (WHERE ${ServiceTypeEnum.MOVIMENTACAO_DE_CARGA} = ANY("risks_involved"))`.as(
          'risksMovementLoad',
        ),
        sql`COUNT(id) FILTER (WHERE ${ServiceTypeEnum.EM_ALTURA} = ANY("risks_involved"))`.as('risksMovementHeight'),
        sql`COUNT(id) FILTER (WHERE ${ServiceTypeEnum.ESCAVACAO} = ANY("risks_involved"))`.as('risksExcavation'),
        sql`COUNT(id) FILTER (WHERE ${ServiceTypeEnum.ESPACO_CONFINADO} = ANY("risks_involved"))`.as(
          'risksConfinedSpace',
        ),
        sql`COUNT(id) FILTER (WHERE ${ServiceTypeEnum.TOXICO_OU_INFLAMAVEL} = ANY("risks_involved"))`.as(
          'risksToxicFlammable',
        ),
        sql`COUNT(id) FILTER (WHERE ${ServiceTypeEnum.NITROGENIO} = ANY("risks_involved"))`.as('risksNitrogen'),
      ])
      .where('workspaceId', '=', workspaceId)
      .where('deletedAt', 'is', null)

    if (startDate) {
      query = query.where('createdAt', '>=', startDate)
    }
    if (endDate) {
      query = query.where('createdAt', '<=', endDate)
    }

    const result = await query.executeTakeFirst()

    let companyRowsQuery = this.db
      .selectFrom('serviceOrders')
      .innerJoin('serviceOrderCompanies', 'serviceOrderCompanies.serviceOrderId', 'serviceOrders.id')
      .innerJoin('companies as c', 'c.id', 'serviceOrderCompanies.companyId')
      .select((eb) => [eb.ref('c.name').as('name'), eb.fn.count('serviceOrders.id').as('quantity')])
      .where('serviceOrders.workspaceId', '=', workspaceId)
      .where('serviceOrders.deletedAt', 'is', null)

    if (startDate) {
      companyRowsQuery = companyRowsQuery.where('serviceOrders.createdAt', '>=', startDate)
    }
    if (endDate) {
      companyRowsQuery = companyRowsQuery.where('serviceOrders.createdAt', '<=', endDate)
    }

    const rows = await companyRowsQuery.groupBy('c.name').orderBy('quantity', 'desc').execute()

    const companies = rows.map((r: any) => ({
      name: r.name,
      value: typeof r.quantity === 'string' ? Number(r.quantity) : r.quantity,
    }))

    return {
      dateRange: {
        value: {
          startDate: startDate ?? null,
          endDate: endDate ?? null,
        },
        label: 'Faixa de Datas',
      },
      total: { value: result?.total ?? 0, label: 'Total de Ordens de Serviço' },
      finalized: { value: result?.finalized ?? 0, label: 'Finalizadas' },
      requested: { value: result?.requested ?? 0, label: 'Solicitações' },
      awaitingApproval: { value: result?.awaitingApproval ?? 0, label: 'Aguardando Aprovação' },
      available: { value: result?.available ?? 0, label: 'Disponíveis' },
      needsRevalidation: { value: result?.needsRevalidation ?? 0, label: 'Precisa de Revalidação' },
      level1: { value: result?.level1 ?? 0, label: 'Nível 1 - Emitir PT e AST' },
      level2: { value: result?.level2 ?? 0, label: 'Nível 2 - Emitir PT, Lista de Verificações e AST' },
      level3: { value: result?.level3 ?? 0, label: 'Nível 3 - Emitir PT, Lista de Verificações, AST e APR' },
      activityCriticalUnplanned: {
        value: result?.activityCriticalUnplanned ?? 0,
        label: 'Atividade Crítica Não Planejada',
      },
      activityCriticalPlanned: { value: result?.activityCriticalPlanned ?? 0, label: 'Atividade Crítica Planejada' },
      activityEmergency: { value: result?.activityEmergency ?? 0, label: 'Desativação Temporária do Sistema de Incêndio' },
      serviceCold: { value: result?.serviceCold ?? 0, label: 'Serviço a Frio' },
      serviceHot: { value: result?.serviceHot ?? 0, label: 'Serviço a Quente' },
      risksElectrical: { value: result?.risksElectrical ?? 0, label: 'Riscos Elétricos' },
      risksMovementLoad: { value: result?.risksMovementLoad ?? 0, label: 'Riscos Movimentação de Carga' },
      risksMovementHeight: { value: result?.risksMovementHeight ?? 0, label: 'Riscos em Altura' },
      risksExcavation: { value: result?.risksExcavation ?? 0, label: 'Riscos de Escavação' },
      risksConfinedSpace: { value: result?.risksConfinedSpace ?? 0, label: 'Riscos de Espaço Confinado' },
      risksToxicFlammable: { value: result?.risksToxicFlammable ?? 0, label: 'Riscos Tóxicos ou Inflamáveis' },
      risksNitrogen: { value: result?.risksNitrogen ?? 0, label: 'Riscos de Nitrogênio' },
      companies: {
        value: companies,
        label: 'Ordens de Serviço por Empresa',
      },
    }
  }

  async copyOrder(params: { serviceOrderId: string; createdBy: string }) {
    const { serviceOrderId, createdBy } = params
    return await this.db.transaction().execute(async (trx) => {
      const originalOrder = await trx
        .selectFrom('serviceOrders')
        .where('id', '=', serviceOrderId)
        .where('deletedAt', 'is', null)
        .selectAll()
        .executeTakeFirst()

      if (!originalOrder) {
        throw new NotFoundError('Service order not found')
      }

      const { id, createdAt, updatedAt, deletedAt, completionDate, ...orderData } = originalOrder

      orderData.status = ServiceOrderStatusEnum.EM_ANDAMENTO
      orderData.createdBy = createdBy

      const newOrder = await trx
        .insertInto('serviceOrders')
        .values({
          ...orderData,
          colors: sql`cast(${JSON.stringify(orderData.colors)} as jsonb)`,
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      const attachments = await trx
        .selectFrom('serviceOrderAttachments')
        .where('serviceOrderId', '=', serviceOrderId)
        .selectAll()
        .execute()

      if (attachments.length > 0) {
        await trx
          .insertInto('serviceOrderAttachments')
          .values(
            attachments.map((att) => ({
              ...att,
              id: undefined,
              serviceOrderId: newOrder.id,
            })),
          )
          .execute()
      }

      const equipments = await trx
        .selectFrom('serviceOrderEquipments')
        .where('serviceOrderId', '=', serviceOrderId)
        .selectAll()
        .execute()

      if (equipments.length > 0) {
        await trx
          .insertInto('serviceOrderEquipments')
          .values(
            equipments.map((eq) => ({
              ...eq,
              id: undefined,
              serviceOrderId: newOrder.id,
            })),
          )
          .execute()
      }

      const teams = await trx
        .selectFrom('serviceOrderTeams')
        .where('serviceOrderId', '=', serviceOrderId)
        .selectAll()
        .execute()

      if (teams.length > 0) {
        await trx
          .insertInto('serviceOrderTeams')
          .values(
            teams.map((tm) => ({
              ...tm,
              id: undefined,
              serviceOrderId: newOrder.id,
            })),
          )
          .execute()
      }

      const questionAnswers = await trx
        .selectFrom('serviceOrderQuestionAnswers')
        .where('serviceOrderId', '=', serviceOrderId)
        .selectAll()
        .execute()

      if (questionAnswers.length > 0) {
        await trx
          .insertInto('serviceOrderQuestionAnswers')
          .values(
            questionAnswers.map((qa) => ({
              ...qa,
              id: undefined,
              serviceOrderId: newOrder.id,
            })),
          )
          .execute()
      }

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: newOrder.id,
          action: ActionLogEnum.CREATE,
          changedByUserId: createdBy,
          newValue: newOrder,
          notes: `Service Order copied from ID: ${serviceOrderId}`,
        })
        .execute()

      return newOrder
    })
  }
}
