import { z } from 'zod/v4'
import { getErrorMessage } from '~/server/errors/get-error-message'
import { generateDevSeed } from '~/server/tasks/utils/generate-dev-seed'
import { generateProdSeed } from '~/server/tasks/utils/generate-prod-seed'

export default defineEventHandler(async (event) => {
  const { type } = await getValidatedRouterParams(event, z.object({ type: z.enum(['prod', 'dev']) }).parse)
  const secret = getHeader(event, 'x-seed-token')

  const { env } = useRuntimeConfig()

  if (secret !== env.SEED_TOKEN) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' })
  }

  try {
    const result = type === 'dev' ? await generateDevSeed() : await generateProdSeed()

    return { data: result, statusCode: 200 }
  } catch (err) {
    throw createError({
      statusCode: 500,
      message: getErrorMessage(err),
    })
  }
})
