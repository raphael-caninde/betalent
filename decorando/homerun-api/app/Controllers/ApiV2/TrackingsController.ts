import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'
import NewMember from 'App/Jobs/RDStation/NewMember'
import Client from 'App/Models/Client'
import Tracking, { Actions } from 'App/Models/Tracking'
import { hasClientPaidClasses } from 'App/Repositories/Client/ClientRepository'
import { StoreValidator } from 'App/Validators/Tracking/Validator'

type PhoneModalActions = Extract<
  Actions,
  'phoneModalView' | 'phoneModalPostpone' | 'phoneModalUpdate' | 'phoneModalClose'
>

type MarketingTags = {
  [K in Extract<
    Actions,
    | 'emailClicked'
    | 'newPlatformPageButtonClicked'
    | 'questionCTA'
    | 'mockCTA'
    | 'classCTA'
    | 'freeSevenQuestionsModalCTA'
  >]: string
}

type PhoneTags = {
  [K in PhoneModalActions]: string
}

export default class TrackingsController {
  public async store({ request, response }: HttpContextContract) {
    try {
      const { clientId, action } = await request.validate(StoreValidator)

      const tags: MarketingTags = {
        emailClicked: 'clicou email',
        newPlatformPageButtonClicked: 'clicou botão nova plataforma',
        questionCTA: 'clicou cta ao realizar questões',
        mockCTA: 'clicou cta simulados',
        classCTA: 'clicou cta turmas',
        freeSevenQuestionsModalCTA: 'clicou cta ao realizar 70% de acerto',
      }

      const phoneTags: PhoneTags = {
        phoneModalView: 'visualizou modal de telefone',
        phoneModalPostpone: 'adiou atualização de telefone',
        phoneModalUpdate: 'atualizou telefone',
        phoneModalClose: 'fechou modal de telefone',
      }

      const tracking = await Tracking.create({
        clientId,
        action: action as Actions,
      })

      if (!tracking) {
        return response.internalServerError({
          message: 'An error occurred while creating the tracking.',
        })
      }

      if (tags[action]) {
        const client = await Client.findByOrFail('id', clientId)
        let tag = tags[action]

        const hasPaidClasses = await hasClientPaidClasses(client)
        if (hasPaidClasses) {
          tag = `${tag} (pago)`
        }

        const { name, email, phone } = client

        Bull.add(new NewMember().key, {
          name,
          email,
          phone: phone,
          interest: tag.toLowerCase(),
        })
      } else if (phoneTags[action]) {
        // specific logic for phone modal actions if needed
        console.log(`Phone modal action tracked: ${phoneTags[action]}`)
      }

      return response.created({
        message: 'Tracking created successfully',
        data: {
          ...tracking.toJSON(),
          description: phoneTags[action] || tags[action] || null,
        },
      })
    } catch (error) {
      return response.status(404).send({ message: 'Client not found' })
    }
  }
}
