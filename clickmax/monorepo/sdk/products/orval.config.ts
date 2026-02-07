import { createRootSdk } from '@clickmax/base-sdk'

export default createRootSdk({
  title: 'Products',
  //@ts-expect-error - esbuild replaces this with the correct path
  dirname: __dirname,
})
