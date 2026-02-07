import { generateProdSeed } from '../utils/generate-prod-seed'

export default defineTask({
  meta: { name: 'prod-seed', description: 'Seed via service' },
  async run() {
    return await generateProdSeed()
  },
})
