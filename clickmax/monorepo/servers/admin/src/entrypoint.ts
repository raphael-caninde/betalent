import { entrypoint } from '@clickmax/sentry'

entrypoint(
  'Admin Api',
  () => import('./util/environment.js'),
  () => import('./index.js'),
  {
    bullmq: true,
  },
)
