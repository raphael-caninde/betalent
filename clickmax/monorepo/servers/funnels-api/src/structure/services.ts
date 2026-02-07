import { randomUUID } from 'node:crypto'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import { httpErrors } from '@fastify/sensible'
import type { FastifyBaseLogger } from 'fastify'
import slug from 'slug'
import type { CreateNode } from '../funnels/models.js'
import { Env } from '../util/environment.js'
import type {
  DuplicateFunnel,
  FunnelAnalyticsStructure,
  FunnelStructure,
  Nodes,
  ProductNode,
  ThankYouNode,
  TrafficNode,
  TriggerStepPageAccessed,
} from './models.js'

export class FunnelStructureService {
  constructor(
    private db: FunnelsKyselyDb,
    private apiDb: ApiKyselyDb,
    private productsDb: ProductsKyselyDb,
  ) {}

  async getFunnelStructure(id: string) {
    const funnel = await this.db
      .selectFrom('Funnels')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()

    if (!funnel) {
      throw httpErrors.notFound('Funnel not found')
    }

    const nodes = await this.db
      .selectFrom('Nodes')
      .where('funnelId', '=', funnel.id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .execute()

    const nodeIds = nodes.map((node) => node.id)

    const edges = nodeIds.length
      ? await this.db
          .selectFrom('Edges')
          .where(
            'fromNodeId',
            'in',
            nodes.map((node) => node.id),
          )
          .where('deletedAt', 'is', null)
          .selectAll()
          .execute()
      : []

    return {
      nodes: nodes?.map((node) => {
        if (node.type === 'product') {
          return {
            id: node.id,
            position: node.position,
            data: {
              ...(node.offerId && { offerId: node.offerId }),
              ...(node.workflowId && { workflowId: node.workflowId }),
              isFirst: node.start,
              isFirstOffer: node.isStartOffer,
              isMainFirstOffer: node.isMainStartOffer,
              type: node.handle === 'downsell' ? 'downsell' : 'upsell',
              ...(node.pageId && { pageId: node.pageId }),
              ...(node.tagIds?.length && { tags: node.tagIds }),
              ...(node.parentNodeId && { parentNode: node.parentNodeId }),
            },
            type: node.type,
          } satisfies FunnelStructure['nodes'][0]
        }
        if (node.type === 'traffic') {
          return {
            id: node.id,
            position: node.position,
            data: {
              pageId: node.pageId,
              ...(node.workflowId && { workflowId: node.workflowId }),
              isFirst: node.start,
              isFirstTraffic: node.isStartTraffic,
              isMainFirstTraffic: node.isMainStartTraffic,
              ...(node.tagIds?.length && { tags: node.tagIds }),
              ...(node.parentNodeId && { parentNode: node.parentNodeId }),
            },
            type: node.type,
          } satisfies FunnelStructure['nodes'][2]
        }
        if (node.type === 'thankyou') {
          return {
            id: node.id,
            position: node.position,
            data: {
              pageId: node.pageId,
              ...(node.workflowId && { workflowId: node.workflowId }),
              parentNode: node.parentNodeId!,
              ...(node.tagIds?.length && { tags: node.tagIds }),
            },
            type: node.type,
          } satisfies FunnelStructure['nodes'][1]
        }
        // if conditional
        return {
          id: node.id,
          position: node.position,
          data: {
            parentNode: node.parentNodeId!,
            ...(node.conditionIds?.length && { conditions: node.conditionIds }),
          },
          type: node.type,
        } satisfies FunnelStructure['nodes'][3]
      }),
      edges: edges?.map((edge) => {
        if (edge.type === 'traffic') {
          return {
            id: edge.id,
            source: edge.fromNodeId,
            target: edge.toNodeId,
            data: {},
            type: edge.type,
            targetHandle: edge.configs.targetHandle,
            sourceHandle: edge.configs.sourceHandle,
          } satisfies FunnelStructure['edges'][1]
        }
        if (edge.type === 'product') {
          return {
            id: edge.id,
            source: edge.fromNodeId,
            target: edge.toNodeId,
            data: {
              type: edge.direction === 'downsell' ? 'downsell' : 'upsell',
              isCheckoutConnected: edge.configs.isCheckoutConnected!,
            },
            type: edge.type,
            targetHandle: edge.configs.targetHandle,
            sourceHandle: edge.configs.sourceHandle,
          } satisfies FunnelStructure['edges'][0]
        }
        // if conditional
        return {
          id: edge.id,
          source: edge.fromNodeId,
          target: edge.toNodeId,
          data: {
            type: edge.direction === 'truthy' ? 'truthy' : 'falsy',
          },
          type: edge.type,
          targetHandle: edge.configs.targetHandle,
          sourceHandle: edge.configs.sourceHandle,
        } satisfies FunnelStructure['edges'][2]
      }),
    } satisfies FunnelStructure
  }

  async checkWorkflowsChanges(funnelId: string, nodes: Nodes) {
    const nodesDb = await this.db
      .selectFrom('Nodes')
      .where('funnelId', '=', funnelId)
      .where('type', '!=', 'conditional')
      .where('deletedAt', 'is', null)
      .select(['id', 'workflowId'])
      .execute()

    if (nodesDb.length) {
      const nodesWithoutConditional = nodes.filter((node) => node.type !== 'conditional')
      const nodesWithWorkflowChanges = nodesWithoutConditional.filter(
        ({ id, data: { workflowId } }) => {
          return workflowId !== nodesDb.find((node) => node.id === id)?.workflowId && workflowId
        },
      )
      return nodesWithWorkflowChanges
    }
    return []
  }
  async getWorkflow(
    apiUrl: string,
    cookie: string,
    workflowId: string,
    log: FastifyBaseLogger | null,
  ): Promise<any> {
    const workflowReadResponse = await fetch(`${apiUrl}/flows/${workflowId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
      },
    })
    if (!workflowReadResponse.ok) {
      try {
        const json = await workflowReadResponse.json()
        log?.error(json)
      } catch (error) {
        log?.error(error)
      }
      throw httpErrors.internalServerError('Workflow not found')
    }
    return workflowReadResponse.json()
  }

  async updateWorkflow(
    apiUrl: string,
    cookie: string,
    workflowId: string,
    steps: TriggerStepPageAccessed[],
    newStep: TriggerStepPageAccessed,
    log: FastifyBaseLogger | null,
  ) {
    const stepTypeTrigger = steps.find((step) => step.type === 'trigger')
    const updatedSteps = stepTypeTrigger
      ? steps.map((step) => (step.id === stepTypeTrigger.id ? { ...newStep, id: step.id } : step))
      : [...steps, newStep]

    const body = JSON.stringify({
      startStepId: steps.length === 0 ? newStep.id : steps[0]!.id,
      steps: updatedSteps,
    })

    const workflowUpdateResponse = await fetch(`${apiUrl}/flows/${workflowId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Cookie: cookie,
      },
      body,
    })

    if (!workflowUpdateResponse.ok) {
      try {
        const json = await workflowUpdateResponse.json()
        log?.error(json)
      } catch (error) {
        log?.error(error)
      }
      throw httpErrors.internalServerError('Workflow update failed')
    }
  }

  createNewStep(projectId: string, pageId: string) {
    return {
      id: randomUUID(),
      type: 'trigger',
      meta: { position: { x: 0, y: 0 } },
      input: { type: 'event' },
      triggerEvent: 'page-server.page.access.v1',
      triggerEventMatch: { projectId, pageId },
    }
  }

  // Main function to update workflow steps
  async executeWorkflowUpdates(
    cookie: string,
    nodes: Nodes,
    projectId: string,
    log: FastifyBaseLogger | null,
  ) {
    const apiUrl = Env.CLICKMAX_FLOWS_API_BASE_URL
    const nodesWithoutConditional = nodes.filter((node) => node.type !== 'conditional')
    await Promise.all(
      nodesWithoutConditional.map(async (node) => {
        const { steps } = await this.getWorkflow(apiUrl, cookie, node.data.workflowId!, log)
        const newStep = this.createNewStep(projectId, node.data.pageId!)
        await this.updateWorkflow(
          apiUrl,
          cookie,
          node.data.workflowId!,
          steps,
          newStep as TriggerStepPageAccessed,
          log,
        )
      }),
    )
  }

  async createFunnelStructure(
    id: string,
    cookie: string,
    dto: FunnelStructure,
    log: FastifyBaseLogger | null,
  ) {
    const funnelStructure = await this.getFunnelStructure(id)

    const nodeIds = funnelStructure.nodes.map((node) => node.id)
    const edgeIds = funnelStructure.edges.map((edge) => edge.id)

    const insertNodeData = dto.nodes.filter((node) => !nodeIds.includes(node.id))
    const insertEdgeData = dto.edges.filter((edge) => !edgeIds.includes(edge.id))

    const updateNodeData = dto.nodes.filter((node) => nodeIds.includes(node.id))
    const updateEdgeData = dto.edges.filter((edge) => edgeIds.includes(edge.id))

    const deleteNodeIds = nodeIds.filter((nodeId) => !dto.nodes.some((node) => node.id === nodeId))
    const deleteEdgeIds = edgeIds.filter((edgeId) => !dto.edges.some((edge) => edge.id === edgeId))

    const deletedPageNodes = funnelStructure.nodes.filter(
      (node) => node.type !== 'conditional' && deleteNodeIds.includes(node.id),
    ) as (ProductNode | ThankYouNode | TrafficNode)[]

    const newPageNodes = dto.nodes.filter(
      (node) => node.type === 'product' && !node.data.pageId,
    ) as ProductNode[]

    const nodesWithWorkflowChanges = await this.checkWorkflowsChanges(id, updateNodeData)

    const apiUrl = `${Env.CLICKMAX_PLATFORM_API_BASE_URL}`

    let projectId: string | null = null
    let projectSlug: string | null = null
    let domainId: string | null = null

    if (newPageNodes.length || nodesWithWorkflowChanges.length) {
      const funnel = await this.apiDb
        .selectFrom('Funnels')
        .where('Funnels.id', '=', id)
        .where('Funnels.deletedAt', 'is', null)
        .leftJoin('Projects', 'Funnels.projectId', 'Projects.id')
        .select([
          'Funnels.domainId as domainId',
          'Projects.slug as projectSlug',
          'Funnels.projectId as projectId',
        ])
        .executeTakeFirstOrThrow()

      projectId = funnel.projectId
      projectSlug = funnel.projectSlug
      domainId = funnel.domainId
    }

    if (newPageNodes.length) {
      const newPageNodesOfferIds = newPageNodes.map((node) => node.data.offerId!)

      const offers = await this.productsDb
        .selectFrom('Offers')
        .where('id', 'in', newPageNodesOfferIds)
        .where('Offers.deletedAt', 'is', null)
        .select(['id', 'name', 'hash'])
        .execute()

      for await (const offer of offers) {
        const pageCreateResponse = await fetch(`${apiUrl}/projects/${projectSlug}/pages`, {
          method: 'POST',
          body: JSON.stringify({
            domainId: domainId,
            name: offer.name,
            slug: slug(offer.name.slice(0, 60)),
            type: 'Checkout',
            ...(Env.CLICKMAX_CHECKOUT_DEFAULT && {
              templateId: Env.CLICKMAX_CHECKOUT_DEFAULT,
            }),
            funnelId: id,
            node: {
              offer: {
                id: offer.id,
                hash: offer.hash,
              },
            },
          }),
          headers: {
            'Content-Type': 'application/json',
            Cookie: cookie,
          },
        })

        if (!pageCreateResponse.ok) {
          let error: Error | null = null
          try {
            const json = (await pageCreateResponse.json()) as any
            log?.error(json)
            if (json.code === 'PLAN_EXCEEDED') {
              error = new Error(`PLAN_EXCEEDED:${json.reason}:${json.value}`)
            }
          } catch (error) {
            log?.error(error)
          }
          throw error ? error : httpErrors.badRequest('Page creation failed')
        }

        const { page } = (await pageCreateResponse.json()) as any

        for (const node of insertNodeData) {
          if (node.type === 'product' && node.data.offerId === offer.id) {
            node.data.pageId = page.id
          }
        }
      }
    }

    if (nodesWithWorkflowChanges.length) {
      await this.executeWorkflowUpdates(cookie, nodesWithWorkflowChanges, projectId as string, log)
    }

    await this.db.transaction().execute(async (trx) => {
      await Promise.all([
        ...(insertNodeData.length
          ? [
              trx
                .insertInto('Nodes')
                .values(
                  insertNodeData.map((node) => ({
                    funnelId: id,
                    id: node.id,
                    offerId: node.type === 'product' ? node.data.offerId : null,
                    workflowId: node.type !== 'conditional' ? node.data.workflowId : null,
                    pageId:
                      node.type !== 'conditional' && node.data.pageId ? node.data.pageId : null,
                    parentNodeId: node.data.parentNode || null,
                    conditionIds:
                      node.type === 'conditional' && node.data.conditions
                        ? node.data.conditions
                        : [],
                    tagIds: node.type !== 'conditional' && node.data.tags ? node.data.tags : [],
                    position: node.position,
                    type: node.type,
                    handle: node.type === 'product' ? node.data.type : null,
                    start:
                      node.type === 'product' || node.type === 'traffic' ? node.data.isFirst : null,
                    isStartOffer: node.type === 'product' ? node.data.isFirstOffer : null,
                    isMainStartOffer: node.type === 'product' ? node.data.isMainFirstOffer : null,
                    isStartTraffic: node.type === 'traffic' ? node.data.isFirstTraffic : null,
                    isMainStartTraffic:
                      node.type === 'traffic' ? node.data.isMainFirstTraffic : null,
                  })),
                )
                .returningAll()
                .execute(),
            ]
          : []),
        ...(insertEdgeData.length
          ? [
              trx
                .insertInto('Edges')
                .values(
                  insertEdgeData.map((edge) => ({
                    id: edge.id,
                    fromNodeId: edge.source,
                    toNodeId: edge.target,
                    type: edge.type,
                    direction: edge.type !== 'traffic' ? edge.data.type : null,
                    configs: {
                      targetHandle: edge.targetHandle,
                      sourceHandle: edge.sourceHandle,
                      ...(edge.type === 'product' && {
                        isCheckoutConnected: edge.data.isCheckoutConnected,
                      }),
                    },
                  })),
                )
                .returningAll()
                .execute(),
            ]
          : []),
        ...(deleteNodeIds.length
          ? [
              trx
                .updateTable('Nodes')
                .set({
                  deletedAt: new Date(),
                })
                .where('id', 'in', deleteNodeIds)
                .execute(),
            ]
          : []),
        ...(deleteEdgeIds.length
          ? [
              trx
                .updateTable('Edges')
                .set({
                  deletedAt: new Date(),
                })
                .where('id', 'in', deleteEdgeIds)
                .execute(),
            ]
          : []),
        ...(updateNodeData.length
          ? updateNodeData.map((node) =>
              trx
                .updateTable('Nodes')
                .set({
                  offerId: node.type === 'product' ? node.data.offerId : null,
                  workflowId: node.type !== 'conditional' ? node.data.workflowId : null,
                  pageId: node.type !== 'conditional' && node.data.pageId ? node.data.pageId : null,
                  parentNodeId: node.data.parentNode || null,
                  conditionIds: node.type === 'conditional' ? node.data.conditions : [],
                  tagIds: node.type !== 'conditional' ? node.data.tags : [],
                  position: node.position,
                  type: node.type,
                  handle: node.type === 'product' ? node.data.type : null,
                  start:
                    node.type === 'product' || node.type === 'traffic' ? node.data.isFirst : null,
                  isStartOffer: node.type === 'product' ? node.data.isFirstOffer : null,
                  isMainStartOffer: node.type === 'product' ? node.data.isMainFirstOffer : null,
                  isStartTraffic: node.type === 'traffic' ? node.data.isFirstTraffic : null,
                  isMainStartTraffic: node.type === 'traffic' ? node.data.isMainFirstTraffic : null,
                })
                .where('id', '=', node.id)
                .execute(),
            )
          : []),
        ...(updateEdgeData.length
          ? updateEdgeData.map((edge) =>
              trx
                .updateTable('Edges')
                .set({
                  fromNodeId: edge.source,
                  toNodeId: edge.target,
                  type: edge.type,
                  direction: edge.type !== 'traffic' ? edge.data.type : null,
                  configs: {
                    targetHandle: edge.targetHandle,
                    sourceHandle: edge.sourceHandle,
                    ...(edge.type === 'product' && {
                      isCheckoutConnected: edge.data.isCheckoutConnected,
                    }),
                  },
                })
                .where('id', '=', edge.id)
                .execute(),
            )
          : []),
      ])
      for await (const updateNode of updateNodeData) {
        const originalNode = funnelStructure.nodes.find((node) => node.id === updateNode.id)
        const updateNodePageId = getNodePageId(updateNode)
        const originalNodePageId = originalNode ? getNodePageId(originalNode) : null
        const updateNodeOfferId = getNodeOfferId(updateNode)
        const originalNodeOfferId = originalNode ? getNodeOfferId(originalNode) : null

        if (
          updateNodePageId &&
          originalNode &&
          originalNodePageId &&
          originalNodePageId !== updateNodePageId
        ) {
          const page = await this.apiDb
            .selectFrom('Pages')
            .leftJoin('Projects', 'Pages.projectId', 'Projects.id')
            .where('Pages.id', '=', originalNodePageId)
            .where('Pages.deletedAt', 'is', null)
            .select(['Pages.slug as slug', 'Projects.slug as projectSlug'])
            .executeTakeFirstOrThrow()

          const pageDeleteResponse = await fetch(
            `${apiUrl}/projects/${page.projectSlug}/pages/${page.slug}?fromFunnel=true`,
            {
              method: 'DELETE',
              headers: {
                Cookie: cookie,
              },
            },
          )

          if (!pageDeleteResponse.ok) {
            try {
              const json = await pageDeleteResponse.json()
              log?.error(`Funnel Creation | Page delete failed: ${JSON.stringify(json)}`)
            } catch (error) {
              log?.error(`Funnel Creation | Page delete failed: ${error}`)
            }
            throw httpErrors.internalServerError('Funnel Creation | Page delete failed')
          }
        }

        if (
          updateNodePageId &&
          updateNodeOfferId &&
          originalNode &&
          originalNodeOfferId &&
          originalNodeOfferId !== updateNodeOfferId &&
          updateNode.type === 'product'
        ) {
          const page = await this.apiDb
            .selectFrom('Pages')
            .where('id', '=', updateNodePageId)
            .where('deletedAt', 'is', null)
            .select(['id', 'configs', 'description', 'slug', 'type'])
            .executeTakeFirstOrThrow()

          if (!page) {
            throw httpErrors.notFound('Funnel Creation | Page not found')
          }

          const offer = await this.productsDb
            .selectFrom('Offers')
            .where('id', '=', updateNodeOfferId)
            .where('Offers.deletedAt', 'is', null)
            .select(['id', 'name', 'hash'])
            .executeTakeFirstOrThrow()

          const funnel = await this.apiDb
            .selectFrom('Funnels')
            .where('Funnels.id', '=', id)
            .where('Funnels.deletedAt', 'is', null)
            .leftJoin('Projects', 'Funnels.projectId', 'Projects.id')
            .select(['Funnels.domainId as domainId', 'Projects.slug as projectSlug'])
            .executeTakeFirstOrThrow()

          const pageDuplicateResponse = await fetch(
            `${apiUrl}/projects/${funnel.projectSlug}/pages/${page.slug}/template`,
            {
              method: 'POST',
              body: JSON.stringify({
                domainId: funnel.domainId,
                name: offer.name,
                slug: page.slug,
                type: 'Checkout',
                description: page.description,
                templateId: updateNodePageId,
                configs: page.configs,
                node: {
                  pageId: page.id,
                  offer,
                },
              }),
              headers: {
                'Content-Type': 'application/json',
                Cookie: cookie,
              },
            },
          )
          if (!pageDuplicateResponse.ok) {
            try {
              const json = await pageDuplicateResponse.json()
              log?.error(`Funnel Creation | Product replace failed: ${json}`)
            } catch (error) {
              log?.error(`Funnel Creation | Product replace failed: ${error}`)
            }
            throw httpErrors.internalServerError('Funnel Creation | Product replace failed')
          }

          break
        }
      }

      for await (const deletedNode of deletedPageNodes) {
        if (deletedNode.data.pageId) {
          const page = await this.apiDb
            .selectFrom('Pages')
            .leftJoin('Projects', 'Pages.projectId', 'Projects.id')
            .where('Pages.id', '=', deletedNode.data.pageId)
            .where('Pages.deletedAt', 'is', null)
            .select(['Pages.slug as slug', 'Projects.slug as projectSlug'])
            .executeTakeFirstOrThrow()

          const pageDeleteResponse = await fetch(
            `${apiUrl}/projects/${page.projectSlug}/pages/${page.slug}?fromFunnel=true`,
            {
              method: 'DELETE',
              headers: {
                Cookie: cookie,
              },
            },
          )
          if (!pageDeleteResponse.ok) {
            try {
              const json = await pageDeleteResponse.json()
              log?.error(`Funnel Creation | Page delete failed: ${JSON.stringify(json)}`)
            } catch (error) {
              log?.error(`Funnel Creation | Page delete failed: ${error}`)
            }
            throw httpErrors.internalServerError('Funnel Creation | Page delete failed')
          }
        }
      }
    })
    return (await this.getFunnelStructure(id)) satisfies FunnelStructure
  }

  async analyticsStructure(funnelId: string) {
    const funnelStructure = await this.getFunnelStructure(funnelId)

    const pageIds = funnelStructure.nodes
      .map((node) => {
        if (node.type !== 'conditional') {
          return node.data.pageId
        }
        return null
      })
      .filter((pageId) => pageId) as Array<string>

    const pages = pageIds?.length
      ? await this.apiDb
          .selectFrom('Pages')
          .where('id', 'in', pageIds)
          .where('deletedAt', 'is', null)
          .select(['id', 'slug', 'type'])
          .execute()
      : []

    const nodesById = new Map<string, (typeof funnelStructure.nodes)[0]>()
    for (const node of funnelStructure.nodes) {
      nodesById.set(node.id, node)
    }

    const pageToNodeMap = new Map<string, string>()
    for (const node of funnelStructure.nodes) {
      if (node.type !== 'conditional' && node.data.pageId) {
        pageToNodeMap.set(node.data.pageId, node.id)
      }
    }

    const pageTransitionsGraph = new Map<string, Set<string>>()

    for (const edge of funnelStructure.edges) {
      const sourceNode = nodesById.get(edge.source)
      const targetNode = nodesById.get(edge.target)

      if (
        sourceNode?.type !== 'conditional' &&
        targetNode?.type !== 'conditional' &&
        sourceNode?.data.pageId &&
        targetNode?.data.pageId
      ) {
        if (!pageTransitionsGraph.has(sourceNode.data.pageId)) {
          pageTransitionsGraph.set(sourceNode.data.pageId, new Set<string>())
        }

        pageTransitionsGraph.get(sourceNode.data.pageId)!.add(targetNode.data.pageId)
      }
    }

    return {
      nodes: funnelStructure.nodes
        .map((node) => {
          if (node.type !== 'conditional') {
            return {
              id: node.id,
              type: pages.find((page) => page.id === node.data.pageId)?.type!,
            }
          }
          return null
        })
        .filter((node) => node) as Array<{ id: string; type: string }>,
      edges: funnelStructure.edges
        .filter((edge) => {
          const sourceNode = nodesById.get(edge.source)
          const targetNode = nodesById.get(edge.target)

          if (sourceNode?.type === 'conditional' || targetNode?.type === 'conditional') {
            return true
          }

          if (sourceNode?.data.pageId && targetNode?.data.pageId) {
            const validTransitions = pageTransitionsGraph.get(sourceNode.data.pageId)
            return validTransitions?.has(targetNode.data.pageId) ?? false
          }

          return false
        })
        .map((edge) => {
          const sourceNode = nodesById.get(edge.source)
          const targetNode = nodesById.get(edge.target)

          const sourcePageId = sourceNode ? getNodePageId(sourceNode) : null
          const targetPageId = targetNode ? getNodePageId(targetNode) : null

          const sourcePage = sourcePageId ? pages.find((page) => page.id === sourcePageId) : null
          const targetPage = targetPageId ? pages.find((page) => page.id === targetPageId) : null

          return {
            source: edge.source,
            target: edge.target,
            ...(sourcePage?.slug && { sourceSlug: sourcePage.slug }),
            ...(targetPage?.slug && { targetSlug: targetPage.slug }),
            ...(sourcePageId && { sourcePageId }),
            ...(targetPageId && { targetPageId }),
          }
        }),
      pages: pages.map((page) => ({
        id: page.id,
        slug: page.slug,
        type: page.type,
        funnelNodeId: pageToNodeMap.get(page.id) || '',
      })),
    } satisfies FunnelAnalyticsStructure
  }

  async duplicateFunnelStructure(ownerId: string, dto: DuplicateFunnel) {
    async function sortNodes(nodes: CreateNode[]) {
      const sortedNodes: CreateNode[] = []
      const nodeMap = new Map<string, any>()
      const visited = new Set<string>()

      for (const node of nodes) {
        nodeMap.set(node.id, node)
      }

      const visit = (node: CreateNode) => {
        if (visited.has(node.id)) return
        if (node.parentNodeId && !visited.has(node.parentNodeId)) {
          visit(nodeMap.get(node.parentNodeId))
        }
        visited.add(node.id)
        sortedNodes.push(node)
      }

      for (const node of nodes) {
        visit(node)
      }

      return sortedNodes
    }

    const nodes = await sortNodes(
      dto.nodes.map((node) => ({
        ...node,
        parentNodeId: node.parentNodeId || null,
        offerId: node.offerId || null,
        workflowId: node.workflowId || null,
        handle: node.handle || null,
      })),
    )

    await this.db.transaction().execute(async (trx) => {
      await trx
        .insertInto('Funnels')
        .values({ ...dto.funnel, ownerId })
        .execute()

      for (const node of nodes) {
        await trx.insertInto('Nodes').values(node).execute()
      }

      await Promise.all(dto.edges.map((edge) => trx.insertInto('Edges').values(edge).execute()))
    })
    return { ok: true }
  }
}
function getNodePageId(node: Nodes[number]): string | null {
  if (
    (node.type === 'product' || node.type === 'thankyou' || node.type === 'traffic') &&
    node.data?.pageId
  ) {
    return node.data.pageId
  }
  return null
}

function getNodeOfferId(node: Nodes[number]): string | null {
  if (node.type === 'product' && node.data?.offerId) {
    return node.data.offerId
  }
  return null
}
