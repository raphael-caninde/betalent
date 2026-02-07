import {
  Birthday,
  Boleto,
  CartCanceled,
  CartChecked,
  CartCheckedV2,
  CartRefund,
  CartWithPoint,
  CreditCardCancel,
  CreditCardSwitch,
  MailClose,
  MailFailed,
  MailOpen,
  PageInternet,
  Pix,
  Shopping,
  SingleUser,
  Tags,
  Telegram,
  UserSwitch,
  Whatsapp,
} from '@/shared/ui/icons'

const EventIconMappers = [
  {
    icon: <MailOpen width={16} height={16} />,
    eventNames: ['hermes.email.opened.v1'],
  },
  {
    icon: <MailClose width={16} height={16} />,
    eventNames: ['hermes.email.delivered.v1'],
  },
  {
    icon: <MailFailed width={16} height={16} />,
    eventNames: ['hermes.email.failed.v1'],
  },
  {
    icon: <Whatsapp width={16} height={16} />,
    eventNames: ['hermes.whatsapp.chat.start.v1'],
  },
  {
    icon: <Telegram width={16} height={16} />,
    eventNames: ['hermes.telegram.chat.start.v1'],
  },
  {
    icon: <CreditCardCancel width={16} height={16} />,
    eventNames: ['card.refused.v1', 'checkout.subscription.canceled.v1'],
  },
  {
    icon: <CreditCardSwitch width={16} height={16} />,
    eventNames: ['checkout.subscription.card.changed.v1'],
  },
  {
    icon: <CartCheckedV2 width={16} height={16} />,
    eventNames: ['checkout.subscription.created.v1'],
  },
  {
    icon: <CartChecked width={16} height={16} />,
    eventNames: ['checkout.transaction.paid.v1'],
  },
  {
    icon: <CartCanceled width={16} height={16} />,
    eventNames: ['checkout.transaction.error.v1'],
  },
  {
    icon: <CartWithPoint width={16} height={16} />,
    eventNames: ['checkout.attempt.v1'],
  },
  {
    icon: <CartRefund width={16} height={16} />,
    eventNames: ['checkout.chargeback.requested.v1', 'checkout.refund.requested.v1'],
  },
  {
    // FIXME: Corrigir icone todo preto
    // icon: <CartAbandoned width={16} height={16} />,
    icon: <CartWithPoint width={16} height={16} />,
    eventNames: ['cart.abandonment.v1', 'trial.expired.v1'],
  },
  {
    icon: <Boleto width={16} height={16} />,
    eventNames: ['overdue.boleto.v1', 'checkout.boleto.generated.v1'],
  },
  {
    icon: <Pix width={16} height={16} />,
    eventNames: ['checkout.pix.generated.v1', 'pix.expired.v1'],
  },
  {
    icon: <PageInternet width={16} height={16} />,
    eventNames: ['checkout.page.access.v1'],
  },
  {
    icon: <UserSwitch width={16} height={16} />,
    eventNames: ['crm.lead.manual.updated.v1', 'crm.lead.upsert.v2'],
  },
  {
    icon: <CartCheckedV2 width={16} height={16} />,
    // icon: <UserPlus width={16} height={16} />,
    eventNames: [
      'crm.lead.created.v1',
      'crm.lead.create.v1',
      'crm.lead.submission.created.v1',
      'crm.lead.captured.v1',
    ],
  },
  {
    icon: <Birthday width={16} height={16} />,
    eventNames: ['crm.lead.birthday.reminder.v1'],
  },
  {
    icon: <Tags width={16} height={16} />,
    eventNames: ['crm.tag.lead.apply.v1'],
  },
  {
    icon: <Tags width={16} height={16} />,
    // icon: <TagRemoved width={16} height={16} />,
    eventNames: ['crm.tag.lead.remove.v1'],
  },
]

export function getActivityIcon({
  eventName,
  isPurchase,
}: {
  eventName: string
  isPurchase: boolean
}) {
  if (isPurchase) {
    return <Shopping width={16} height={16} className="text-[#313335]" />
  }

  const item = EventIconMappers.find((item) => item.eventNames.includes(eventName!))
  return item?.icon ?? <SingleUser width={16} height={16} />
}
