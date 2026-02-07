import type { AssembledGondola, Structure } from '@/core/model/models/gondola-component'
import type { GondulaProduct } from '@/core/model/models/planogram-products'

export function mountGondolaData(productsPlanogram?: GondulaProduct[], structure?: Structure) {
  const result: AssembledGondola[] = []

  if (!structure || !productsPlanogram) return []

  Object.values(structure).forEach(({ shelves }, indexModule) => {
    const gondola: AssembledGondola = { gondolaId: `${indexModule + 1}`, shelves: [] }

    Object.values(shelves).forEach((_, indexshelf) => {
      const shelf = { shelfId: `${indexshelf + 1}`, products: [] }
      gondola.shelves.push(shelf)
    })

    result.push(gondola)
  })

  productsPlanogram.forEach((item) => {
    const product = {
      ...item
    }

    if (item.removed) return

    const productPosition = result[item.module - 1]?.shelves[item.shelf - 1]?.products

    if (!productPosition) {
      return
    }

    productPosition[item.position - 1] = product
  })

  return result
}
