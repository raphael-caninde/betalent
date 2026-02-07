import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { Constants } from './consts.js'
import { clickmaxDb } from './databases.js'

// em alguns testes precisamos de um domínio verificado para enviar emails
// esse método faz o setup de um domínio previamente verificado (bilhon.tech)
export async function getDefaultDomainWithOwner() {
  let domain = await clickmaxDb
    .selectFrom('api.Domains')
    .where('deletedAt', 'is', null)
    .selectAll()
    .where('name', '=', Constants.domainName)
    .executeTakeFirst()

  if (!domain) {
    const owner = await clickmaxDb
      .insertInto('api.Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    domain = await clickmaxDb
      .insertInto('api.Domains')
      .values({
        ownerId: owner.id,
        name: Constants.domainName,
        origin: Constants.domainName,
        status: 'active',
        postmarkVerified: true,
      })
      .onConflict((eb) => eb.column('name').doUpdateSet({ ownerId: owner.id }))
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  return {
    domain,
    owner: {
      id: domain.ownerId!,
    },
  }
}
