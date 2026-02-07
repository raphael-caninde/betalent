import { entrypoint } from '@clickmax/sentry'

entrypoint(
  'Flows Worker',
  () => import('./util/environment.js'),
  () => import('./index.js'),
  {
    bullmq: true,
  },
)
