import { entrypoint } from '@clickmax/sentry'

entrypoint(
  'Funnels Api',
  () => import('./util/environment.js'),
  () => import('./index.js'),
  {
    bullmq: false,
  },
)
