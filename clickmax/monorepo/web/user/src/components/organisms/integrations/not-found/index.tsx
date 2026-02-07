import { Button, EmptyBox } from '@clickmax/ui'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import ElevioModal from '@/components/molecules/elevio-modal'
import useRouterHook from '@/hook/use-router'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export default function NotFound() {
  const { t: translations } = useTranslation()
  const t = translations('Integrations.NotFound', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const descriptionWebhooks = [
    `${t.Card1.description1}`,
    `${t.Card1.description2}`,
    `${t.Card1.description3}`,
  ]

  const descriptionWebhooks2 = [
    `${t.Card2.description1}`,
    `${t.Card2.description2}`,
    `${t.Card2.description3}`,
  ]

  const descriptionWebhooks3 = [
    `${t.Card3.description1}`,
    `${t.Card3.description2}`,
    `${t.Card3.description3}`,
  ]

  const cards = [
    { title: t.Card1.title, descriptions: descriptionWebhooks },
    { title: t.Card2.title, descriptions: descriptionWebhooks2 },
    { title: t.Card3.title, descriptions: descriptionWebhooks3 },
  ]

  return (
    <div>
      <EmptyBox.Box
        title={t.title}
        subtitle={<span className="flex max-w-[562px]">{t.subtitle}</span>}
        button={
          <Button size="large" className="min-w-[150px]" asChild>
            <Link
              to={`/${orgSlug}/integrations/explore`}
              onClick={() => {
                triggerGTagEvent('click', {
                  event_label: 'CTA novo webhook entrada',
                  event_category: 'webhooks',
                })
                return undefined
              }}
            >
              {t.create}
            </Link>
          </Button>
        }
      />
      <div className="mb-10 flex w-full justify-center gap-6">
        {cards.map((card) => (
          <EmptyBox.Card
            key={card.title}
            title={<span className="flex max-w-[274px]">{card.title}</span>}
            descriptions={card.descriptions}
            className="max-w-[392px]"
          />
        ))}
      </div>
      <ElevioModal category="Integrações" />
    </div>
  )
}
