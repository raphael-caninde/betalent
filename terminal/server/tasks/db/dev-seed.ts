import { generateDevSeed } from '../utils/generate-dev-seed'

export default defineTask({
  meta: { name: 'dev-seed', description: 'Seed via service' },
  async run() {
    return await generateDevSeed()
  },
})
