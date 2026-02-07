// Este arquivo foi copiado do projeto crm em src/leads/utils.ts
// https://github.com/bilhon-technologies/clickmax/blob/dev/web/crm/src/leads/utils.ts
// Para evitar a necessidade de resolver várias dependências e garantir que o código
// esteja atualizado, o código foi copiado para este projeto.

import type {
  ExpressionBuilder,
  ExpressionWrapper,
  OrderByDirection,
  Selectable,
  SelectQueryBuilder,
  SqlBool,
} from 'kysely'
import type { CrmDb, CrmKyselyDb, Leads, LeadsOrderBy, Lists } from '../index.js'

// simple helper to filter out undefined values
function filterLeadsFn(
  x: unknown,
): x is ExpressionWrapper<CrmDb, 'Leads' | 'LeadSubmissions', SqlBool> {
  return !!x
}

/**
 * Retorna um async iterator de ids de leads únicos compostos em varias listas
 */
export async function* streamLeadIdsInLists(
  crmDb: CrmKyselyDb,
  lists: Pick<Selectable<Lists>, 'filter'>[],
  ownerId: string,
): AsyncIterableIterator<{ id: string }> {
  yield* crmDb
    .selectFrom('Leads')
    .distinct()
    .select('Leads.id')
    .where('Leads.ownerId', '=', ownerId)
    .where('Leads.deletedAt', 'is', null)
    .$if(needsLeadsSubmissionsInnerJoin(lists), (eb) =>
      eb.innerJoin('LeadSubmissions', 'LeadSubmissions.leadId', 'Leads.id'),
    )
    .$if(
      lists.some((l) => l.filter.tags?.length),
      (eb) => eb.innerJoin('AppliedTags', 'AppliedTags.leadId', 'Leads.id'),
    )
    .$if(!!lists.length, (eb) => eb.where((eb) => createListsFilterWhere(eb, lists)))
    .stream()
}

/**
 * Retorna um async iterator de leads de leads únicos compostos em varias listas
 */
export async function* streamLeadsInLists<
  const C extends (eb: SelectQueryBuilder<CrmDb, 'Leads', Selectable<Leads>>) => any,
>(
  crmDb: CrmKyselyDb,
  lists: Pick<Selectable<Lists>, 'filter'>[],
  ownerId: string,
  extraFilters?: C,
): AsyncIterableIterator<Selectable<Leads>> {
  yield* crmDb
    .selectFrom('Leads')
    .selectAll('Leads')
    .distinctOn('Leads.id')
    .where('Leads.ownerId', '=', ownerId)
    .where('Leads.deletedAt', 'is', null)
    .$if(!!extraFilters, extraFilters!)
    .$if(needsLeadsSubmissionsInnerJoin(lists), (eb) =>
      eb.leftJoin('LeadSubmissions', 'LeadSubmissions.leadId', 'Leads.id'),
    )
    .$if(
      lists.some((l) => l.filter.tags?.length),
      (eb) => eb.leftJoin('AppliedTags', 'AppliedTags.leadId', 'Leads.id'),
    )
    .$if(!!lists.length, (eb) => eb.where((eb) => createListsFilterWhere(eb, lists)))
    .stream()
}

/**
 * Retorna a contagem de leads em várias listas de uma vez só
 */
export async function countAllLeadsInLists(
  crmDb: CrmKyselyDb,
  lists: Pick<Selectable<Lists>, 'filter'>[],
  ownerId: string,
  leadId?: string,
): Promise<number> {
  const count = await crmDb
    .selectFrom('Leads')
    .select((s) => s.fn.count('Leads.id').distinct().as('count'))
    .where('Leads.ownerId', '=', ownerId)
    .where('Leads.deletedAt', 'is', null)
    .$if(!!leadId, (qb) => qb.where('Leads.id', '=', leadId!))
    .$if(needsLeadsSubmissionsInnerJoin(lists), (eb) =>
      eb.innerJoin('LeadSubmissions', 'LeadSubmissions.leadId', 'Leads.id'),
    )
    .$if(
      lists.some((l) => l.filter.tags?.length),
      (eb) => eb.innerJoin('AppliedTags', 'AppliedTags.leadId', 'Leads.id'),
    )
    .$if(!!lists.length, (eb) => eb.where((eb) => createListsFilterWhere(eb, lists)))
    .executeTakeFirstOrThrow()

  return Number(count.count)
}

/**
 * Retorna uma lista paginada de leads em uma lista
 */
export async function paginateLeadsInLists(
  crmDb: CrmKyselyDb,
  lists: Pick<Selectable<Lists>, 'filter'>[],
  ownerId: string,
  limit: number,
  offset: number,
  orderBy?: LeadsOrderBy,
  extraFilters?: (eb: SelectQueryBuilder<CrmDb, 'Leads', Selectable<Leads>>) => typeof eb,
) {
  for (const list of lists) {
    if (list.filter.dateRange) {
      list.filter.dateRange.from = new Date(list.filter.dateRange.from)
      list.filter.dateRange.to = new Date(list.filter.dateRange.to)
    }
  }

  return crmDb
    .selectFrom('Leads')
    .selectAll('Leads')
    .distinct()
    .orderBy(resolveOrderByExpression(orderBy))
    .where('Leads.ownerId', '=', ownerId)
    .where('Leads.deletedAt', 'is', null)
    .$if(!!extraFilters, extraFilters!)
    .limit(limit)
    .offset(offset)
    .$if(needsLeadsSubmissionsInnerJoin(lists), (eb) =>
      eb.innerJoin('LeadSubmissions', 'LeadSubmissions.leadId', 'Leads.id'),
    )
    .$if(
      lists.some((l) => l.filter.tags?.length),
      (eb) => eb.innerJoin('AppliedTags', 'AppliedTags.leadId', 'Leads.id'),
    )
    .$if(!!lists.length, (eb) => eb.where((eb) => createListsFilterWhere(eb, lists)))
    .execute()
}

/**
 * Retorna uma query de order by dinâmica para leads
 */
export function resolveOrderByExpression(
  orderBy?: LeadsOrderBy,
): `${keyof Leads & string} ${OrderByDirection}`[] {
  if (!orderBy) {
    return ['createdAt desc']
  }

  const expression: `${keyof Leads & string} ${OrderByDirection}`[] = []
  for (const [key, direction] of Object.entries(orderBy)) {
    expression.push(`${key as keyof Leads} ${direction}`)
  }
  return expression
}

/**
 * Cria um where query baseada em filtros de listas
 */
export function createListsFilterWhere(
  eb: ExpressionBuilder<CrmDb, 'Leads' | 'LeadSubmissions' | 'AppliedTags'>,
  lists: Pick<Selectable<Lists>, 'filter'>[],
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
        .map(({ filter }) =>
          [
            !!filter.searchText &&
              eb.or([
                eb('Leads.name', 'ilike', `%${filter.searchText}%`),
                eb('Leads.email', 'ilike', `%${filter.searchText}%`),
                eb('Leads.telephone', 'ilike', `%${filter.searchText}%`),
              ]),
            !!filter.name && eb('Leads.name', 'ilike', `%${filter.name}%`),
            !!filter.email && eb('Leads.email', 'ilike', `%${filter.email}%`),
            !!filter.document && eb('Leads.document', 'ilike', `%${filter.document}%`),
            !!filter.status?.length &&
              eb('Leads.status', Array.isArray(filter.status) ? 'in' : '=', filter.status),
            !!filter.projects?.length && eb('Leads.projectId', 'in', filter.projects),
            !!filter.funnels?.length && eb('Leads.funnelId', 'in', filter.funnels),
            !!filter.pages?.length && eb('Leads.pageId', 'in', filter.pages),
            !!filter.tags?.length && eb('AppliedTags.tagId', 'in', filter.tags),
            !!filter.dateRange &&
              eb('Leads.createdAt', '>=', filter.dateRange.from).and(
                'Leads.createdAt',
                '<=',
                filter.dateRange.to,
              ),
            !!filter.excludes?.length && eb('Leads.id', 'not in', filter.excludes),
            // Will only work if needsLeadsSubmissionsInnerJoin is true
            !!filter.utm_campaign && eb('LeadSubmissions.utmCampaign', '=', filter.utm_campaign),
            !!filter.utm_content && eb('LeadSubmissions.utmContent', '=', filter.utm_content),
            !!filter.utm_medium && eb('LeadSubmissions.utmMedium', '=', filter.utm_medium),
            !!filter.utm_source && eb('LeadSubmissions.utmSource', '=', filter.utm_source),
            !!filter.utm_term && eb('LeadSubmissions.utmTerm', '=', filter.utm_term),
          ].filter(filterLeadsFn),
        )
        .filter((x) => !!x.length)
        .map((queries) => eb.and(queries)),
      includes.length && eb('Leads.id', 'in', includes),
    ].filter(filterLeadsFn),
  )
}

export function needsLeadsSubmissionsInnerJoin(lists: Pick<Selectable<Lists>, 'filter'>[]) {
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
