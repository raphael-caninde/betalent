import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
import { DateTime } from 'luxon'

import Tag from 'App/Models/Tag'
import Team from 'App/Models/Team'

export default class extends BaseSeeder {
  public async run() {
    {
      const team = await Team.updateOrCreate(
        {
          name: 'Be',
        },
        {
          name: 'Be',
        }
      )

      await team.related('users').updateOrCreateMany(
        [
          {
            name: 'Matheus Protzen',
            email: 'matheus@bemobile.tech',
            password: '123456aB!',
            role: 'master',
          },
          {
            name: 'Mauricio Sousa',
            email: 'maricio@bemobile.tech',
            password: '123456aB!',
            role: 'master',
          },
          {
            name: 'Admin Be',
            email: 'admin@bemobile.tech',
            password: '123456aB!',
            role: 'admin',
          },
          {
            name: 'Photographer Be',
            email: 'photographer@bemobile.tech',
            password: '123456aB!',
            role: 'photographer',
          },
        ],
        'email'
      )

      await team.related('events').updateOrCreateMany(
        [
          {
            title: 'Evento 1',
            occurredAt: DateTime.fromISO('2023-04-08'),
          },
          {
            title: 'Evento 2',
            occurredAt: DateTime.fromISO('2023-04-09'),
          },
        ],
        'title'
      )
    }

    {
      const team = await Team.updateOrCreate(
        {
          name: 'Eunagarupa',
        },
        {
          name: 'Eunagarupa',
        }
      )

      await team.related('users').updateOrCreateMany(
        [
          {
            name: 'Master Eunagarupa',
            email: 'master@eunagarupa.com.br',
            password: '123456aB!',
            role: 'master',
          },
          {
            name: 'Admin Eunagarupa',
            email: 'admin@eunagarupa.com.br',
            password: '123456aB!',
            role: 'admin',
          },
          {
            name: 'Photographer Eunagarupa',
            email: 'photographer@eunagarupa.com.br',
            password: '123456aB!',
            role: 'photographer',
          },
        ],
        'email'
      )

      // await Tag.updateOrCreateMany('title', [
      //   {
      //     title: 'Honda',
      //     type: 'mainType',
      //   },
      //   {
      //     title: 'Yamaha',
      //     type: 'mainType',
      //   },
      //   {
      //     title: 'BMW',
      //     type: 'mainType',
      //   },
      //   {
      //     title: 'Custom',
      //     type: 'mainType',
      //   },
      //   {
      //     title: "CG's",
      //     type: 'subType',
      //     parentId: 1,
      //   },
      //   {
      //     title: '200-300cc',
      //     type: 'subType',
      //     parentId: 1,
      //   },
      //   {
      //     title: 'Carenadas',
      //     type: 'subType',
      //     parentId: 1,
      //   },
      //   {
      //     title: 'Naked',
      //     type: 'subType',
      //     parentId: 1,
      //   },
      //   {
      //     title: 'Até 250cc',
      //     type: 'subType',
      //     parentId: 2,
      //   },
      //   {
      //     title: 'Maior que 300cc',
      //     type: 'subType',
      //     parentId: 2,
      //   },
      //   {
      //     title: 'Branca',
      //     type: 'generic',
      //   },
      //   {
      //     title: 'Preta',
      //     type: 'generic',
      //   },
      //   {
      //     title: 'Azul',
      //     type: 'generic',
      //   },
      //   {
      //     title: 'Vermelha',
      //     type: 'generic',
      //   },
      //   {
      //     title: 'Verde',
      //     type: 'generic',
      //   },
      //   {
      //     title: 'Cinza',
      //     type: 'generic',
      //   },
      //   {
      //     title: 'Laranja',
      //     type: 'generic',
      //   },
      //   {
      //     title: 'Garupa',
      //     type: 'generic',
      //   },
      // ])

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
            title: 'Custom',
            type: 'mainType',
          },
          {
            teamId: 5,
            title: "CG's",
            type: 'subType',
            parentId: 1,
          },
          {
            teamId: 5,
            title: '200-300cc',
            type: 'subType',
            parentId: 1,
          },
          {
            teamId: 5,
            title: 'Carenadas',
            type: 'subType',
            parentId: 1,
          },
          {
            teamId: 5,
            title: 'Naked',
            type: 'subType',
            parentId: 1,
          },
          {
            teamId: 5,
            title: 'Até 250cc',
            type: 'subType',
            parentId: 2,
          },
          {
            teamId: 5,
            title: 'Maior que 300cc',
            type: 'subType',
            parentId: 2,
          },
          {
            teamId: 5,
            title: 'Branca',
            type: 'generic',
          },
          {
            teamId: 5,
            title: 'Preta',
            type: 'generic',
          },
          {
            teamId: 5,
            title: 'Azul',
            type: 'generic',
          },
          {
            teamId: 5,
            title: 'Vermelha',
            type: 'generic',
          },
          {
            teamId: 5,
            title: 'Verde',
            type: 'generic',
          },
          {
            teamId: 5,
            title: 'Cinza',
            type: 'generic',
          },
          {
            teamId: 5,
            title: 'Laranja',
            type: 'generic',
          },
          {
            teamId: 5,
            title: 'Garupa',
            type: 'generic',
          },
        ]
      )
    }
  }
}
