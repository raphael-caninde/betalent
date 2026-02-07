import { Button, EmptyBox } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import ElevioButton from '@/components/molecules/elevio-button'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { openExceededModal } from '@/store/modals/open-modals'

export default function NotFound() {
  const { t: translations } = useTranslation()
  const t = translations('Cloakers.NotFound', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const descriptionCloakers = [
    `${t.Card1.description1}`,
    `${t.Card1.description2}`,
    `${t.Card1.description3}`,
  ]

  const descriptionCloakers2 = [
    `${t.Card2.description1}`,
    `${t.Card2.description2}`,
    `${t.Card2.description3}`,
  ]

  const descriptionCloakers3 = [
    `${t.Card3.description1}`,
    `${t.Card3.description2}`,
    `${t.Card3.description3}`,
  ]

  const cards = [
    { title: t.Card1.title, descriptions: descriptionCloakers },
    { title: t.Card2.title, descriptions: descriptionCloakers2 },
    { title: t.Card3.title, descriptions: descriptionCloakers3 },
  ]

  const { data: profile } = useUserQuery()
  const navigate = useNavigate()

  const handleCreateCloaker = () => {
    if (profile?.access?.features?.plan_type === 'freemium') {
      void openExceededModal()
      return
    }
    void navigate({
      to: `/${orgSlug}/settings/cloakers/create/`,
    })
  }

  return (
    <div>
      <EmptyBox.Box
        title={t.title}
        subtitle={<span className="flex max-w-[500px]">{t.subtitle}</span>}
        button={
          <Button size="large" className="min-w-[150px]" onClick={handleCreateCloaker}>
            {t.create}
          </Button>
        }
      />
      <div className="mb-10 flex w-full justify-center gap-6">
        {cards.map((card) => (
          <EmptyBox.Card
            key={card.title}
            title={<span className="font-bold text-lg">{card.title}</span>}
            descriptions={card.descriptions}
            className="custom-gradient max-w-[454px] p-8 shadow-box-shadow"
          />
        ))}
      </div>
      <ElevioButton category="Cloakers" />
    </div>
  )
}
