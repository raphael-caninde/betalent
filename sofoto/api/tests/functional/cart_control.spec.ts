// import { test } from '@japa/runner'
// import randomstring from 'randomstring'

// import { ClientFactory, ProductFactory, ProductSubTypeFactory } from 'Database/factories'

// test.group('Cart control', async () => {
//   const password = randomstring.generate(40)
//   const userClient = await ClientFactory.merge({ password }).create()
//   const productSubType = await ProductSubTypeFactory.create()
//   const products = await ProductFactory.merge({ subTypeId: productSubType.id }).createMany(2)
//   const productImage = randomstring.generate(20)
//   let productIdToRemove = ''

//   test('Should create a new cart', async ({ client }) => {
//     const authResponse = await client
//       .post('/v2/login')
//       .form({
//         email: userClient.email,
//         password,
//       })
//       .accept('application/json')

//     const response = await client
//       .post('/v2/cart')
//       .form({
//         action: 'insert',
//         items: [
//           {
//             productId: products[0].id,
//             productImage,
//           },
//         ],
//         itemType: 'physical',
//         clientId: userClient.id,
//       })
//       .bearerToken(authResponse.body().token)
//       .accept('application/json')

//     response.assertStatus(200)

//     response.assert?.onlyProperties(response.body(), [
//       'id',
//       'clientId',
//       'items',
//       'guestIp',
//       'createdAt',
//       'updatedAt',
//     ])

//     response.assertBodyContains({
//       id: 1,
//       clientId: userClient.id,
//       items: {
//         image: [],
//         digital: [],
//         physical: [
//           {
//             id: response.body().items.physical[0].id,
//             productId: products[0].id,
//             productImage,
//           },
//         ],
//       },
//       guestIp: null,
//       createdAt: response.body().createdAt,
//       updatedAt: response.body().updatedAt,
//     })

//     response.assert?.assert(response.body().items.physical.length === 1)

//     productIdToRemove = response.body().items.physical[0].id
//   })

//   test('Should insert into a existing cart', async ({ client }) => {
//     const authResponse = await client
//       .post('/v2/login')
//       .form({
//         email: userClient.email,
//         password,
//       })
//       .accept('application/json')

//     const response = await client
//       .post('/v2/cart')
//       .form({
//         action: 'insert',
//         items: [
//           {
//             productId: products[1].id,
//             productImage,
//           },
//         ],
//         itemType: 'physical',
//         clientId: userClient.id,
//       })
//       .bearerToken(authResponse.body().token)
//       .accept('application/json')

//     response.assertStatus(200)

//     response.assert?.onlyProperties(response.body(), [
//       'id',
//       'clientId',
//       'items',
//       'guestIp',
//       'createdAt',
//       'updatedAt',
//     ])

//     response.assertBodyContains({
//       id: 1,
//       clientId: userClient.id,
//       items: {
//         image: [],
//         digital: [],
//         physical: [
//           {
//             id: response.body().items.physical[0].id,
//             productId: products[0].id,
//             productImage,
//           },
//           {
//             id: response.body().items.physical[1].id,
//             productId: products[1].id,
//             productImage,
//           },
//         ],
//       },
//       guestIp: null,
//       createdAt: response.body().createdAt,
//       updatedAt: response.body().updatedAt,
//     })

//     response.assert?.assert(response.body().items.physical.length === 2)
//   })

//   test('Should delete item from cart', async ({ client }) => {
//     const authResponse = await client
//       .post('/v2/login')
//       .form({
//         email: userClient.email,
//         password,
//       })
//       .accept('application/json')

//     const response = await client
//       .post('/v2/cart')
//       .form({
//         action: 'delete',
//         items: [
//           {
//             id: productIdToRemove,
//           },
//         ],
//         itemType: 'physical',
//         clientId: userClient.id,
//       })
//       .bearerToken(authResponse.body().token)
//       .accept('application/json')

//     response.assertStatus(200)

//     response.assert?.onlyProperties(response.body(), [
//       'id',
//       'clientId',
//       'items',
//       'guestIp',
//       'createdAt',
//       'updatedAt',
//     ])

//     response.assertBodyContains({
//       id: 1,
//       clientId: userClient.id,
//       items: {
//         image: [],
//         digital: [],
//         physical: [
//           {
//             id: response.body().items.physical[0].id,
//             productId: products[1].id,
//             productImage,
//           },
//         ],
//       },
//       guestIp: null,
//       createdAt: response.body().createdAt,
//       updatedAt: response.body().updatedAt,
//     })

//     response.assert?.assert(response.body().items.physical.length === 1)
//   })

//   test('Should retrieve client cart', async ({ client }) => {
//     const authResponse = await client
//       .post('/v2/login')
//       .form({
//         email: userClient.email,
//         password,
//       })
//       .accept('application/json')

//     const response = await client
//       .get(`/v2/cart?clientId=${userClient.id}`)
//       .bearerToken(authResponse.body().token)
//       .accept('application/json')

//     response.assertStatus(200)

//     response.assert?.onlyProperties(response.body(), [
//       'id',
//       'clientId',
//       'items',
//       'guestIp',
//       'createdAt',
//       'updatedAt',
//     ])

//     response.assertBodyContains({
//       id: 1,
//       clientId: userClient.id,
//       items: {
//         image: [],
//         digital: [],
//         physical: [
//           {
//             id: response.body().items.physical[0].id,
//             productId: products[1].id,
//             productImage,
//           },
//         ],
//       },
//       guestIp: null,
//       createdAt: response.body().createdAt,
//       updatedAt: response.body().updatedAt,
//     })
//   })
// })
