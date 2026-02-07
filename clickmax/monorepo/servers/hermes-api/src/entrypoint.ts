import { entrypoint } from '@clickmax/sentry'

entrypoint(
  'Hermes Api',
  () => import('./util/environment.js'),
  () => import('./index.js'),
  {
    bullmq: true,
  },
)
