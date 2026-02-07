import type { initDatabase } from '~/server/database/database'
import type { UpdateServiceOrderConfinedSpace } from '../../core/models/service-order-confined-space'
import { ActionLogEnum } from '~/server/types/enums/action-log.enum'
import { sql } from 'kysely'
import { jsonObjectFrom, jsonArrayFrom } from 'kysely/helpers/postgres'
import { ServiceTypeEnum } from '~/server/types/enums/service-type-color.enum'

export class ServiceOrderConfinedSpaceRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(params: { serviceOrderId: string; createdBy: string }) {
    const { createdBy, serviceOrderId } = params

    return await this.db.transaction().execute(async (trx) => {
      const exists = await trx
        .selectFrom('serviceOrderConfinedSpaces')
        .where('serviceOrderId', '=', serviceOrderId)
        .where('deletedAt', 'is', null)
        .select('id')
        .executeTakeFirst()

      if (!exists) {
        const newConfinedSpace = await trx
          .insertInto('serviceOrderConfinedSpaces')
          .values({ serviceOrderId })
          .returningAll()
          .executeTakeFirstOrThrow()

        await trx
          .insertInto('serviceOrderLogs')
          .values({
            serviceOrderId,
            action: ActionLogEnum.CREATE,
            changedByUserId: createdBy,
            newValue: newConfinedSpace,
            notes: 'Service Order Confined Space created',
          })
          .execute()

        // add default questions for confined space
        const questions = await trx
          .selectFrom('questions')
          .where('servicesType', '=', ServiceTypeEnum.ESPACO_CONFINADO)
          .selectAll()
          .execute()

        await trx
          .insertInto('serviceOrderQuestionAnswers')
          .values(
            questions.map((question) => ({
              serviceOrderId,
              questionId: question.id,
              answer: null,
              metadata: null,
              answerBy: null,
            })),
          )
          .execute()
      }
    })
  }

  async getConfinedSpace(params: { id?: string; serviceOrderId?: string }) {
    const { id, serviceOrderId } = params
    let query = this.db
      .selectFrom('serviceOrderConfinedSpaces')
      .leftJoin('serviceOrders', 'serviceOrders.id', 'serviceOrderConfinedSpaces.serviceOrderId')
      .leftJoin('employees as pr', 'pr.id', 'serviceOrders.primaryRequesterId')
      .leftJoin('employees as sr', 'sr.id', 'serviceOrders.secondaryRequesterId')
      .leftJoin('employees as es', 'es.id', 'serviceOrderConfinedSpaces.entrySupervisorId')
      .leftJoin('employees as saf', 'saf.id', 'serviceOrderConfinedSpaces.safetyObserverId')
      .leftJoin('areas', 'areas.id', 'serviceOrders.areaId')
      .leftJoin('serviceOrderCompanies', 'serviceOrderCompanies.serviceOrderId', 'serviceOrders.id')
      .selectAll('serviceOrderConfinedSpaces')
      .select((eb) => [
        'serviceOrders.numberOfPeople',
        'serviceOrders.serviceType',
        'serviceOrders.primaryRequesterId',
        'serviceOrders.secondaryRequesterId',
        'serviceOrders.description',
        'serviceOrders.workShift',
        'serviceOrders.areaId',
        'serviceOrders.code',
        'serviceOrders.expectedStartDate',
        'serviceOrders.expectedEndDate',
        'serviceOrders.activityClassification',
        'serviceOrders.risksInvolved',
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
          eb
            .selectFrom('employees')
            .selectAll('employees')
            .whereRef('employees.id', '=', 'serviceOrderConfinedSpaces.safetyObserverId'),
        ).as('safetyObserver'),
        jsonObjectFrom(
          eb
            .selectFrom('employees')
            .selectAll('employees')
            .whereRef('employees.id', '=', 'serviceOrderConfinedSpaces.safetyObserverId'),
        ).as('entrySupervisor'),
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
                eb.selectFrom('companies').selectAll('companies').whereRef('companies.id', '=', 'employees.companyId'),
              ).as('company'),
            ])
            .whereRef('serviceOrderTeams.serviceOrderId', '=', 'serviceOrders.id'),
        ).as('teams'),
        jsonArrayFrom(
          eb
            .selectFrom('serviceOrderQuestionAnswers')
            .innerJoin('questions', 'questions.id', 'serviceOrderQuestionAnswers.questionId')
            .leftJoin('employees', 'employees.id', 'serviceOrderQuestionAnswers.answerBy')
            .where('questions.servicesType', '=', ServiceTypeEnum.ESPACO_CONFINADO)
            .selectAll('serviceOrderQuestionAnswers')
            .select([
              jsonObjectFrom(
                eb
                  .selectFrom('questions')
                  .selectAll('questions')
                  .whereRef('questions.id', '=', sql.ref('serviceOrderQuestionAnswers.questionId')),
              ).as('question'),
              jsonObjectFrom(
                eb
                  .selectFrom('employees')
                  .selectAll('employees')
                  .whereRef('employees.id', '=', sql.ref('serviceOrderQuestionAnswers.answerBy')),
              ).as('answerBy'),
            ])
            .whereRef('serviceOrderQuestionAnswers.serviceOrderId', '=', 'serviceOrders.id')
            .orderBy('questions.order')
        ).as('questionAnswers'),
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
      .where('serviceOrderConfinedSpaces.deletedAt', 'is', null)

    if (serviceOrderId) {
      query = query.where('serviceOrderConfinedSpaces.serviceOrderId', '=', serviceOrderId)
    }
    if (id) {
      query = query.where('serviceOrderConfinedSpaces.id', '=', id)
    }

    return await query.executeTakeFirstOrThrow()
  }

  async delete(params: { id: string; changedByUserId: string }) {
    const { id, changedByUserId } = params

    return await this.db.transaction().execute(async (trx) => {
      const previousValue = await trx
        .selectFrom('serviceOrderConfinedSpaces')
        .where('id', '=', id)
        .where('deletedAt', 'is', null)
        .selectAll()
        .executeTakeFirstOrThrow()

      await trx
        .updateTable('serviceOrderConfinedSpaces')
        .set({ deletedAt: new Date() })
        .where('id', '=', id)
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: previousValue.serviceOrderId,
          action: ActionLogEnum.DELETE,
          changedByUserId,
          newValue: {},
          previousValue,
          notes: 'Service Order Confined Space deleted',
        })
        .execute()
    })
  }

  async update(params: { id: string; data: UpdateServiceOrderConfinedSpace; changedByUserId: string }) {
    const { id, data, changedByUserId } = params
    return await this.db.transaction().execute(async (trx) => {
      const previousValue = await trx
        .selectFrom('serviceOrderConfinedSpaces')
        .where('id', '=', id)
        .where('deletedAt', 'is', null)
        .selectAll()
        .executeTakeFirstOrThrow()

      const confinedSpace = await trx
        .updateTable('serviceOrderConfinedSpaces')
        .set(data)
        .where('id', '=', id)
        .where('deletedAt', 'is', null)
        .returningAll()
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('serviceOrderLogs')
        .values({
          serviceOrderId: confinedSpace.serviceOrderId,
          action: ActionLogEnum.UPDATE,
          changedByUserId,
          newValue: confinedSpace,
          previousValue,
          notes: 'Service Order Confined Space updated',
        })
        .execute()

      return confinedSpace
    })
  }
}
