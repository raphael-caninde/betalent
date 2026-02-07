import { test, expect, beforeAll, afterAll, beforeEach } from 'vitest'
import { getServer } from '../standalone.js'

let app
let user

beforeAll(async() => {
  app = await getServer()
  app.post('/test/return-body', (req, reply) => {
    reply.send(req.body)
  })
})

beforeEach(async() => {
  user = app.factories.User.create({
    useModel: false,
    data: { password: app.defaultPasswordHash },
  })
  await app.models.User.query().insert(user).run()

  app.spy.restore().mock()
})

afterAll(async() => {
  await app.close()
})

test.todo('should cache the list', async() => {
//   const projectPayload = app.factories.Project.createMany({
//     length: 10,
//     useModel: false,
//     data: {
//       owner_id: user.id,
//     }
//   })
//   await app.models.Project.query().insertMany(projectPayload.slice(0, 5)).run()

  //   {
  //     const response = await app.inject({
  //       method: 'GET',
  //       url: '/api/projects',
  //       headers: {
  //         'Content-Type': 'application/json',
  //         Cookie: await app.getSessionCookie(user.email)
  //       },
  //     })
  //     const json = await response.json()
  //     expect(json.projects.length).toBe(5)
  //   }

  //   // this insert not invalidate the cache
  //   await app.models.Project.query().insertMany(projectPayload.slice(5, 10)).run()

  //   const response = await app.inject({
  //     method: 'GET',
  //     url: '/api/projects',
  //     headers: {
  //       'Content-Type': 'application/json',
  //       Cookie: await app.getSessionCookie(user.email)
  //     },
  //   })
  //   const json = await response.json()

  //   expect(json.projects.length).toBe(5)
  // FIXME:
  expect().toBe()
})

// test.todo('should invalidate list cache', async () => {
//   {
//     const projectPayload = app.factories.Project.createMany({
//       length: 5,
//       useModel: false,
//       data: {
//         owner_id: user.id,
//       }
//     })
//     await app.models.Project.query().insertMany(projectPayload).run()

//     const response = await app.inject({
//       method: 'GET',
//       url: '/api/projects',
//       headers: {
//         'Content-Type': 'application/json',
//         Cookie: await app.getSessionCookie(user.email)
//       },
//     })
//     const json = await response.json()

//     expect(json.projects.length).toBe(5)
//   }

//   const projectPayload = app.factories.Project.create({
//     data: {
//       owner_id: user.id,
//     }
//   })

//   await app.inject({
//     method: 'POST',
//     url: '/api/projects',
//     headers: {
//       'Content-Type': 'application/json',
//       Cookie: await app.getSessionCookie(user.email)
//     },
//     body: projectPayload
//   })

//   const response = await app.inject({
//     method: 'GET',
//     url: '/api/projects',
//     headers: {
//       'Content-Type': 'application/json',
//       Cookie: await app.getSessionCookie(user.email)
//     },
//   })
//   const json = await response.json()

//   expect(json.projects.length).toBe(6)
// })

// test.todo('should cache the show', async () => {
//   const [originalProject, newProject] = app.factories.Project.createMany({
//     length: 2,
//     useModel: false,
//     data: {
//       owner_id: user.id,
//     }
//   })
//   await app.models.Project.query().insert(originalProject).run()

//   {
//     const response = await app.inject({
//       method: 'GET',
//       url: `/api/projects/${originalProject.id}`,
//       headers: {
//         'Content-Type': 'application/json',
//         Cookie: await app.getSessionCookie(user.email)
//       },
//     })
//     const json = await response.json()

//     expect(json.project.name).toBe(originalProject.name)
//   }

//   // this update not invalidate the cache
//   await app.models.Project
//     .query()
//     .where({
//       owner_id: user.id,
//       id: originalProject.id
//     })
//     .update({
//       name: newProject.name
//     })
//     .run()

//   const response = await app.inject({
//     method: 'GET',
//     url: `/api/projects/${originalProject.id}`,
//     headers: {
//       'Content-Type': 'application/json',
//       Cookie: await app.getSessionCookie(user.email)
//     },
//   })
//   const json = await response.json()

//   expect(json.project.name).toBe(originalProject.name)
// })

// test.todo('should invalidate show cache', async () => {
//   const [originalProject, newProject] = app.factories.Project.createMany({
//     length: 2,
//     useModel: false,
//     data: {
//       owner_id: user.id,
//     }
//   })
//   await app.models.Project.query().insert(originalProject).run()

//   {
//     const response = await app.inject({
//       method: 'GET',
//       url: `/api/projects/${originalProject.id}`,
//       headers: {
//         'Content-Type': 'application/json',
//         Cookie: await app.getSessionCookie(user.email)
//       },
//     })
//     const json = await response.json()

//     expect(json.project.name).toBe(originalProject.name)
//   }

//   {
//     const response = await app.inject({
//       method: 'PUT',
//       url: `/api/projects/${originalProject.id}`,
//       headers: {
//         'Content-Type': 'application/json',
//         Cookie: await app.getSessionCookie(user.email)
//       },
//       body: { name: newProject.name }
//     })
//     const json = await response.json()

//     expect(json.project.name).toBe(newProject.name)
//   }

//   const response = await app.inject({
//     method: 'GET',
//     url: `/api/projects/${originalProject.id}`,
//     headers: {
//       'Content-Type': 'application/json',
//       Cookie: await app.getSessionCookie(user.email)
//     },
//   })
//   const json = await response.json()

//   expect(json.project.name).toBe(newProject.name)
// })
