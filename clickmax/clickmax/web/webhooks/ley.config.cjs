require('@clickmax/environment')

module.exports = {
  host: env.CLICKMAX_DB_HOST,
  user: env.CLICKMAX_DB_USER,
  password: env.CLICKMAX_DB_PASSWORD,
  port: env.CLICKMAX_DB_PORT,
  database: env.CLICKMAX_WEBHOOKS_DB_DATABASE,
}
