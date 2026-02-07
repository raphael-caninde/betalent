import { existsSync } from 'node:fs'
import path from 'node:path'
import { type Static, type TSchema, Type } from '@sinclair/typebox'
import addFormats from 'ajv-formats'
import envSchema from 'env-schema'

const WORKSPACE_ROOT = process.env.DOTENV_ROOT || path.resolve(import.meta.dirname, '../../../')

const DOTENV = path.resolve(WORKSPACE_ROOT, '.env')
const DOTENV_TEST = path.resolve(WORKSPACE_ROOT, '.env.test')
const DOTENV_VAULT = path.resolve(WORKSPACE_ROOT, '.env.vault')
const DOTENV_STAGE_APIS = path.resolve(WORKSPACE_ROOT, '.env.stage-apis')

const defaultUseEnvTest = () => !!process.env.CMM_APPEND_TEST_ENV || !!process.env.VITEST
const defaultUseStageApis = () => !!process.env.CMM_USE_STAGE_APIS

/**
 * Reads from `.env`, `.env.test` and `DOTENV_KEY` to parse the schema and returns the parsed values.
 */
export function fromSchema<T extends TSchema>(
  schema: T,
  useEnvTest = defaultUseEnvTest(),
  useStageApis = defaultUseStageApis(),
) {
  const files = []

  // will not be present in docker or if dev forgot to pull .env from dotenv.org
  if (existsSync(DOTENV)) {
    files.push(DOTENV)
  }

  // Used to allow frontend local development with staging APIs
  if (useStageApis) {
    if (!existsSync(DOTENV_STAGE_APIS)) {
      throw new Error(`Failed to read ${DOTENV_STAGE_APIS}`)
    }

    files.unshift(DOTENV_STAGE_APIS)
  }

  // Prefer test env
  if (useEnvTest) {
    if (!existsSync(DOTENV_TEST)) {
      throw new Error(`Failed to read ${DOTENV_TEST}`)
    }

    files.unshift(DOTENV_TEST)
  }

  // This ensures dotenv will look at the right folder
  if (process.env.DOTENV_KEY) {
    if (!existsSync(DOTENV_VAULT)) {
      throw new Error(`Env $DOTENV_KEY is present but no file is present at ${DOTENV_VAULT}`)
    }

    files.push(DOTENV_VAULT)
  }

  // https://github.com/fastify/env-schema/issues/204
  const data = {}

  return envSchema<Static<T>>({
    schema,
    data,

    env: true,
    expandEnv: true,

    dotenv: {
      debug: false,

      // When DOTENV_KEY is set
      DOTENV_KEY: process.env.DOTENV_KEY,

      // Only uses paths if they exist
      path: files,

      // Does not leak this into process.env
      processEnv: data,
    },

    // To be able to parse arrays
    ajv: {
      customOptions(ajv) {
        addFormats.default(ajv)
        ajv.opts.strictTypes = false
        return ajv
      },
    },
  })
}

/**
 * Reads from `.env`, `.env.test` and `DOTENV_KEY` to parse the schema and returns **all** values.
 */
export function fromEverything(
  useEnvTest = defaultUseEnvTest(),
  useStageApis = defaultUseStageApis(),
) {
  return fromSchema(Type.Record(Type.String(), Type.String()), useEnvTest, useStageApis)
}
