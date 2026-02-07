import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import FilterType from 'App/Models/FilterType'

export default class extends BaseSeeder {
  public async run() {
    await FilterType.createMany([
      {
        id: 1,
        name: 'year',
      },
      {
        id: 2,
        name: 'position',
      },
      {
        id: 3,
        name: 'jury',
      },
      {
        id: 4,
        name: 'institution',
      },
      {
        id: 5,
        name: 'article',
      },
    ])
  }
}
