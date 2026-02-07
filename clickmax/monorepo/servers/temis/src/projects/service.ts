import { paginate, paginateToLimitOffset } from '@clickmax/models/base'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { FastifyQueues } from '@clickmax/queues'
import type { StorageS3 } from '@clickmax/storage'
import { httpErrors } from '@fastify/sensible'
import { jsonBuildObject } from 'kysely/helpers/postgres'
import { definedInProd } from '../util/assert.js'
import { Env } from '../util/environment.js'
import type {
  FilterProjectsSchema,
  ListProjectsSchema,
  ProjectWithDependencesCount,
} from './models.js'

export class ProjectsService {
  constructor(
    private db: ClickmaxKyselyDb,
    private queues = definedInProd<FastifyQueues>('queues'),
    private s3 = definedInProd<StorageS3>('s3'),
  ) {}

  async filterProjects(ownerId: string): Promise<FilterProjectsSchema> {
    return await this.db
      .selectFrom('api.Projects')
      .select([
        'api.Projects.id',
        'api.Projects.name',
        'api.Projects.slug',
        'api.Projects.active',
        'api.Projects.imageIconUrl',
      ])
      .where('api.Projects.ownerId', '=', ownerId)
      .where('api.Projects.deletedAt', 'is', null)
      .orderBy('api.Projects.name', 'asc')
      .execute()
  }

  async listProjects(dto: ListProjectsSchema, ownerId: string) {
    const { limit, offset } = paginateToLimitOffset(dto)

    const baseQuery = this.db
      .selectFrom('api.Projects')
      .where('api.Projects.ownerId', '=', ownerId)
      .where('api.Projects.deletedAt', 'is', null)
      .$if(!!dto.search, (eb) =>
        eb.where((eb) =>
          eb.or([
            eb('api.Projects.name', 'ilike', `%${dto.search}%`),
            eb('api.Projects.slug', 'ilike', `%${dto.search}%`),
          ]),
        ),
      )
      // Apply boolean filters even when value is false
      .$if(dto.isActive !== undefined, (eb) => eb.where('api.Projects.active', '=', dto.isActive!))
      .$if(dto.isImported !== undefined, (eb) =>
        eb.where('api.Projects.isImported', '=', dto.isImported!),
      )

    const [{ count: projectsCount }, projects] = await Promise.all([
      baseQuery.select((s) => s.fn.countAll<number>().as('count')).executeTakeFirstOrThrow(),

      baseQuery
        .selectAll('api.Projects')
        .leftJoinLateral(
          (eb) =>
            eb
              .selectFrom('api.Funnels')
              .select((s) => s.fn.count('api.Funnels.id').as('funnelCount'))
              .whereRef('api.Funnels.projectId', '=', 'api.Projects.id')
              .as('f_cnt'),
          (j) => j.onTrue(),
        )
        .leftJoinLateral(
          (eb) =>
            eb
              .selectFrom('api.Pages')
              .select((s) => s.fn.count('api.Pages.id').as('pageCount'))
              .whereRef('api.Pages.projectId', '=', 'api.Projects.id')
              .as('pg_cnt'),
          (j) => j.onTrue(),
        )
        .leftJoinLateral(
          (eb) =>
            eb
              .selectFrom('api.Cloakers')
              .select((s) => s.fn.count('api.Cloakers.id').as('cloakerCount'))
              .whereRef('api.Cloakers.projectId', '=', 'api.Projects.id')
              .as('c_cnt'),
          (j) => j.onTrue(),
        )
        .select(({ ref }) =>
          jsonBuildObject({
            funnelCount: ref('f_cnt.funnelCount').$castTo<number>(),
            pageCount: ref('pg_cnt.pageCount').$castTo<number>(),
            cloakerCount: ref('c_cnt.cloakerCount').$castTo<number>(),
          }).as('metrics'),
        )
        .orderBy(`api.Projects.${dto.orderBy}`, dto.orderByMode)
        .limit(limit)
        .offset(offset)
        .execute(),
    ])

    return paginate(projects, projectsCount, dto.perPage)
  }

  async getProject(slug: string, ownerId: string): Promise<ProjectWithDependencesCount> {
    const project = await this.db
      .selectFrom('api.Projects')
      .selectAll()
      .leftJoinLateral(
        (eb) =>
          eb
            .selectFrom('api.Funnels as f')
            .select((s) => s.fn.count('f.id').as('funnelCount'))
            .whereRef('f.projectId', '=', 'api.Projects.id')
            .as('f_cnt'),
        (j) => j.onTrue(),
      )
      .leftJoinLateral(
        (eb) =>
          eb
            .selectFrom('api.Pages')
            .select((s) => s.fn.count('api.Pages.id').as('pageCount'))
            .whereRef('api.Pages.projectId', '=', 'api.Projects.id')
            .as('pg_cnt'),
        (j) => j.onTrue(),
      )
      .leftJoinLateral(
        (eb) =>
          eb
            .selectFrom('api.Cloakers')
            .select((s) => s.fn.count('api.Cloakers.id').as('cloakerCount'))
            .whereRef('api.Cloakers.projectId', '=', 'api.Projects.id')
            .as('c_cnt'),
        (j) => j.onTrue(),
      )
      .select(({ ref }) =>
        jsonBuildObject({
          funnelCount: ref('f_cnt.funnelCount').$castTo<number>(),
          pageCount: ref('pg_cnt.pageCount').$castTo<number>(),
          cloakerCount: ref('c_cnt.cloakerCount').$castTo<number>(),
        }).as('metrics'),
      )
      .where('api.Projects.slug', '=', slug)
      .where('api.Projects.ownerId', '=', ownerId)
      .where('api.Projects.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()

    return project
  }

  async createProject(projectName: string, ownerId: string) {
    const slug = this.createSlug(projectName)

    const project = await this.db.transaction().execute(async (trx) => {
      const project = await trx
        .insertInto('api.Projects')
        .returningAll()
        .values({
          name: projectName,
          ownerId,
          slug,
        })
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('api.Domains')
        .values({
          name: `${slug}.${Env.CLICKMAX_DOMAIN}`,
          origin: 'clickmax',
          ownerId,
          projectId: project.id,
          status: 'connected',
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      return project
    })

    this.queues?.webhook?.add(
      'outgoingIngest',
      {
        ownerId,
        trigger: 'PROJECT_CREATED',
        body: {
          name: project.name,
        },
      },
      {
        attempts: 1,
      },
    )

    return project
  }

  async setDefaultProject(slug: string, ownerId: string): Promise<boolean> {
    const res = await this.db
      .updateTable('api.Projects')
      .set((eb) => ({
        isDefault: eb
          .case()
          .when(
            eb.exists(
              eb
                .selectFrom('api.Projects as p')
                .select('p.id')
                .whereRef('p.id', '=', 'api.Projects.id')
                .where('p.ownerId', '=', ownerId)
                .where('p.slug', '=', slug)
                .where('p.deletedAt', 'is', null),
            ),
          )
          .then(true)
          .else(false)
          .end(),
      }))
      .where('api.Projects.ownerId', '=', ownerId)
      .where('api.Projects.deletedAt', 'is', null)
      .where((eb) =>
        eb.exists(
          eb
            .selectFrom('api.Projects')
            .select((s) => s.val(1).as('one'))
            .where('ownerId', '=', ownerId)
            .where('slug', '=', slug)
            .where('deletedAt', 'is', null),
        ),
      )
      .executeTakeFirst()

    // true quando o slug existe e vira default.
    // false quando o slug não existe e nada é alterado.
    return Number(res?.numUpdatedRows ?? 0) > 0
  }

  async updateIcon(slug: string, mimetype: string, ownerId: string) {
    const project = await this.db
      .selectFrom('api.Projects')
      .select('id')
      .where('api.Projects.slug', '=', slug)
      .where('api.Projects.ownerId', '=', ownerId)
      .where('api.Projects.deletedAt', 'is', null)
      .executeTakeFirstOrThrow(() => httpErrors.notFound('Project not found'))

    const filename = `${ownerId}/icon/${project.id}`

    const [signedUrl, finalUrl] = await Promise.all([
      this.s3?.projects.getSignedUploadUrl([filename], mimetype),
      this.s3?.projects.getUrl([filename]),
    ])

    await this.s3?.projects.invalidateFiles([filename])

    await this.db
      .updateTable('api.Projects')
      .set({ imageIconUrl: finalUrl })
      .where('api.Projects.id', '=', project.id)
      .where('api.Projects.ownerId', '=', ownerId)
      .execute()

    return {
      signedUrl,
      filename,
      finalUrl,
    }
  }

  private createSlug(name: string) {
    return name
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // remove diacríticos
      .toLowerCase()
      .replace(/\//g, '-') // Substitui barras por hífens
      .replace(/[^a-z0-9\s-]/g, '') // Remove caracteres especiais exceto espaços e hífens
      .replace(/\s+/g, '-') // Substitui espaços por hífens
      .replace(/-+/g, '-') // Remove hífens duplicados
      .replace(/^-|-$/g, '') // Remove hífens no início e fim
  }
}
