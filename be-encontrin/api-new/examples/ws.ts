import { WebSocket } from 'ws'
process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0'

async function getToken(email: string) {
  const response = await fetch('https://api.encontrin.localhost/session', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email,
      password: '123456aB!',
    }),
  })
  const json = await response.json()
  return json.token
}

async function getWsConnection(token: string) {
  const ws = new WebSocket('wss://ws.encontrin.localhost', {
    headers: {
      authorization: `Bearer ${token}`,
    },
  })

  return ws
}

async function connectToWs(email: string) {
  const userToken = await getToken(email)

  const ws = await getWsConnection(userToken)

  await new Promise((resolve) => {
    ws.on('open', function open() {
      // biome-ignore lint/suspicious/noConsole: <explanation>
      console.log('connected')

      resolve(undefined)
    })
  })

  ws.on('message', function message(data) {
    const d = JSON.parse(data.toString())
    if (d.type === 'chat') {
      // biome-ignore lint/suspicious/noConsole: <explanation>
      console.log(`received (${email}):`, d.data.content)
    } else {
      // biome-ignore lint/suspicious/noConsole: <explanation>
      console.log(`received (${email}):`, d.data)
    }
  })

  return ws
}

const users = ['user@encontrin.com', 'user1@encontrin.com', 'user2@encontrin.com'] as const

const chats = [
  '948a8d42-65bd-46df-854d-3c3bb003dc11',
  'c4dbbf45-799d-433a-9801-03b49ff0f260',
] as const

const wsUser0 = await connectToWs(users[0])
const wsUser1 = await connectToWs(users[1])
const wsUser2 = await connectToWs(users[2])

wsUser0.send(
  JSON.stringify({
    type: 'chat',
    data: {
      chatId: chats[0],
      content: { type: 'text', value: `1 from ${users[0]} to ${users[1]}` },
    },
  }),
)
wsUser0.send(
  JSON.stringify({
    type: 'chat',
    data: {
      chatId: chats[1],
      content: { type: 'text', value: `2 from ${users[0]} to ${users[2]}` },
    },
  }),
)
wsUser1.send(
  JSON.stringify({
    type: 'chat',
    data: {
      chatId: chats[0],
      content: { type: 'text', value: `3 from ${users[1]} to ${users[0]}` },
    },
  }),
)
wsUser2.send(
  JSON.stringify({
    type: 'chat',
    data: {
      chatId: chats[1],
      content: { type: 'text', value: `4 from ${users[2]} to ${users[0]}` },
    },
  }),
)
