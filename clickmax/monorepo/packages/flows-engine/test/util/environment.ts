import { fromSchema } from '@clickmax/envs'
import { ClickmaxKyselyDbOptions } from '@clickmax/models/base'
import { Type } from '@sinclair/typebox'

export const TestEnv = fromSchema(
  Type.Composite([
    Type.Object({
      CLICKMAX_REDIS_URL: Type.String(),
    }),
    ClickmaxKyselyDbOptions,
  ]),
)
