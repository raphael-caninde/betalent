export default defineEventHandler<never, Promise<{ ok: true }>>(async () => {
  return { ok: true, githubSha: process.env.GITHUB_SHA || 'unknown' }
})
