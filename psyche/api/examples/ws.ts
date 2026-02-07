import { WebSocket } from 'ws'

const response = await fetch('https://identity.psyche.localhost/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    email: 'user@psyche.localhost',
    password: '123456aB!',
  }),
})
const json = await response.json()

const ws = new WebSocket('wss://ws.psyche.localhost', {
  headers: {
    authorization: `Bearer ${json.token}`,
  },
})

ws.on('open', function open() {
  // biome-ignore lint/suspicious/noConsole: <explanation>
  console.log('connected')

  ws.send(
    JSON.stringify({
      type: 'chat',
      data: { message: 'como eu faço pra ganhar mais produtividade nas minhas fazendas?' },
    }),
  )
})

// let count = 0
ws.on('message', function incoming(data) {
  const response = JSON.parse(data.toString())
  // biome-ignore lint/suspicious/noConsole: <explanation>
  console.log(response)
  // if (count === 0) {
  //   const randomNumber = Math.floor(Math.random() * 5) + 1
  //   console.log(randomNumber)
  //   ws.send(JSON.stringify({ type: 'chat', data: {'message': `me fale mais sobre o item ${randomNumber}`, chatId: response.chatId }}))
  //   count++
  // }
})
