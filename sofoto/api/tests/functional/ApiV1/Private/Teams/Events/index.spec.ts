import { test } from '@japa/runner'

import { TeamFactory } from 'Database/factories'

test.group('Events for admins', async (group) => {
  let user

  group.setup(async () => {
    const teams = await TeamFactory.with('users', 1, (user) =>
      user.apply('admin').merge({ password: '123456aB!' })
    )
      .with('events')
      .createMany(2)

    user = teams[0].users[0]
  })
  test('Should return only team events', async ({ client }) => {
    const authResponse = await client
      .post('/v1/login')
      .form({
        email: user.email,
        password: '123456aB!',
      })
      .accept('application/json')

    const events = await client.get(`/v1/teams/my/events`).bearerToken(authResponse.body().token)

    events.assertStatus(200)
    events.assert?.lengthOf(events.body(), 1)
    events.assert?.onlyProperties(events.body()[0], ['id', 'title', 'start', 'end'])
  })
})
