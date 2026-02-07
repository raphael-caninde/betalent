import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { describe, expect, test } from 'vitest'
import { RegisterWhatsAppInstanceSchema } from '../../../src/providers/whatsapp/models.js'
import { hermesDb } from '../../util/databases.js'
import { testServices } from '../../util/setup.js'

describe.sequential('whatsapp instances', () => {
  describe.sequential('private instances', () => {
    test('get free private instance', async () => {
      const services = testServices('get free instance')
      const ownerId = randomUUID()

      // instancia privada
      const instance = await hermesDb
        .insertInto('WhatsAppInstances')
        .values({ ...mockSchema(RegisterWhatsAppInstanceSchema), ownerId })
        .returningAll()
        .executeTakeFirstOrThrow()

      // verifica se existe uma instancia livre
      {
        const freeInstance = await services.whatsapp.getFreeWhatsAppInstance(ownerId)
        expect(freeInstance).toEqual({
          ...instance,
          lastTokenAt: expect.any(Date),
          lastTokenFor: ownerId,
        })
      }

      const allocation = await hermesDb
        .insertInto('WhatsAppInstanceAllocations')
        .values({
          instanceId: instance.id,
          ownerId,
          phoneNumber: '123',
        })
        .returning('id')
        .executeTakeFirstOrThrow()

      // apos alocar a instancia, ela nao deve estar disponível
      {
        const freeInstance = await services.whatsapp.getFreeWhatsAppInstance(ownerId)
        expect(freeInstance).toBeUndefined()
      }

      // desaloca a instancia
      await hermesDb
        .updateTable('WhatsAppInstanceAllocations')
        .where('id', '=', allocation.id)
        .set({ finalizedAt: new Date() })
        .execute()

      // apos desalocar a instancia, ela deve estar disponível novamente
      {
        const freeInstance = await services.whatsapp.getFreeWhatsAppInstance(ownerId)
        expect(freeInstance).toEqual({
          ...instance,
          lastTokenAt: expect.any(Date),
          lastTokenFor: ownerId,
        })
      }
    })

    test('list all private Instances', async () => {
      const services = testServices('list Private WhatsAppInstance')
      const ownerId = randomUUID()
      const ownerId2 = randomUUID()

      // instancia livre de outro usuário
      await hermesDb
        .insertInto('WhatsAppInstances')
        .values({ ...mockSchema(RegisterWhatsAppInstanceSchema), ownerId: ownerId2 })
        .returningAll()
        .executeTakeFirstOrThrow()

      // instancia privada
      const privateInstance = await hermesDb
        .insertInto('WhatsAppInstances')
        .values({ ...mockSchema(RegisterWhatsAppInstanceSchema), ownerId })
        .returningAll()
        .executeTakeFirstOrThrow()

      const instances = await services.whatsapp.listPrivateWhatsAppInstance(ownerId)

      expect(instances).toHaveLength(1)
      expect(instances[0]).toEqual(privateInstance)
    })

    test('ignores private finalized WhatsAppInstance', async () => {
      const services = testServices('ignores private finalized WhatsAppInstance')
      const ownerId = randomUUID()

      const instance = await hermesDb
        .insertInto('WhatsAppInstances')
        .values({ ...mockSchema(RegisterWhatsAppInstanceSchema), ownerId })
        .returningAll()
        .executeTakeFirstOrThrow()

      await hermesDb
        .updateTable('WhatsAppInstances')
        .where('id', '=', instance.id)
        .set({ finalizedAt: new Date() })
        .execute()

      const instances = await services.whatsapp.listPrivateWhatsAppInstance(ownerId)

      expect(instances).toHaveLength(0)
    })

    test('ensures no concurrency on private instance', async () => {
      const services = testServices('ensures no concurrency on private instance')

      const ownerId = randomUUID()

      // outro dono a menos de 21 segundos
      const instance = await hermesDb
        .insertInto('WhatsAppInstances')
        .values({
          ...mockSchema(RegisterWhatsAppInstanceSchema),
          ownerId,
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      expect(instance).toMatchObject({
        lastTokenAt: null,
        lastTokenFor: null,
      })

      const result1 = await services.whatsapp.getFreeWhatsAppInstance(ownerId)

      // adicionou uma data
      expect(result1).toMatchObject({
        ...instance,
        lastTokenAt: expect.any(Date),
        lastTokenFor: ownerId,
      })

      // pediu de novo para o qrcode antes de 21 segundos
      const result2 = await services.whatsapp.getFreeWhatsAppInstance(ownerId)
      expect(result2).toMatchObject({
        ...instance,
        // mudou o dono
        lastTokenAt: expect.any(Date),
        lastTokenFor: ownerId,
      })

      expect(result2!.lastTokenAt!.getTime()).toBeGreaterThan(result1!.lastTokenAt!.getTime())

      const minuteAgo = new Date(Date.now() - 60 * 1000)

      // "espera" o tempo passar
      await hermesDb
        .updateTable('WhatsAppInstances')
        .set({ lastTokenAt: minuteAgo })
        .where('id', '=', instance.id)
        .execute()

      // pediu de novo para o qrcode DEPOIS de 21 segundos
      const result3 = await services.whatsapp.getFreeWhatsAppInstance(ownerId)

      expect(result3).toMatchObject({
        ...instance,
        lastTokenAt: expect.any(Date),
        lastTokenFor: ownerId,
      })

      expect(result3!.lastTokenAt!.getTime()).toBeGreaterThan(minuteAgo.getTime())
    })
  })

  describe.sequential('allocated instances', () => {
    test('get allocated WhatsAppInstances', async () => {
      const services = testServices('get allocated WhatsAppInstances')

      const ownerId = randomUUID()

      // instancia privada
      const privateInstance = await hermesDb
        .insertInto('WhatsAppInstances')
        .values({ ...mockSchema(RegisterWhatsAppInstanceSchema), ownerId })
        .returningAll()
        .executeTakeFirstOrThrow()

      // nao deve conter alocações
      {
        const allocatedInstances = await services.whatsapp.getAllocatedWhatsAppInstances(ownerId)
        expect(allocatedInstances).toHaveLength(0)
      }

      // aloca a instancia privada
      await hermesDb
        .insertInto('WhatsAppInstanceAllocations')
        .values({
          instanceId: privateInstance.id,
          ownerId,
          phoneNumber: '456',
        })
        .returningAll()
        .executeTakeFirstOrThrow()

      // deve conter a alocação da instancia privada
      {
        const allocatedInstances = await services.whatsapp.getAllocatedWhatsAppInstances(ownerId)
        expect(allocatedInstances).toHaveLength(1)
        expect(allocatedInstances[0]).toMatchObject({
          instanceId: privateInstance.id,
          ownerId,
          phoneNumber: '456',
        })
      }
    })
  })
})
