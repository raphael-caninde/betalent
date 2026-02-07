import { kClickMaxEvent, listener } from '@clickmax/base-events'
import {
  HermesEmailDeliveredV1,
  HermesEmailFailedV1,
  HermesEmailOpenedV1,
  HermesTelegramChatStartV1,
  HermesWhatsappChatStartV1,
} from '@clickmax/hermes-events'
import type { FastifyInstance } from 'fastify'

const RegisterHermesEmailDeliveredV1Listener = listener(
  HermesEmailDeliveredV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.hermes.registerEmailOpenOrDeliveryOrFailActivity(
      data,
      'EmailDelivered',
      'Email',
      HermesEmailDeliveredV1[kClickMaxEvent],
    )
  },
)

const RegisterHermesEmailOpenedV1Listener = listener(
  HermesEmailOpenedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.hermes.registerEmailOpenOrDeliveryOrFailActivity(
      data,
      'EmailOpened',
      'Email',
      HermesEmailOpenedV1[kClickMaxEvent],
    )
  },
)

const RegisterHermesEmailFailedV1Listener = listener(
  HermesEmailFailedV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.hermes.registerEmailOpenOrDeliveryOrFailActivity(
      data,
      'EmailFailed',
      'Email',
      HermesEmailFailedV1[kClickMaxEvent],
    )
  },
)

const RegisterHermesWhatsappChatStartV1Listener = listener(
  HermesWhatsappChatStartV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.hermes.registerWhatsappOrTelegramChatStartActivity(
      data,
      'WhatsappChatStart',
      'Chat',
      HermesWhatsappChatStartV1[kClickMaxEvent],
    )
  },
)

const RegisterHermesTelegramChatStartV1Listener = listener(
  HermesTelegramChatStartV1,
  async (ctx: FastifyInstance, data) => {
    await ctx.crmServices.leadsActivities.hermes.registerWhatsappOrTelegramChatStartActivity(
      data,
      'TelegramChatStart',
      'Chat',
      HermesTelegramChatStartV1[kClickMaxEvent],
    )
  },
)

export type HermesLeadActivitiesEvents = (typeof HermesLeadActivitiesEvents)[number]
export const HermesLeadActivitiesEvents = [
  HermesEmailDeliveredV1,
  HermesEmailFailedV1,
  HermesEmailOpenedV1,
  HermesTelegramChatStartV1,
  HermesWhatsappChatStartV1,
]

export const HermesLeadActivitiesListeners = [
  RegisterHermesEmailDeliveredV1Listener,
  RegisterHermesEmailOpenedV1Listener,
  RegisterHermesEmailFailedV1Listener,
  RegisterHermesWhatsappChatStartV1Listener,
  RegisterHermesTelegramChatStartV1Listener,
]
