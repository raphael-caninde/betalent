import { entrypoint } from '@clickmax/sentry'

entrypoint(
  'Hermes Worker',
  () => import('./util/environment.js'),
  () => import('./index.js'),
  {
    bullmq: true,
  },
)
