import type { CreateMembershipOfferPayloadSchema } from '../models.js'
import { AstronMembers } from './astronmembers.js'
import type { MembershipPlatform } from './base.js'
import { MemberKit } from './memberkit.js'

export async function getMembershipPlatform(
  offer: CreateMembershipOfferPayloadSchema,
): Promise<MembershipPlatform> {
  const platform = offer.platform.trim().toLocaleLowerCase()

  if (platform === 'memberkit') {
    return await MemberKit.createConnection()
  }

  if (platform === 'astronmembers') {
    return await AstronMembers.createConnection()
  }

  throw new Error('Invalid membership platform')
}
