import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'

import Tag from 'App/Models/Tag'

export default class extends BaseSeeder {
  public async run() {
    await Tag.query().whereNull('teamId').update({ teamId: 2 })
    await Tag.updateOrCreateMany(
      ['title', 'teamId'],
      [
        {
          teamId: 5,
          title: 'Honda',
          type: 'mainType',
        },
        {
          teamId: 5,
          title: 'Yamaha',
          type: 'mainType',
        },
        {
          teamId: 5,
          title: 'BMW',
          type: 'mainType',
        },
        {
          teamId: 5,
          title: 'Triumph',
          type: 'mainType',
        },
        {
          teamId: 5,
          title: 'Kawasaki',
          type: 'mainType',
        },
        {
          teamId: 5,
          title: 'Suzuki',
          type: 'mainType',
        },
        {
          teamId: 5,
          title: 'Outras',
          type: 'mainType',
        },
        {
          teamId: 5,
          title: 'Custom',
          type: 'generic',
        },
        {
          teamId: 5,
          title: 'Scooter',
          type: 'generic',
        },
        {
          teamId: 5,
          title: 'Trail',
          type: 'generic',
        },
        {
          teamId: 5,
          title: 'Carenada/Speed',
          type: 'generic',
        },
        {
          teamId: 5,
          title: 'Carros',
          type: 'generic',
        },
        {
          teamId: 5,
          title: 'CG-FAROL QUADRADO/REDONDO',
          type: 'generic',
        },
        {
          teamId: 5,
          title: 'CG-FAROL NOVO',
          type: 'generic',
        },
        {
          teamId: 5,
          title: 'Street',
          type: 'generic',
        },
        {
          teamId: 5,
          title: 'Bikes',
          type: 'generic',
        },
        {
          teamId: 5,
          title: 'C/ Baú',
          type: 'generic',
        },
        {
          teamId: 5,
          title: 'S/ Bau',
          type: 'generic',
        },
        {
          teamId: 5,
          title: 'Triciclo',
          type: 'generic',
        },
        {
          teamId: 5,
          title: 'Até 300cc',
          type: 'subType',
          parentId: 122,
        },
        {
          teamId: 5,
          title: 'Até 200cc',
          type: 'subType',
          parentId: 127,
        },
        {
          teamId: 5,
          title: 'Acima 200cc',
          type: 'subType',
          parentId: 127,
        },
        {
          teamId: 5,
          title: "CG's",
          type: 'subType',
          parentId: 122,
        },
        {
          teamId: 5,
          title: '200-300cc',
          type: 'subType',
          parentId: 122,
        },
        {
          teamId: 5,
          title: 'Carenadas',
          type: 'subType',
          parentId: 122,
        },
        {
          teamId: 5,
          title: 'Naked',
          type: 'subType',
          parentId: 122,
        },
        {
          teamId: 5,
          title: 'Até 250cc',
          type: 'subType',
          parentId: 122,
        },
        {
          teamId: 5,
          title: 'Maior que 300cc',
          type: 'subType',
          parentId: 122,
        },
        {
          teamId: 5,
          title: 'Acima 300cc',
          type: 'subType',
          parentId: 123,
        },
        {
          teamId: 5,
          title: 'Acima 400cc',
          type: 'subType',
          parentId: 122,
        },
      ]
    )
  }
}
