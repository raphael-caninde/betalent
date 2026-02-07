import { tp } from '@clickmax/api-utils'
import { Type } from '@sinclair/typebox'
import { TextGenerateInputSchema } from './models.js'

export const AiRoutes = tp(async (scope) => {
  scope.post(
    '/ai/generate/text',
    {
      onRequest: scope.authorize,
      schema: {
        tags: ['AI'],
        operationId: 'generateAiText',
        body: TextGenerateInputSchema,
        response: {
          '2xx': Type.String(),
        },
      },
    },
    async (req) => {
      return scope.editorServices.ai.textGenerator(req.body)
    },
  )
})
