import BaseSeeder from '@ioc:Adonis/Lucid/Seeder'
// import { DateTime } from 'luxon'

// import Team from 'App/Models/Team'
// import TeamMercadopagoToken from 'App/Models/TeamMercadopagoToken'

export default class extends BaseSeeder {
  public async run() {
    // const team = await Team.query().where('slug', 'eunagarupa').firstOrNotFound()
    // await team.related('prices').firstOrCreate({
    //   normalPrice: 23.0,
    //   imagesComboPrice: 6,
    //   imagesPackPrice: 7.9,
    //   thirtyDaysPrice: 29,
    //   sixtyDaysImagePackPrice: 10,
    //   sixtyDaysImageComboPrice: 8,
    // })
    // await TeamMercadopagoToken.updateOrCreate(
    //   { teamId: Number(team.id) },
    //   {
    //     accessToken: 'APP_USR-5254492493206349-032713-1648721eaa1aa8746117565f14fd47b4-1049142626',
    //     refreshToken: 'e',
    //     expiresIn: DateTime.now().plus({ years: 3 }),
    //     teamId: Number(team.id),
    //     state: 'e',
    //   }
    // )
  }
}
