import { Button, EmptyBox } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'

export default function NotFound() {
  const { orgSlug } = useRouterHook()
  const { t: translations } = useTranslation()
  const t = translations('SettingsEmail.Body', { returnObjects: true })
  const navigate = useNavigate()

  return (
    <div className="p-12">
      <EmptyBox.Box
        className="mt-0"
        title={
          <span className="-tracking-[0.8px] text-center font-semibold text-[40px] text-black-base leading-[120%]">
            {t.statusDomain2}
          </span>
        }
        subtitle={<div />}
        button={
          <Button
            size="large"
            className="flex gap-3"
            onClick={() => {
              navigate({ to: `/${orgSlug}/creator/messages/create/email/settings/register` })
            }}
          >
            {t.addNewEmail}
          </Button>
        }
      />
    </div>
  )
}
