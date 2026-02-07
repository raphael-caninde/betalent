// import { test } from '@japa/runner'
// import randomstring from 'randomstring'

// import {
//   ClientFactory,
//   EventFactory,
//   ImageFactory,
//   TeamFactory,
//   UserFactory,
// } from 'Database/factories'

// test('Create new payment', async ({ client }) => {
//   const password = randomstring.generate(40)

//   const team = await TeamFactory.create()
//   const userOwner = await UserFactory.merge({ teamId: team.id }).create()
//   const event = await EventFactory.merge({ teamId: team.id }).create()

//   const images = await ImageFactory.merge({ eventId: event.id, ownerId: userOwner.id }).createMany(
//     5
//   )

//   const userClient = await ClientFactory.merge({ password }).create()

//   const authResponse = await client
//     .post('/v2/login')
//     .form({
//       email: userClient.email,
//       password,
//     })
//     .accept('application/json')

//   authResponse.assertStatus(201)

//   const stepOne = await client
//     .post('/v2/checkout/stepOne')
//     .form({
//       purchases: [
//         {
//           type: 'image',
//           eventImages: {
//             eventId: event.id,
//             imagesId: images.map((image) => image.id),
//           },
//         },
//       ],
//     })
//     .bearerToken(authResponse.body().token)
//     .accept('application/json')

//   stepOne.assertStatus(200)
//   stepOne.assertBody({
//     orderId: 1,
//   })
//   const stepTwo = await client
//     .post('/v2/checkout/stepTwo')
//     .form({
//       orderId: stepOne.body().orderId,
//       paymentMethod: 'pix',
//     })
//     .bearerToken(authResponse.body().token)

//   stepTwo.assertStatus(200)
//   stepTwo.assert?.onlyProperties(stepTwo.body(), ['orderId', 'orderDate', 'orderValue', 'qrCode'])
// })
