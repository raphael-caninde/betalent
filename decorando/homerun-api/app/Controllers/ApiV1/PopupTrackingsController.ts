import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import PopupTrackingFilterValidator from 'App/Validators/PopupTracking/PopupTrackingFilterValidator'
import excelJS from 'exceljs'
import Application from '@ioc:Adonis/Core/Application'
import Env from '@ioc:Adonis/Core/Env'
import Client from 'App/Models/Client'
import { hasClientPaidClasses } from 'App/Repositories/Client/ClientRepository'
import { DateTime } from 'luxon'

export default class PopupTrackingsController {
  public async index({ request, response }: HttpContextContract) {
    const { startDate, endDate, popupId } = await request.validate(PopupTrackingFilterValidator)

    const popupTrackings = await Client.query()
      .select(
        'clients.email',
        'clients.id',
        'clients.name',
        'clients.phone',
        'pt.click_date',
        'pt.total_clicks',
        'c.name as classe'
      )
      .join('popups_trackings as pt', 'clients.id', 'pt.client_id')
      .join('popups as p', 'p.id', 'pt.popup_id')
      .join('classes as c', 'c.id', 'p.class_id')
      .if(startDate, (builder) => {
        if (startDate) builder.where('pt.click_date', '>=', startDate.toFormat('yyyy-MM-dd'))
      })
      .if(endDate, (builder) => {
        if (endDate) builder.where('pt.click_date', '<=', endDate.toFormat('yyyy-MM-dd'))
      })
      .if(popupId, (builder) => builder.where('pt.popup_id', popupId!))
      .where('clients.migrated', true)
      .orderBy('pt.click_date', 'desc')
      .orderBy('name', 'desc')

    const csvData = await Promise.all(
      popupTrackings.map(async (item) => {
        const clickDate = DateTime.fromJSDate(new Date(item.$extras.click_date))
        const formattedDate = clickDate.toFormat('dd/MM/yyyy')

        return {
          email: item.email,
          name: item.name,
          phone: item.$original.phone,
          date: formattedDate,
          mode: (await hasClientPaidClasses(item)) ? 'Pago' : 'Gratuito',
          total: item.$extras.total_clicks,
          link: item.$extras.link,
          class: item.$extras.classe,
        }
      })
    )

    const workbook = new excelJS.Workbook()
    const worksheet = workbook.addWorksheet('popups_trackings')

    worksheet.columns = [
      { header: 'Nome', key: 'name', width: 15 },
      { header: 'Email', key: 'email', width: 15 },
      { header: 'Telefone', key: 'phone', width: 25 },
      { header: 'Clicou em', key: 'date', width: 25 },
      { header: 'Gratuito/Pago', key: 'mode', width: 10 },
      { header: 'Total de click', key: 'total', width: 10 },
      { header: 'Popup', key: 'class', width: 20 },
    ]

    worksheet.addRows(csvData)

    const path = Application.makePath(
      Env.get('NODE_ENV') === 'production' ? '..' : '',
      'tmp',
      'exports',
      'poupsTracking.xlsx'
    )
    await workbook.xlsx.writeFile(path)

    return response.attachment(path, 'poupsTracking.xlsx')
  }

  public async show({ request, response }: HttpContextContract) {
    const {
      startDate,
      endDate,
      page = 1,
      limit = 10,
      popupId,
    } = await request.validate(PopupTrackingFilterValidator)

    const query = Client.query()
      .select(
        'clients.email',
        'clients.id',
        'clients.name',
        'clients.phone',
        'pt.click_date as clickDate',
        'c.name as classe'
      )
      .join('popups_trackings as pt', 'clients.id', 'pt.client_id')
      .join('popups as p', 'p.id', 'pt.popup_id')
      .join('classes as c', 'c.id', 'p.class_id')
      .if(popupId, (builder) => builder.where('pt.popup_id', popupId!))
      .if(startDate, (builder) =>
        builder.where('pt.click_date', '>=', startDate!.toFormat('yyyy-MM-dd'))
      )
      .if(endDate, (builder) =>
        builder.where('pt.click_date', '<=', endDate!.toFormat('yyyy-MM-dd'))
      )
      .groupBy('popup_id', 'clients.email', 'pt.click_date')

    const popupTrackings = await query.paginate(page, limit)

    const data = {
      data: await Promise.all(
        popupTrackings.all().map(async (item) => ({
          ...item.serialize(),
          clickDate: item.$extras.clickDate,
          classe: item.$extras.classe,
          mode: (await hasClientPaidClasses(item)) ? 'Pago' : 'Gratuito',
        }))
      ),
      meta: popupTrackings.getMeta(),
    }

    response.ok(data)
  }
}
