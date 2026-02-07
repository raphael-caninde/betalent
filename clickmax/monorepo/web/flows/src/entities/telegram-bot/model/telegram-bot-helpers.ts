import type { SafeTelegramBotSchema } from '@clickmax/hermes-sdk'

export function getTelegramBotById(id: string, bots: SafeTelegramBotSchema[] = []) {
  return bots.find((bot) => bot.id === id)
}

export function getTelegramBotByUsername(username: string, bots: SafeTelegramBotSchema[] = []) {
  return bots.find((bot) => bot.username === username)
}
