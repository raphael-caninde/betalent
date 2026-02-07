import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import ClientFilter from 'App/Models/ClientFilter'
import ClientFilterFolder from 'App/Models/ClientFilterFolder'
import Notebook from 'App/Models/Notebook'
import NotebookFolder from 'App/Models/NotebookFolder'

export default class ClonesController {
  public async notebook({ params, auth }: HttpContextContract) {
    const { id } = params
    const clientId = auth.user?.id

    const trx = await Database.transaction()
    const options = { client: trx }

    try {
      const notebook = await Notebook.query(options)
        .preload('questions')
        .where('id', id)
        .firstOrFail()

      const clone = await Notebook.create(
        {
          ...notebook.$attributes,
          clientId,
          id: undefined,
        },
        options
      )

      await clone.related('questions').createMany(
        notebook.questions.map((question) => {
          return {
            ...question.$attributes,
            id: undefined,
          }
        }),
        undefined,
        options
      )

      await trx.commit()

      return clone
    } catch (e) {
      await trx.rollback()
      throw e
    }
  }

  public async notebookFolder({ params, auth }: HttpContextContract) {
    const { id } = params
    const clientId = auth.user?.id

    const trx = await Database.transaction()
    const options = { client: trx }

    try {
      const folder = await NotebookFolder.query(options)
        .preload('notebooks', (builder) => {
          builder.preload('questions')
        })
        .where('id', id)
        .firstOrFail()

      const clone = await NotebookFolder.create(
        {
          ...folder.$attributes,
          clientId,
          id: undefined,
        },
        options
      )

      for (const notebook of folder.notebooks) {
        const cloneNotebook = await Notebook.create(
          {
            ...notebook.$attributes,
            clientId,
            id: undefined,
          },
          options
        )

        await cloneNotebook.related('questions').createMany(
          notebook.questions.map((question) => {
            return {
              ...question.$attributes,
              id: undefined,
            }
          }),
          undefined,
          options
        )

        await clone.related('notebooks').save(cloneNotebook)
      }

      await trx.commit()

      return clone
    } catch (e) {
      await trx.rollback()
      throw e
    }
  }

  public async filter({ params, auth }: HttpContextContract) {
    const { id } = params
    const clientId = auth.user?.id

    const trx = await Database.transaction()
    const options = { client: trx }

    try {
      const filter = await ClientFilter.query(options)
        .preload('folders')
        .where('id', id)
        .firstOrFail()

      const clone = await ClientFilter.create(
        {
          ...filter.$attributes,
          clientId,
          id: undefined,
        },
        options
      )

      await trx.commit()
      return clone
    } catch (e) {
      await trx.rollback()
      throw e
    }
  }

  public async filterFolder({ params, auth }: HttpContextContract) {
    const { id } = params
    const clientId = auth.user?.id

    const trx = await Database.transaction()
    const options = { client: trx }

    try {
      const folder = await ClientFilterFolder.query(options)
        .preload('clientFilters')
        .where('id', id)
        .firstOrFail()

      const clone = await ClientFilterFolder.create(
        {
          ...folder.$attributes,
          clientId,
          id: undefined,
        },
        options
      )

      for (const filter of folder.clientFilters) {
        const cloneFilter = await ClientFilter.create(
          {
            ...filter.$attributes,
            clientId,
            id: undefined,
          },
          options
        )

        await clone.related('clientFilters').save(cloneFilter)
      }

      await trx.commit()
    } catch (e) {
      await trx.rollback()
      throw e
    }
  }
}
