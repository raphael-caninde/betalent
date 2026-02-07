import ShortUniqueId from 'short-uuid'

const PREFIX = 'CX-'
const translator = ShortUniqueId()

export function shortenId(uuid: string): string {
  const shortId = translator.fromUUID(uuid)
  return PREFIX + shortId
}

export function fromShortenToUUID(shortUuid: string): string {
  return translator.toUUID(shortUuid.slice(PREFIX.length))
}
