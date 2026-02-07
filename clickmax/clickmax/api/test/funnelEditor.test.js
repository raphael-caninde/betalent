import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'
import { randomUUID } from 'node:crypto'
import Spy from './helpers/spy.js'

let app
let user
let project
let funnel
let page
let domain

beforeAll(async() => {
  app = await getServer()
  await app.register(Spy)
})

beforeEach(async() => {
  user = app.factories.User.create({
    useModel: false,
    data: { password: app.defaultPasswordHash },
  })
  await app.models.User.query().insert(user).run()

  project = app.factories.Project.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Project.query().insert(project).run()

  domain = app.factories.Domain.create({
    useModel: false,
    data: {
      owner_id: user.id,
    },
  })
  await app.models.Domain.query().insert(domain).run()

  funnel = app.factories.Funnel.create({
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: project.id,
      active: true,
    },
  })
  await app.models.Funnel.query().insert(funnel).run()

  page = app.factories.Page.create({
    useModel: false,
    data: {
      domain_id: domain.id,
      project_id: project.id,
    },
  })
  await app.models.Page.query().insert(page).run()

  app.spy.restore().mock()
  app.spy.redis.get.mockReturnValue(JSON.stringify({
    access: {
      plan: 'basic',
      features: { funnels: 50 },
      expireAt: new Date(),
      legacy: 0,
    },
  }))
})

afterAll(async() => {
  app.spy.restore().mock()
  await app.close()
})

test('should list all funnel nodes and edges', async() => {
  const funnelNodePayload = app.factories.FunnelNode.createMany({
    length: 3,
    useModel: false,
    data: {
      funnel_id: funnel.id,
      page_id: page.id,
    },
  })
  await app.models.FunnelNode.query().returning('id').insertMany(funnelNodePayload).run()

  const funnelEdgePayload = []

  for (let index = 1; index < funnelNodePayload.length; index++) {
    funnelEdgePayload.push(app.factories.FunnelEdge.create({
      length: 1,
      useModel: false,
      data: {
        from_node_id: funnelNodePayload[index - 1].id,
        to_node_id: funnelNodePayload[index].id,
        type: 'upsell',
      },
    }))
  }

  await app.models.FunnelEdge.query().insertMany(funnelEdgePayload).run()

  await app.models.Funnel
    .query()
    .where('id', funnel.id)
    .update({
      start_node_id: funnelNodePayload[0].id,
    })
    .run()

  app.spy.session.user = user
  const response = await app.inject({
    method: 'GET',
    url: `/api/projects/${project.slug}/funnels/${funnel.path}/editor`,
    headers: {
      'Content-Type': 'application/json',
    },
  })
  const json = response.json()

  expect(json.nodes.length).toBe(funnelNodePayload.length)
  expect(json.edges.length).toBe(funnelEdgePayload.length)
})

test('should add funnel nodes and edges', async() => {
  const nodeOneId = `node c1 ${randomUUID()}`
  const nodeTwoId = `node c2 ${randomUUID()}`
  const nodeThreeId = `node c3 ${randomUUID()}`
  const nodeFourId = `node c4 ${randomUUID()}`

  const nodes = [
    {
      id: nodeOneId,
      type: 'custom',
      pageId: page.id,
      position: { x: 0, y: 0 },
      data: {
        sources: [{ position: 'right' }],
        firstNode: true,
      },
    },
    {
      id: nodeTwoId,
      type: 'custom',
      pageId: page.id,
      position: { x: 430, y: 0 },
      data: {
        targets: ['left'],
        sources: [{ position: 'right' }, { position: 'bottom' }],
      },
    },
    {
      id: nodeFourId,
      type: 'custom',
      pageId: page.id,
      position: { x: 645, y: 430 },
      data: {
        targets: ['left'],
        sources: [{ position: 'right' }],
      },
    },
    {
      id: nodeThreeId,
      type: 'custom',
      pageId: page.id,
      position: { x: 860, y: 0 },
      data: {
        targets: ['left', 'bottom'],
      },
    },
  ]
  const edges = [
    {
      id: randomUUID(),
      source: nodeOneId,
      sourceHandle: 'right',
      target: nodeTwoId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeTwoId,
      sourceHandle: 'right',
      target: nodeThreeId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeTwoId,
      sourceHandle: 'bottom',
      target: nodeFourId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeFourId,
      sourceHandle: 'right',
      target: nodeThreeId,
      data: {
        label: '100%',
      },
    },
  ]

  app.spy.session.user = user
  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/funnels/${funnel.path}/editor`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      nodes,
      edges,
    },
  })
  const json = response.json()

  expect(json.nodes.length).toBe(nodes.length)
  expect(json.edges.length).toBe(edges.length)
})

test('should update funnel nodes and edges', async() => {
  const nodeCreateOneId = `node c1 ${randomUUID()}`
  const nodeCreateTwoId = `node c2 ${randomUUID()}`
  const nodeCreateThreeId = `node c3 ${randomUUID()}`
  const nodeCreateFourId = `node c4 ${randomUUID()}`

  const nodesToCreate = [
    {
      id: nodeCreateOneId,
      type: 'custom',
      pageId: page.id,
      position: { x: 0, y: 0 },
      data: {
        sources: [{ position: 'right' }],
        firstNode: true,
      },
    },
    {
      id: nodeCreateTwoId,
      type: 'custom',
      pageId: page.id,
      position: { x: 430, y: 0 },
      data: {
        targets: ['left'],
        sources: [{ position: 'right' }, { position: 'bottom' }],
      },
    },
    {
      id: nodeCreateFourId,
      type: 'custom',
      pageId: page.id,
      position: { x: 645, y: 430 },
      data: {
        targets: ['left'],
        sources: [{ position: 'right' }],
      },
    },
    {
      id: nodeCreateThreeId,
      type: 'custom',
      pageId: page.id,
      position: { x: 860, y: 0 },
      data: {
        targets: ['left', 'bottom'],
      },
    },
  ]
  const edgesToCreate = [
    {
      id: randomUUID(),
      source: nodeCreateOneId,
      sourceHandle: 'right',
      target: nodeCreateTwoId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeCreateTwoId,
      sourceHandle: 'right',
      target: nodeCreateThreeId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeCreateTwoId,
      sourceHandle: 'bottom',
      target: nodeCreateFourId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeCreateFourId,
      sourceHandle: 'right',
      target: nodeCreateThreeId,
      data: {
        label: '100%',
      },
    },
  ]

  app.spy.session.user = user
  await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/funnels/${funnel.path}/editor`,
    headers: {
      'Content-Type': 'application/json',
    },
    body:
      {
        nodesToCreate,
        edgesToCreate,
      },
  })

  const nodeEOneId = `node e1 ${randomUUID()}`
  const nodeETwoId = `node e2 ${randomUUID()}`

  const nodes = [
    {
      id: nodeCreateOneId,
      type: 'custom',
      pageId: page.id,
      position: { x: 0, y: 0 },
      data: {
        sources: [{ position: 'right' }],
        firstNode: true,
      },
    },
    {
      id: nodeEOneId,
      type: 'custom',
      pageId: page.id,
      position: { x: 430, y: 0 },
      data: {
        targets: ['left'],
        sources: [{ position: 'right' }],
      },
    },
    {
      id: nodeCreateTwoId,
      type: 'custom',
      pageId: page.id,
      position: { x: 860, y: 0 },
      data: {
        targets: ['left'],
        sources: [{ position: 'right' }, { position: 'bottom' }],
      },
    },
    {
      id: nodeCreateFourId,
      type: 'custom',
      pageId: page.id,
      position: { x: 1075, y: 282 },
      data: {
        targets: ['left'],
        sources: [{ position: 'bottom' }],
      },
    },
    {
      id: nodeETwoId,
      type: 'custom',
      pageId: page.id,
      position: { x: 1222, y: 564 },
      data: {
        targets: ['left'],
        sources: [{ position: 'right' }],
      },
    },
    {
      id: nodeCreateThreeId,
      type: 'custom',
      pageId: page.id,
      position: { x: 1444, y: 0 },
      data: {
        targets: ['left', 'bottom'],
      },
    },
  ]
  const edges = [
    {
      id: randomUUID(),
      source: nodeCreateOneId,
      sourceHandle: 'right',
      target: nodeEOneId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeEOneId,
      sourceHandle: 'right',
      target: nodeCreateTwoId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeCreateTwoId,
      sourceHandle: 'right',
      target: nodeCreateThreeId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeCreateTwoId,
      sourceHandle: 'bottom',
      target: nodeCreateFourId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeCreateFourId,
      sourceHandle: 'bottom',
      target: nodeETwoId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeCreateFourId,
      sourceHandle: 'right',
      target: nodeCreateThreeId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeETwoId,
      sourceHandle: 'right',
      target: null,
      data: {
        label: '100%',
      },
    },
  ]

  const response = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/funnels/${funnel.path}/editor`,
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      nodes,
      edges,
    },
  })
  const json = response.json()

  expect(app.spy.invalidatePageServerCache).toBeCalledWith({
    domainName: domain.name,
    funnelPath: funnel.path,
  })

  expect(json.nodes.length).toBe(nodes.length)
  expect(json.edges.length).toBe(edges.length)
  expect(json.edges[json.edges.length - 1].target).toBe(nodeCreateThreeId)
})

test('should delete a node', async() => {
  const nodeCreateOneId = randomUUID()
  const nodeCreateTwoId = randomUUID()
  const nodeCreateThreeId = randomUUID()
  const nodeCreateSixId = randomUUID()
  const nodeCreateFourId = randomUUID()

  const nodesToCreate = [
    {
      id: nodeCreateOneId,
      type: 'custom',
      pageId: page.id,
      position: { x: 0, y: 0 },
      data: {
        sources: [{ position: 'right' }],
        firstNode: true,
      },
    },
    {
      id: nodeCreateTwoId,
      type: 'custom',
      pageId: page.id,
      position: { x: 430, y: 0 },
      data: {
        targets: ['left'],
        sources: [{ position: 'right' }, { position: 'bottom' }],
      },
    },
    {
      id: nodeCreateSixId,
      type: 'custom',
      pageId: page.id,
      position: { x: 645, y: 430 },
      data: {
        targets: ['left'],
        sources: [{ position: 'right' }],
      },
    },
    {
      id: nodeCreateThreeId,
      type: 'custom',
      pageId: page.id,
      position: { x: 860, y: 0 },
      data: {
        targets: ['left', 'bottom'],
      },
    },
    {
      id: nodeCreateFourId,
      type: 'custom',
      pageId: page.id,
      position: { x: 1075, y: 430 },
      data: {
        targets: ['left'],
      },
    },
  ]
  const edgesToCreate = [
    {
      id: randomUUID(),
      source: nodeCreateOneId,
      sourceHandle: 'right',
      target: nodeCreateTwoId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeCreateTwoId,
      sourceHandle: 'right',
      target: nodeCreateThreeId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeCreateTwoId,
      sourceHandle: 'bottom',
      target: nodeCreateSixId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeCreateSixId,
      sourceHandle: 'right',
      target: nodeCreateThreeId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeCreateThreeId,
      sourceHandle: 'bottom',
      target: nodeCreateFourId,
      data: {
        label: '100%',
      },
    },
    {
      id: randomUUID(),
      source: nodeCreateFourId,
      sourceHandle: 'right',
      target: null,
      data: {
        label: '100%',
      },
    },
  ]

  app.spy.session.user = user
  const creationResponse = await app.inject({
    method: 'POST',
    url: `/api/projects/${project.slug}/funnels/${funnel.path}/editor`,
    headers: {
      'Content-Type': 'application/json',
    },
    body:
      {
        nodes: nodesToCreate,
        edges: edgesToCreate,
      },
  })
  const creationJson = creationResponse.json()

  expect(creationJson.nodes.length).toBe(nodesToCreate.length)
  expect(creationJson.edges.length).toBe(edgesToCreate.length)

  const response = await app.inject({
    method: 'DELETE',
    url: `/api/projects/${project.slug}/funnels/${funnel.path}/editor`,
    headers: {
      'Content-Type': 'application/json',
    },
    body:
      {
        nodeId: nodeCreateThreeId,
      },
  })
  const json = response.json()

  expect(json.nodes.length).toBe(nodesToCreate.length - 2)
})
