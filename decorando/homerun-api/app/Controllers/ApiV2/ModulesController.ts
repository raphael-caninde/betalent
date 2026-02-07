import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import Client from 'App/Models/Client'
import Module from 'App/Models/Module'
import { ModulesPaginateValidator } from 'App/Validators/modules/ModulesValidator'
import { DateTime } from 'luxon'

export default class ModulesController {
  public async index({ response, request, auth }: HttpContextContract) {
    const { id } = auth.user as Client
    const { search, page = 1, limit = 10 } = await request.validate(ModulesPaginateValidator)

    const client = await Client.query().where('id', id).first()
    const classes = await client
      ?.related('classes')
      .query()
      .pivotColumns(['expiration_date'])
      .where('isPaid', 1)
      .where('expiration_date', '>', new Date())
      .first()

    const modules = await Module.query()
      .select(
        'modules.*',
        'client_last_access_modules.last_access as lastAccess',
        'client_favorite_modules.id as favorite'
      )
      .if(classes, (builderPaid) =>
        builderPaid
          .innerJoin('class_modules', 'class_modules.module_id', 'modules.id')
          .innerJoin('classes', 'classes.id', 'class_modules.class_id')
          .innerJoin('class_clients', 'class_clients.class_id', 'classes.id')
          .where('class_clients.expiration_date', '>=', DateTime.now().toJSDate())
          .where('class_clients.client_id', id)
          .where('class_clients.is_canceled', 0)
          .where('classes.is_paid', 1)
          .where('isFree', 0)
      )
      .if(!classes, (builderFree) =>
        builderFree
          .whereHas('classes', (builderClasses) => {
            builderClasses
              .whereHas('clients', (builderClients) => {
                builderClients
                  .where('expirationDate', '>=', DateTime.now().toJSDate())
                  .where('isCanceled', 0)
                  .where('client_id', id)
              })
              .where('isPaid', 0)
          })
          .orWhere('isFree', 1)
      )
      .if(search, (builder) => builder.whereILike('modules.name', `%${search ?? ''}%`))
      .joinRaw(
        'LEFT JOIN client_last_access_modules ON client_last_access_modules.module_id = modules.id AND client_last_access_modules.client_id = ?',
        [id]
      )
      .joinRaw(
        Database.raw(
          `LEFT JOIN client_favorite_modules ON client_favorite_modules.client_id = '${id}' AND client_favorite_modules.module_id = modules.id`
        )
      )
      .groupBy('modules.id')
      .orderBy('name')
      .paginate(page as number, limit as number)

    const moduleIDs = modules.map((row) => row.id)

    const expiredModules = await Module.query()
      .select('modules.*', 'client_last_access_modules.last_access as lastAccess')
      .whereHas('classes', (builderClasses) => {
        builderClasses
          .whereHas('clients', (builderClients) => {
            builderClients
              .where('expirationDate', '<', DateTime.now().toJSDate())
              .orWhere('isCanceled', 1)
              .where('client_id', id)
          })
          .where('isPaid', 1)
      })
      .whereNotIn('modules.id', moduleIDs)
      .if(classes, (classBuilder) =>
        classBuilder.where((builder) => {
          modules.map((module) => {
            return module.name.split(' ').map((word) => {
              if (word.length > 4) {
                builder.orWhereILike('name', `%${word}%`)
              }
            })
          })
        })
      )
      .if(search, (builder) => builder.whereILike('modules.name', `%${search ?? ''}%`))
      .joinRaw(
        'LEFT JOIN client_last_access_modules ON client_last_access_modules.module_id = modules.id AND client_last_access_modules.client_id = ?',
        [id]
      )
      .groupBy('modules.id')
      .orderByRaw('RAND()')
      .limit(2)

    const clientLastAccessModules = await Module.query()
      .select('modules.*', 'client_last_access_modules.last_access as lastAccess')
      .whereHas('accessedModules', (builder) =>
        builder.where('client_id', id).orderBy('last_access', 'desc')
      )
      .if(classes, (builderPaid) =>
        builderPaid
          .whereHas('classes', (builderClasses) => {
            builderClasses
              .whereHas('clients', (builderClients) => {
                builderClients
                  .where('expirationDate', '>=', DateTime.now().toJSDate())
                  .where('isCanceled', 0)
                  .where('client_id', id)
              })
              .where('isPaid', 1)
          })
          .where('isFree', 0)
      )
      .if(!classes, (builderFree) =>
        builderFree
          .whereHas('classes', (builderClasses) => {
            builderClasses
              .whereHas('clients', (builderClients) => {
                builderClients.where('isCanceled', 0).where('client_id', id)
              })
              .where('isPaid', 0)
          })
          .where('isFree', 1)
      )
      .if(search, (builder) => builder.whereILike('modules.name', `%${search ?? ''}%`))
      .joinRaw(
        'LEFT JOIN client_last_access_modules ON client_last_access_modules.module_id = modules.id AND client_last_access_modules.client_id = ?',
        [id]
      )
      .orderBy('last_access', 'desc')
      .groupBy('modules.id')
      .limit(2)

    const clientFavoriteModules = await Module.query()
      .select('modules.*', 'client_last_access_modules.last_access as lastAccess')
      .whereHas('favoriteModules', (builder) => builder.where('client_id', id))
      .if(classes, (builderPaid) =>
        builderPaid
          .whereHas('classes', (builderClasses) => {
            builderClasses
              .whereHas('clients', (builderClients) => {
                builderClients
                  .where('expirationDate', '>=', DateTime.now().toJSDate())
                  .where('isCanceled', 0)
                  .where('client_id', id)
              })
              .where('isPaid', 1)
          })
          .where('isFree', 0)
      )
      .if(!classes, (builderFree) =>
        builderFree
          .whereHas('classes', (builderClasses) => {
            builderClasses
              .whereHas('clients', (builderClients) => {
                builderClients
                  .where('expirationDate', '>=', DateTime.now().toJSDate())
                  .where('isCanceled', 0)
                  .where('client_id', id)
              })
              .where('isPaid', 0)
          })
          .orWhere('isFree', 1)
      )
      .if(search, (builder) => builder.whereILike('modules.name', `%${search ?? ''}%`))
      .joinRaw(
        'LEFT JOIN client_last_access_modules ON client_last_access_modules.module_id = modules.id AND client_last_access_modules.client_id = ?',
        [id]
      )
      .groupBy('modules.id')
      .orderBy('name')

    return response.ok({
      meta: modules.getMeta(),
      modules: modules.all().map((acquiredModule) => ({
        ...acquiredModule.serialize(),
        lastAcess: acquiredModule.$extras.lastAccess,
        isFavorite: acquiredModule.$extras.favorite !== null,
      })),
      others:
        client &&
        (await client.related('classes').query()).filter((classe) => classe.id === 110).length === 0
          ? expiredModules
          : '',
      lastAccessModules: clientLastAccessModules.map((accessedModule) => ({
        ...accessedModule.serialize(),
        expired: !!expiredModules.find((expModule) => expModule.id === accessedModule.id),
        lastAcess: accessedModule.$extras.lastAccess,
      })),
      favoriteClasses: clientFavoriteModules.map((favoriteModule) => ({
        ...favoriteModule.serialize(),
        expired: !!expiredModules.find((expModule) => expModule.id === favoriteModule.id),
        lastAcess: favoriteModule.$extras.lastAccess,
      })),
    })
  }
}
