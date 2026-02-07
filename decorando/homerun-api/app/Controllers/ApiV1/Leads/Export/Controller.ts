import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import { actions } from 'App/Models/Tracking'
import IndexValidator from 'App/Validators/ApiV1/Leads/Validator'
import { DateTime } from 'luxon'
import Application from '@ioc:Adonis/Core/Application'
import Env from '@ioc:Adonis/Core/Env'
import excelJS from 'exceljs'
import fs from 'fs'
import path from 'path'
import Database from '@ioc:Adonis/Lucid/Database'

export default class Controller {
  public async index({ response, request }: HttpContextContract) {
    const { startDate, endDate } = await request.validate(IndexValidator)

    const endDateOrDefault = endDate ? endDate : DateTime.now()
    const startDateOrDefault = startDate ? startDate : endDateOrDefault.minus({ months: 1 })

    const startDateFormatted = startDateOrDefault.toFormat('yyyy-MM-dd HH:mm:ss')
    const endDateFormatted = endDateOrDefault.toFormat('yyyy-MM-dd HH:mm:ss')

    const leadsQuery = await Database.rawQuery(
      `WITH last_tracking AS (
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
  `,
      [startDateFormatted, endDateFormatted]
    )

    const leads = leadsQuery[0] || []

    // Prepara dados para exportação
    const csvData = leads.map((lead) => ({
      name: lead.name,
      email: lead.email,
      phone: lead.phone,
      action: actions[lead.action],
      className: lead.latest_class_name,
    }))

    const workbook = new excelJS.Workbook()
    const worksheet = workbook.addWorksheet('leads')
    worksheet.columns = [
      { header: 'Nome', key: 'name', width: 25 },
      { header: 'Email', key: 'email', width: 30 },
      { header: 'Telefone', key: 'phone', width: 20 },
      { header: 'Ação', key: 'action', width: 15 },
      { header: 'Classe', key: 'className', width: 25 },
    ]
    worksheet.addRows(csvData)

    const exportDir = Application.makePath(
      Env.get('NODE_ENV') === 'production' ? '..' : '',
      'tmp',
      'exports'
    )
    await fs.promises.mkdir(exportDir, { recursive: true })

    const filePath = path.join(exportDir, 'leads.xlsx')
    await workbook.xlsx.writeFile(filePath)

    return response.attachment(filePath, 'leads.xlsx')
  }
}
