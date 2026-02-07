import { type ChildProcessWithoutNullStreams, spawn } from 'node:child_process'
import { once } from 'node:events'
import { type Deferred, deferred } from 'fast-defer'
import fp from 'fastify-plugin'
import stripAnsi from 'strip-ansi'
import { sishPrivateKey } from './keys.js'

export type SshUrl = {
  /** The public tunnel HTTP URL. */
  http: URL

  /** The public tunnel HTTPS URL. */
  https: URL
}

declare module 'fastify' {
  interface FastifyInstance {
    /**
     * A promise that resolves once the SSH connection is established.
     */
    sish: Promise<SshUrl>
  }
}

export interface SishOptions {
  connectionUrl: string

  /**
   * How much time to wait for the SSH connection to be established.
   *
   * @default 10000
   */
  timeout?: number
}

export const sishPlugin = fp<SishOptions>(
  async (scope, { connectionUrl, timeout = 10000 }) => {
    const logger = scope.log.child({ name: 'Sish' })
    let connection!: ChildProcessWithoutNullStreams

    // Initial decorate
    scope.decorate('sish', deferred<SshUrl>())

    const timeoutTimer = setTimeout(() => {
      ;(scope.sish as Deferred).reject(new Error('Timeout while connecting to Sish'))
    }, timeout)
    timeoutTimer.unref()

    scope.addHook('onListen', async () => {
      let address = scope.server.address()!

      if (typeof address === 'string') {
        const url = new URL(address)

        address = {
          port: Number.parseInt(url.port, 10),
          family: url.protocol === 'unix' ? 'unix' : 'IPv4',
          address: url.hostname,
        }
      }

      connection = spawn('ssh', [
        // force pseudo terminal
        '-t',
        '-t',

        // Uses shared private key
        '-i',
        sishPrivateKey((err, msg) => scope.log.error(err, msg)),

        // Tunneling options (subdomain will be random anyways)
        '-R',
        `subdomain:80:${address.address}:${address.port}`,

        // Avoids SSH asking for confirmation
        '-o',
        'StrictHostKeyChecking=no',

        // Timeout
        '-o',
        `ConnectTimeout=${timeout}`,

        connectionUrl,
      ])

      connection.stderr.on('data', (data) => {
        logger.error(data.toString())
      })

      connection.stdout.on('data', (data) => {
        const output = stripAnsi(data.toString()).trim()

        // random texts
        if (output.includes('Press Ctrl-C to close the session')) {
          return
        }

        // scrapes the SSH connection
        if (output.includes('Starting SSH Forwarding service')) {
          const lines = output.split('\n')

          const sshUrl = {} as SshUrl

          for (const kind of ['HTTP', 'HTTPS']) {
            const message = lines.find((line) => line.startsWith(`${kind}: `))

            if (!message) {
              continue
            }

            const colonIndex = message.indexOf(':')

            if (colonIndex === -1) {
              logger.error({ message }, `Received invalid ${kind} message`)
              continue
            }

            const url = message.slice(colonIndex + 1).trim()

            if (!url) {
              logger.error({ message }, `Received invalid ${kind} message`)
              continue
            }

            try {
              sshUrl[kind.toLowerCase() as 'http' | 'https'] = new URL(url)
            } catch (error: any) {
              error.url = url
              logger.error(error, `Received invalid ${kind} message`)
            }
          }

          // Deferred type intended to be private
          timeoutTimer.close()
          ;(scope.sish as Deferred).resolve(sshUrl)

          logger.info(sshUrl, 'Starting SSH Forwarding service')
          return
        }

        // should not've printed anything
        logger.warn(output)
      })

      connection.on('close', (code) => {
        logger.info({ code }, 'SSH connection closed')
      })
    })

    scope.addHook('onClose', async () => {
      if (!connection) {
        return
      }

      connection.kill()
      await once(connection, 'close')
    })
  },
  {
    fastify: '5.x',
    name: 'sishPlugin',
  },
)
