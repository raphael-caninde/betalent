import { entrypoint } from '@clickmax/sentry'

entrypoint(
  'Products Api',
  () => import('./util/environment.js'),
  () => import('./index.js'),
  {
    bullmq: true,
  },
)
