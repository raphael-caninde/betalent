/**
 * Config source: https://git.io/JesV9
 *
 * Feel free to let us know via PR, if you find something broken in this config
 * file.
 */

import Env from '@ioc:Adonis/Core/Env'
import { DatabaseConfig } from '@ioc:Adonis/Lucid/Database'

const DEFAULT_TIMEOUT = 1000 * 60 * 3 // 3 minutes

const databaseConfig: DatabaseConfig = {
  /*
  |--------------------------------------------------------------------------
  | Connection
  |--------------------------------------------------------------------------
  |
  | The primary connection for making database queries across the application
  | You can use any key from the `connections` object defined in this same
  | file.
  |
  */
  connection: Env.get('DB_CONNECTION'),

  connections: {
    /*
    |--------------------------------------------------------------------------
    | MySQL config
    |--------------------------------------------------------------------------
    |
    | Configuration for MySQL database. Make sure to install the driver
    | from npm when using this connection
    |
    | npm i mysql
    |
    */
    mysql: {
      client: 'mysql',
      connection: {
        host: Env.get('MYSQL_HOST'),
        port: Env.get('MYSQL_PORT'),
        user: Env.get('MYSQL_USER'),
        password: Env.get('MYSQL_PASSWORD', ''),
        database: Env.get('MYSQL_DB_NAME'),
      },
      pool: {
        min: 2,
        max: 5,
        acquireTimeoutMillis: DEFAULT_TIMEOUT,
      },
      migrations: {
        naturalSort: true,
      },
      healthCheck: false,
      debug: false,
    },
    clientsPriority: {
      client: 'mysql',
      connection: {
        host: Env.get('MYSQL_HOST'),
        port: Env.get('MYSQL_PORT'),
        user: Env.get('MYSQL_USER'),
        password: Env.get('MYSQL_PASSWORD', ''),
        database: Env.get('MYSQL_DB_NAME'),
      },
      pool: {
        min: 2,
        max: 8,
        acquireTimeoutMillis: DEFAULT_TIMEOUT,
      },
      migrations: {
        naturalSort: true,
      },
      healthCheck: false,
      debug: false,
    },
    legacy: {
      client: 'mysql',
      connection: {
        host: Env.get('MYSQL_HOST_REMOTE'),
        port: Env.get('MYSQL_PORT_REMOTE'),
        user: Env.get('MYSQL_USER_REMOTE'),
        password: Env.get('MYSQL_PASSWORD_REMOTE', ''),
        database: Env.get('MYSQL_DB_NAME_REMOTE'),
      },
      healthCheck: false,
      debug: false,
    },
    legacyLocal: {
      client: 'mysql',
      connection: {
        host: Env.get('MYSQL_HOST_OLD'),
        port: Env.get('MYSQL_PORT_OLD'),
        user: Env.get('MYSQL_USER_OLD_ROOT'),
        password: Env.get('MYSQL_PASSWORD_OLD_ROOT', ''),
        database: Env.get('MYSQL_DB_NAME_OLD'),
      },
      healthCheck: false,
      debug: false,
    },
  },
}

export default databaseConfig
