import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import { actions } from 'App/Models/Tracking'
import IndexValidator from 'App/Validators/ApiV1/Leads/Validator'
import { PaginationValidator } from 'App/Validators/ParamsValidator'
import { DateTime } from 'luxon'

export default class Controller {
  public async index({ response, request }: HttpContextContract) {
    const { startDate, endDate } = await request.validate(IndexValidator)
    const { page, limit } = await request.validate(PaginationValidator)

    const endDateOrDefault = endDate ? endDate : DateTime.now()
    const startDateOrDefault = startDate ? startDate : endDateOrDefault.minus({ months: 1 })

    const startDateFormatted = startDateOrDefault.toFormat('yyyy-MM-dd HH:mm:ss')
    const endDateFormatted = endDateOrDefault.toFormat('yyyy-MM-dd HH:mm:ss')

    const offset = (page - 1) * limit

    const query = `
      WITH last_tracking AS (
          SELECT
              client_id,
              MAX(created_at) AS max_track_at
          FROM trackings
          WHERE created_at BETWEEN ? AND ?
          GROUP BY client_id
      ),
      tracking_details AS (
          SELECT
              t.client_id,
              t.action,
              t.created_at AS latest_tracking_created_at
          FROM trackings t
          JOIN last_tracking lt ON lt.client_id = t.client_id AND lt.max_track_at = t.created_at
      ),
      valid_classes AS (
          SELECT
              cc.client_id,
              cc.class_id,
              cc.expiration_date,
              ROW_NUMBER() OVER (
                  PARTITION BY cc.client_id
                  ORDER BY cc.expiration_date DESC, cc.expiration_date IS NULL
              ) AS rn
          FROM class_clients cc
          JOIN last_tracking lt ON cc.client_id = lt.client_id
          WHERE
              cc.expiration_date IS NULL
              OR cc.expiration_date > lt.max_track_at
      )
      SELECT
          c.id,
          c.email,
          c.name,
          c.phone,
          td.action,
          td.latest_tracking_created_at AS tracking_created_at,
          vc.class_id AS latest_class_id,
          cl.name AS latest_class_name,
          vc.expiration_date AS latest_expiration_date
      FROM clients c
      JOIN tracking_details td ON td.client_id = c.id
      LEFT JOIN valid_classes vc ON vc.client_id = c.id AND vc.rn = 1
      LEFT JOIN classes cl ON cl.id = vc.class_id
      WHERE
          c.migrated = TRUE
          AND NOT EXISTS (
              SELECT 1
              FROM class_clients cc
              WHERE
                  cc.client_id = c.id
                  AND cc.is_refunded = FALSE
                  AND cc.is_canceled = FALSE
                  AND cc.created_at < td.latest_tracking_created_at
                  AND cc.expiration_date > td.latest_tracking_created_at
          )
      ORDER BY c.id ASC
      LIMIT ? OFFSET ?
    `

    const countQuery = `
      WITH last_tracking AS (
          SELECT
              client_id,
              MAX(created_at) AS max_track_at
          FROM trackings
          WHERE created_at BETWEEN ? AND ?
          GROUP BY client_id
      ),
      tracking_details AS (
          SELECT
              t.client_id,
              t.action,
              t.created_at AS latest_tracking_created_at
          FROM trackings t
          JOIN last_tracking lt ON lt.client_id = t.client_id AND lt.max_track_at = t.created_at
      ),
      valid_classes AS (
          SELECT
              cc.client_id,
              cc.class_id,
              cc.expiration_date,
              ROW_NUMBER() OVER (
                  PARTITION BY cc.client_id
                  ORDER BY cc.expiration_date DESC, cc.expiration_date IS NULL
              ) AS rn
          FROM class_clients cc
          JOIN last_tracking lt ON cc.client_id = lt.client_id
          WHERE
              cc.expiration_date IS NULL
              OR cc.expiration_date > lt.max_track_at
      )
      SELECT COUNT(*) as total
      FROM clients c
      JOIN tracking_details td ON td.client_id = c.id
      LEFT JOIN valid_classes vc ON vc.client_id = c.id AND vc.rn = 1
      LEFT JOIN classes cl ON cl.id = vc.class_id
      WHERE
          c.migrated = TRUE
          AND NOT EXISTS (
              SELECT 1
              FROM class_clients cc
              WHERE
                  cc.client_id = c.id
                  AND cc.is_refunded = FALSE
                  AND cc.is_canceled = FALSE
                  AND cc.created_at < td.latest_tracking_created_at
                  AND cc.expiration_date > td.latest_tracking_created_at
          )
    `

    const [leads, countResult] = await Promise.all([
      Database.rawQuery(query, [startDateFormatted, endDateFormatted, limit, offset]),
      Database.rawQuery(countQuery, [startDateFormatted, endDateFormatted]),
    ])

    const total = countResult[0][0]?.total || 0
    const leadsData = leads[0] || []

    const lastPage = Math.ceil(total / limit)

    return response.ok({
      data: leadsData.map((lead) => ({
        id: lead.id,
        email: lead.email,
        name: lead.name,
        phone: lead.phone,
        action: actions[lead.action],
        clickDate: lead.tracking_created_at,
        latestClassId: lead.latest_class_id,
        latestClassName: lead.latest_class_name,
        latestExpirationDate: lead.latest_expiration_date,
      })),
      meta: {
        total,
        perPage: limit,
        currentPage: page,
        lastPage: lastPage,
        firstPage: 1,
        firstPageUrl: '/?page=1',
        lastPageUrl: `/?page=${lastPage}`,
        nextPageUrl: page < lastPage ? `/?page=${page + 1}` : null,
        previousPageUrl: page > 1 ? `/?page=${page - 1}` : null,
      },
    })
  }
}
