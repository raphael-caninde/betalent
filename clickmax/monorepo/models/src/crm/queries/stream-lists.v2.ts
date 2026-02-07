import type {
  ExpressionBuilder,
  ExpressionWrapper,
  OrderByDirection,
  Selectable,
  SelectQueryBuilder,
  SqlBool,
} from 'kysely'
import type { ClickmaxKyselyDb } from '../../clickmax/index.js'
import type { Crm } from '../../clickmax/types.js'
import type { LeadsOrderBy } from '../schema.js'

// simple helper to filter out undefined values
function filterLeadsFn(x: unknown): x is ExpressionWrapper<any, any, SqlBool> {
  return !!x
}

/**
 * Retorna um async iterator de ids de leads únicos compostos em varias listas
 */
export async function* streamLeadIdsInLists(
  clickmaxDb: ClickmaxKyselyDb,
  lists: Pick<Selectable<Crm.Lists>, 'filter'>[],
  ownerId: string,
): AsyncIterableIterator<{ id: string }> {
  yield* clickmaxDb
    .selectFrom('crm.Leads')
    .distinct()
    .select('crm.Leads.id')
    .where('crm.Leads.ownerId', '=', ownerId)
    .where('crm.Leads.deletedAt', 'is', null)
    .$if(needsLeadsSubmissionsInnerJoin(lists), (eb) =>
      eb.innerJoin('crm.LeadSubmissions', 'crm.LeadSubmissions.leadId', 'crm.Leads.id'),
    )
    .$if(
      lists.some((l) => l.filter.tags?.length),
      (eb) => eb.innerJoin('crm.AppliedTags', 'crm.AppliedTags.leadId', 'crm.Leads.id'),
    )
    .$if(!!lists.length, (eb) => eb.where((eb) => createListsFilterWhere(eb, lists)))
    .stream()
}

/**
 * Retorna um async iterator de leads de leads únicos compostos em varias listas
 */
export async function* streamLeadsInLists<
  const C extends (eb: SelectQueryBuilder<any, any, any>) => any,
>(
  clickmaxDb: ClickmaxKyselyDb,
  lists: Pick<Selectable<Crm.Lists>, 'filter'>[],
  ownerId: string,
  extraFilters?: C,
): AsyncIterableIterator<Selectable<Crm.Leads>> {
  yield* clickmaxDb
    .selectFrom('crm.Leads')
    .selectAll('crm.Leads')
    .distinctOn('crm.Leads.id')
    .where('crm.Leads.ownerId', '=', ownerId)
    .where('crm.Leads.deletedAt', 'is', null)
    .$if(!!extraFilters, extraFilters!)
    .$if(needsLeadsSubmissionsInnerJoin(lists), (eb) =>
      eb.leftJoin('crm.LeadSubmissions', 'crm.LeadSubmissions.leadId', 'crm.Leads.id'),
    )
    .$if(
      lists.some((l) => l.filter.tags?.length),
      (eb) => eb.leftJoin('crm.AppliedTags', 'crm.AppliedTags.leadId', 'crm.Leads.id'),
    )
    .$if(!!lists.length, (eb) => eb.where((eb) => createListsFilterWhere(eb, lists)))
    .stream()
}

/**
 * Retorna a contagem de leads em várias listas de uma vez só
 */
export async function countAllLeadsInLists(
  clickmaxDb: ClickmaxKyselyDb,
  lists: Pick<Selectable<Crm.Lists>, 'filter'>[],
  ownerId: string,
  leadId?: string,
): Promise<number> {
  const count = await clickmaxDb
    .selectFrom('crm.Leads')
    .select((s) => s.fn.count('crm.Leads.id').distinct().as('count'))
    .where('crm.Leads.ownerId', '=', ownerId)
    .where('crm.Leads.deletedAt', 'is', null)
    .$if(!!leadId, (qb) => qb.where('crm.Leads.id', '=', leadId!))
    .$if(needsLeadsSubmissionsInnerJoin(lists), (eb) =>
      eb.innerJoin('crm.LeadSubmissions', 'crm.LeadSubmissions.leadId', 'crm.Leads.id'),
    )
    .$if(
      lists.some((l) => l.filter.tags?.length),
      (eb) => eb.innerJoin('crm.AppliedTags', 'crm.AppliedTags.leadId', 'crm.Leads.id'),
    )
    .$if(!!lists.length, (eb) => eb.where((eb) => createListsFilterWhere(eb, lists)))
    .executeTakeFirstOrThrow()

  return Number(count.count)
}

/**
 * Retorna uma lista paginada de leads em uma lista
 */
export async function paginateLeadsInLists(
  clickmaxDb: ClickmaxKyselyDb,
  lists: Pick<Selectable<Crm.Lists>, 'filter'>[],
  ownerId: string,
  limit: number,
  offset: number,
  orderBy?: LeadsOrderBy,
  extraFilters?: (eb: SelectQueryBuilder<any, any, any>) => typeof eb,
) {
  for (const list of lists) {
    if (list.filter.dateRange) {
      list.filter.dateRange.from = new Date(list.filter.dateRange.from)
      list.filter.dateRange.to = new Date(list.filter.dateRange.to)
    }
  }

  return clickmaxDb
    .selectFrom('crm.Leads')
    .selectAll('crm.Leads')
    .distinct()
    .orderBy(resolveOrderByExpression(orderBy))
    .where('crm.Leads.ownerId', '=', ownerId)
    .where('crm.Leads.deletedAt', 'is', null)
    .$if(!!extraFilters, extraFilters!)
    .limit(limit)
    .offset(offset)
    .$if(needsLeadsSubmissionsInnerJoin(lists), (eb) =>
      eb.innerJoin('crm.LeadSubmissions', 'crm.LeadSubmissions.leadId', 'crm.Leads.id'),
    )
    .$if(
      lists.some((l) => l.filter.tags?.length),
      (eb) => eb.innerJoin('crm.AppliedTags', 'crm.AppliedTags.leadId', 'crm.Leads.id'),
    )
    .$if(!!lists.length, (eb) => eb.where((eb) => createListsFilterWhere(eb, lists)))
    .execute()
}

/**
 * Retorna uma query de order by dinâmica para leads
 */
export function resolveOrderByExpression(
  orderBy?: LeadsOrderBy,
): `${keyof Crm.Leads & string} ${OrderByDirection}`[] {
  if (!orderBy) {
    return ['createdAt desc']
  }

  const expression: `${keyof Crm.Leads & string} ${OrderByDirection}`[] = []
  for (const [key, direction] of Object.entries(orderBy)) {
    expression.push(`${key as keyof Crm.Leads} ${direction}`)
  }
  return expression
}

/**
 * Cria um where query baseada em filtros de listas
 */
export function createListsFilterWhere(
  eb: ExpressionBuilder<any, any>,
  lists: Pick<Selectable<Crm.Lists>, 'filter'>[],
) {
  for (const list of lists) {
    if (list.filter.productsSoldRange) {
      throw new Error('productsSoldRange is not supported yet.')
    }

    if (list.filter.productsPriceRange) {
      throw new Error('productsPriceRange is not supported yet.')
    }
  }

  const excludes = lists.flatMap((l) => l.filter.excludes || [])

  const includes = lists
    .flatMap((l) => l.filter.includes || [])
    // unique and not in excludes
    .filter((i, index, arr) => arr.indexOf(i) === index && !excludes.includes(i))

  return eb.or(
    [
      ...lists
        .map(({ filter }) => {
          return [
            !!filter.searchText &&
              eb.or([
                eb('crm.Leads.name', 'ilike', `%${filter.searchText}%`),
                eb('crm.Leads.email', 'ilike', `%${filter.searchText}%`),
                eb('crm.Leads.telephone', 'ilike', `%${filter.searchText}%`),
                eb('crm.Leads.document', 'ilike', `%${filter.searchText}%`),
              ]),
            !!filter.name && eb('crm.Leads.name', 'ilike', `%${filter.name}%`),
            !!filter.email && eb('crm.Leads.email', 'ilike', `%${filter.email}%`),
            !!filter.document && eb('crm.Leads.document', 'ilike', `%${filter.document}%`),
            !!filter.status?.length &&
              eb('crm.Leads.status', Array.isArray(filter.status) ? 'in' : '=', filter.status),
            !!filter.projects?.length && eb('crm.Leads.projectId', 'in', filter.projects),
            !!filter.funnels?.length && eb('crm.Leads.funnelId', 'in', filter.funnels),
            !!filter.pages?.length && eb('crm.Leads.pageId', 'in', filter.pages),
            !!filter.tags?.length && eb('crm.AppliedTags.tagId', 'in', filter.tags),
            !!filter.dateRange &&
              eb('crm.Leads.createdAt', '>=', filter.dateRange.from).and(
                'crm.Leads.createdAt',
                '<=',
                filter.dateRange.to,
              ),
            !!filter.excludes?.length && eb('crm.Leads.id', 'not in', filter.excludes),
            // Will only work if needsLeadsSubmissionsInnerJoin is true
            !!filter.utm_campaign &&
              eb('crm.LeadSubmissions.utmCampaign', '=', filter.utm_campaign),
            !!filter.utm_content && eb('crm.LeadSubmissions.utmContent', '=', filter.utm_content),
            !!filter.utm_medium && eb('crm.LeadSubmissions.utmMedium', '=', filter.utm_medium),
            !!filter.utm_source && eb('crm.LeadSubmissions.utmSource', '=', filter.utm_source),
            !!filter.utm_term && eb('crm.LeadSubmissions.utmTerm', '=', filter.utm_term),
          ].filter(filterLeadsFn)
        })
        .filter((x) => !!x.length)
        .map((queries) => eb.and(queries)),
      includes.length && eb('crm.Leads.id', 'in', includes),
    ].filter(filterLeadsFn),
  )
}

export function needsLeadsSubmissionsInnerJoin(lists: Pick<Selectable<Crm.Lists>, 'filter'>[]) {
  for (const list of lists) {
    if (
      list.filter.utm_campaign ||
      list.filter.utm_content ||
      list.filter.utm_medium ||
      list.filter.utm_source ||
      list.filter.utm_term
    ) {
      return true
    }
  }

  return false
}
