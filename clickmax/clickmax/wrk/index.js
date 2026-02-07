import '@clickmax/environment'

import cluster from 'node:cluster'
import process from 'node:process'
import { cpus } from 'node:os'

import { Worker } from 'bullmq'

import Pino from 'pino'
import Fastify from 'fastify'
import FastifySensible from '@fastify/sensible'
import { IncomingWebhook } from '@slack/webhook'

import Redis from '@bilhon/redis'
import Database from '@bilhon/database'
import Storage from '@bilhon/storage'
import Mail from '@bilhon/mail'
import Queues from '@bilhon/queues'
import { queueSpecs } from '@clickmax/config'
import { paymentsKyselyPlugin } from '@clickmax/payments-models'
import { productsKyselyPlugin } from '@clickmax/products-models'
import { crmKyselyPlugin } from '@clickmax/crm-models'

import EventEmitter from 'events'
EventEmitter.defaultMaxListeners = 90

// Usando Fastify apenas como dependency shell
const shell = await getShell()

// Standalone logger
const logger = Pino({
  transport: !['production', 'staging'].includes(env.CLICKMAX_ENV) && {
    target: '@fastify/one-line-logger',
    options: {
      colorize: true,
      hideObject: false,
    },
  },
})

const [flags, queueJobs] = await parseCLIArgs(process.argv)

if (flags.cluster) {
  if (cluster.isPrimary) {
    const { length: processes } = cpus()
    for (let i = 0; i < processes; i++) {
      cluster.fork()
    }
    for (const id in cluster.workers) {
      cluster.workers[id].on('message', (msg) => {
        logger.info(msg)
      })
    }
    cluster.on('exit', () => {
      // Automaticamente restartar worker caso falhe
      cluster.fork()
    })
  } else {
    for await (const queueJob of queueJobs) {
      await startQueueWorker(queueJob)
    }
  }
} else {
  for await (const queueJob of queueJobs) {
    await startQueueWorker(queueJob)
  }
}

async function startQueueWorker({ queue, handler, config }) {
  new Worker(queue, handler, {
    connection: shell.redis.bullmq,
    prefix: '{clickmax}',
    mailer: shell.mailer,
    ...config,
  })
    .on('completed', (job) => {
      logger.info({ id: job.id, completed: job.returnvalue })
    })
    .on('failed', async(job) => {
      console.log(job.stacktrace[job.stacktrace.length - 1])
      if (['production', 'staging'].includes(env.CLICKMAX_ENV)) {
        await notifySlack(shell, job)
      }
    })
  logger.info(`Started queue ${queue} worker`)
  await startRepeatableJobs({ queue, config })
}

async function startRepeatableJobs({ queue, config }) {
  if (config && Object.keys(config).find(key => key.toLowerCase() === 'repeat')) {
    const [folder, job] = queue.includes(':') ? queue.split(':') : queue.split('.')
    const queueInstance = shell.queues[folder]
    await queueInstance.removeRepeatableByKey(job)
    queueInstance.add(job, {}, config)
  }
}

function getQueueJobs(queueJobs, separator) {
  const loaders = []
  for (const [queue, job] of queueJobs) {
    // eslint-disable-next-line no-async-promise-executor
    loaders.push(new Promise(async(resolve) => {
      try {
        const workerModule = await import(`./${queue}/${job}.js`)
        resolve({
          queue: `${queue}${separator}${job}`,
          handler: workerModule.default(shell),
          config: workerModule.config,
        })
      } catch (err) {
        console.error(err)
        process.exit(1)
      }
    }))
  }
  return Promise.all(loaders)
}

async function parseCLIArgs(argv) {
  const queueJobs = []
  const flags = {}
  for (const frag of argv) {
    if (frag.startsWith('--')) {
      flags[frag.slice(2)] = true
    } else if (frag.match(/^\w+:\w+$/)) {
      queueJobs.push(frag.split(':'))
    }
  }
  const mergedJobs = [...await getQueueJobs(queueJobs, ':'), ...await getQueueJobs(queueJobs, '.')]
  return [flags, mergedJobs]
}

// Usando Fastify apenas como dependency shell
async function getShell() {
  const shell = Fastify({
    logger: {
      transport: !['production', 'staging'].includes(env.CLICKMAX_ENV) && {
        target: '@fastify/one-line-logger',
        options: {
          colorize: true,
          hideObject: false,
        },
      },
    },
  })

  await shell.register(FastifySensible)

  await shell.register(Redis, {
    url: env.CLICKMAX_REDIS_URL,
  })

  await shell.register(Redis, env.from.CLICKMAX_WORKERS_REDIS)

  await shell.register(Database, {
    connection: {
      host: env.CLICKMAX_DB_HOST,
      user: env.CLICKMAX_DB_USER,
      password: env.CLICKMAX_DB_PASSWORD,
      port: env.CLICKMAX_DB_PORT,
      database: env.CLICKMAX_DB_DATABASE,
      schema: 'api',
    },
    models: false,
  })

  // test
  await shell.register(Database, {
    prefix: 'dbWebhook',
    connection: {
      host: env.CLICKMAX_DB_HOST,
      user: env.CLICKMAX_DB_USER,
      password: env.CLICKMAX_DB_PASSWORD,
      port: env.CLICKMAX_DB_PORT,
      database: env.CLICKMAX_WEBHOOKS_DB_DATABASE,
    },
    models: false,
  })

  await shell.register(paymentsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  await shell.register(productsKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  await shell.register(crmKyselyPlugin, {
    CLICKMAX_DB_HOST: env.CLICKMAX_DB_HOST,
    CLICKMAX_DB_USER: env.CLICKMAX_DB_USER,
    CLICKMAX_DB_PASSWORD: env.CLICKMAX_DB_PASSWORD,
    CLICKMAX_DB_PORT: env.CLICKMAX_DB_PORT,
    CLICKMAX_DB_DATABASE: env.CLICKMAX_DB_DATABASE,
  })

  await shell.register(Storage, {
    accessKeyId: env.CLICKMAX_LIB_S3_KEY,
    secretAccessKey: env.CLICKMAX_LIB_S3_SECRET,
    region: env.CLICKMAX_LIB_S3_REGION,
    endpoint: env.CLICKMAX_LIB_S3_ENDPOINT,
    injections: {
      avatars: { bucket: env.CLICKMAX_LIB_S3_AVATARS, url: env.CLICKMAX_LIB_S3_URL_AVATARS },
      projects: {
        bucket: env.CLICKMAX_LIB_S3_PROJECTS,
        url: env.CLICKMAX_LIB_S3_URL_PROJECTS,
        distributionId: env.CLICKMAX_LIB_S3_PROJECTS_DISTRIBUTION_ID,
      },
      membersArea: {
        bucket: env.CLICKMAX_LIB_S3_MEMBERS_AREA,
        url: env.CLICKMAX_LIB_S3_URL_MEMBERS_AREA,
      },
      legacy: env.CLICKMAX_LIB_S3_LEGACY,
    },
  })
  await shell.register(Mail, {
    apiKey: env.CLICKMAX_LIB_MAIL_API_KEY,
    senderEmail: env.CLICKMAX_LIB_MAIL_FROM,
    senderName: 'Clickmax',
  })
  await shell.register(Queues, {
    prefix: 'clickmax',
    queues: queueSpecs,
  })

  return shell
}

async function notifySlack(shell, job) {
  if (job.attemptsMade >= job.opts.attempts) {
    const webhook = new IncomingWebhook(env.CLICKMAX_WORKERS_SLACK_URL)

    await webhook.send({
      text: `Queue Error ${job.name} #${job.id}`,
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: 'Queue Error',
            emoji: true,
          },
        },
        {
          type: 'section',
          fields: [
            {
              type: 'mrkdwn',
              text: `*Queue*\n<${env.CLICKMAX_WORKERS_APP_URL}/-/queues/queue/${job.name}?status=failed|${job.name}>`,
            },
            {
              type: 'mrkdwn',
              text: `*Id*\n#${job.id}`,
            },
          ],
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: `*Erro*\n\`\`\`${job.stacktrace[job.stacktrace.length - 1]}\`\`\``,
          },
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: 'Engineering Team',
            },
          ],
        },
      ],
    })
  }
}
