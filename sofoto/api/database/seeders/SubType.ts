import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'

import Product from 'App/Models/Product'
import ProductSubType from 'App/Models/ProductSubType'

export default class extends BaseSeeder {
  public async run() {
    await ProductSubType.createMany([
      { id: 1, name: 'quadro' },
      { id: 2, name: 'painel' },
      { id: 3, name: 'troféu' },
    ])

    await Product.createMany([
      { name: 'Quadro 60x42 c/ vidro', size: '60x42', price: 230, subTypeId: 1 },
      { name: 'Quadro 84x60 c/ vidro', size: '84x60', price: 330, subTypeId: 1 },
      { name: 'Quadro 30x21 c/ vidro', size: '30x21', price: 80, subTypeId: 1 },
      { name: 'Quadro 30x42 c/ vidro', size: '30x42', price: 130, subTypeId: 1 },
      { name: 'Painel 90x60 painel s/ vidro', size: '90x60', price: 320, subTypeId: 2 },
      { name: 'Painel 60x45 painel s/ vidro', size: '60x45', price: 220, subTypeId: 2 },
      { name: 'Painel 45x30 painel s/ vidro', size: '45x30', price: 120, subTypeId: 2 },
      { name: 'Troféu Acrílico Personalizado', size: '40x40', price: 149.99, subTypeId: 3 },
    ])
  }
}
