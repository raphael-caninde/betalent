import { randomUUID } from 'crypto'

import Encryption from '@ioc:Adonis/Core/Encryption'
import type { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Bull from '@ioc:Rocketseat/Bull'

import InterBankGetTokens from 'App/Jobs/InterBankGetTokens/InterBankGetTokens'
import Gateway from 'App/Models/Gateway'
import TeamGateway from 'App/Models/TeamGateway'
import { StoreValidator } from 'App/Validators/ApiV1/Private/Teams/InterBankConfigure/Validator'
import { TeamIdParamsValidator } from 'App/Validators/ParamsValidator'

export default class Controller {
  public async index({ response, request }: HttpContextContract) {
    const {
      params: { teamId },
    } = await request.validate(TeamIdParamsValidator)

    const teamGateway = await TeamGateway.query().where('teamId', Number(teamId)).firstOrFail()

    return response.ok({
      ...teamGateway.serialize(),
      gatewayData: Encryption.decrypt(teamGateway.gatewayData),
    })
  }

  public async store({ response, request }: HttpContextContract) {
    try {
      const { clientId, clientSecret, certificateKey, certificate, pixKey } =
        await request.validate(StoreValidator)
      const {
        params: { teamId },
      } = await request.validate(TeamIdParamsValidator)

      const gateway = await Gateway.query().where('slug', 'banco-inter').firstOrFail()

      // 1. Salvar arquivos
      const certificateName = `${teamId}-${randomUUID()}-certificate.crt`
      const certificateKeyName = `${teamId}-${randomUUID()}-certificate-key.key`

      await Promise.all([
        certificate.moveToDisk('', { name: certificateName }, 'certificates'),
        certificateKey.moveToDisk('', { name: certificateKeyName }, 'certificates'),
      ])

      // 2. Preparar dados para criptografia
      const gatewayData = {
        clientId,
        clientSecret,
        certificate: `${certificateName}`,
        certificateKey: `${certificateKeyName}`,
        pixKey,
      }
      const encriptData = Encryption.encrypt(gatewayData)
      // 3. Atualizar ou criar o gateway da equipe
      const teamGateway = await TeamGateway.updateOrCreate(
        { teamId: Number(teamId) },
        {
          teamId: Number(teamId),
          gatewayId: gateway.id,
          gatewayData: encriptData,
        }
      )

      await Bull.add(new InterBankGetTokens().key, {
        teamId,
      })

      return response.ok(teamGateway)
    } catch (error) {
      return response.internalServerError({
        message: 'Ocorreu um erro ao configurar o gateway de pagamento',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined,
      })
    }
  }
}
