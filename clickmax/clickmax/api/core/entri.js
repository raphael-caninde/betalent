import fp from 'fastify-plugin'

const kToken = Symbol('kToken')

export default fp(async function Redis(scope, options) {
  class Entri {
    async auth() {
      if (!this[kToken]) {
        const request = await fetch(
          `${options.apiUrl}token`,
          {
            method: 'POST',
            body: JSON.stringify({
              freeDomain: true,
              applicationId: options.id,
              secret: options.secret,
            }),
          },
        )

        const json = await request.json()

        this[kToken] = json.auth_token
      }
    }

    async getRegisterData() {
      await this.auth()

      return {
        token: this[kToken],
        applicationId: options.id,
        dnsRecords: [
          {
            type: 'CNAME',
            host: '{SUBDOMAIN}',
            value: options.SslCname,
            ttl: 300,
            ssl: true,
            applicationUrl: options.applicationUrl,
          },
        ],
        wwwRedirect: true,
      }
    }
  }

  scope.decorate('Entri', Entri)
})
