/* eslint-disable no-console */
import { createBullBoard } from '@bull-board/api'
import { BullMQAdapter } from '@bull-board/api/bullMQAdapter'
import { ExpressAdapter } from '@bull-board/express'
import Application from '@ioc:Adonis/Core/Application'
import Env from '@ioc:Adonis/Core/Env'
import Bull from '@ioc:Rocketseat/Bull'
import express from 'express'
const PORT = Env.get('BULL_UI_PORT')

if (
  ![Application.makePath('ace'), Application.makePath('test.ts')].includes(
    process.mainModule?.filename || ''
  )
) {
  const serverAdapter = new ExpressAdapter()

  serverAdapter.setBasePath('/')
  createBullBoard({
    queues: Object.values(Bull.queues).map((queue) => new BullMQAdapter(queue.bull)),
    serverAdapter,
  })
  const app = express()

  app.use('/', serverAdapter.getRouter())
  app.listen(PORT, () => {
    console.log(`Running on ${PORT}...`)
    console.log(`For the UI, open http://localhost:${PORT}`)
  })
}
