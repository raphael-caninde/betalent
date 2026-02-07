import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import SubMatter from 'App/Models/SubMatter'
import {
  CreateSubMatterValidator,
  FilterSubMatterValidator,
  UpdateSubMatterValidator,
} from 'App/Validators/submatters/SubMatterValidator'
import ReorderSubMatter from 'App/Jobs/ReorderSubMatter/ReorderSubMatter'
import Bull from '@ioc:Rocketseat/Bull'

export default class SubMattersController {
  public async index({ response, request }: HttpContextContract) {
    const { limit, page, matterId, search } = await request.validate(FilterSubMatterValidator)

    const submatters = await SubMatter.query()
      .where('matter_id', matterId!)
      .if(search, (builder) => builder.andWhereILike('name', `%${search!}%`))
      .orderBy([
        {
          column: 'matter_id',
          order: 'asc',
        },
        {
          column: 'position',
          order: 'asc',
        },
      ])
      .paginate(page, limit)

    return response.ok(submatters)
  }

  public async store({ response, request }: HttpContextContract) {
    const payload = await request.validate(CreateSubMatterValidator)
    const position = await SubMatter.query()
      .where('matterId', payload.matterId)
      .count('*', 'total')
      .first()

    const submatter = await SubMatter.create({
      ...payload,
      position: position?.$extras.total + 1,
    })
    return response.ok(submatter)
  }

  public async show({ response, request }: HttpContextContract) {
    const submatter = await SubMatter.findOrFail(request.params().id)

    return response.ok(submatter)
  }

  public async update({ response, request }: HttpContextContract) {
    const payload = await request.validate(UpdateSubMatterValidator)

    const subMatter = await SubMatter.findOrFail(request.params().id)

    if (subMatter.matterId !== payload.matterId) {
      Bull.add(new ReorderSubMatter().key, {
        matterId: subMatter.matterId,
        position: subMatter.position,
      })

      const lastPosition = await SubMatter.query()
        .where('matter_id', payload.matterId)
        .orderBy('position', 'desc')
        .first()

      payload['position'] = lastPosition ? lastPosition.position + 1 : 1
    }

    await subMatter.merge(payload).save()

    return response.ok(subMatter)
  }

  public async destroy({ response, request }: HttpContextContract) {
    const subMatter = await SubMatter.findOrFail(request.params().id)

    Bull.add(new ReorderSubMatter().key, {
      matterId: subMatter.matterId,
      position: subMatter.position,
    })

    await subMatter.delete()

    response.noContent()
  }
}
