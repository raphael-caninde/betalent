import { entrypoint } from '@clickmax/sentry'

entrypoint(
  'Temis',
  () => import('./util/environment.js'),
  () => import('./index.js'),
  {
    bullmq: true,
  },
)
