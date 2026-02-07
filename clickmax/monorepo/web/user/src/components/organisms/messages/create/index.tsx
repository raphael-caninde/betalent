import { Button } from '@clickmax/ui'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import Card from '@/components/molecules/card'
import useRouterHook from '@/hook/use-router'

export default function Create() {
  const { t: translations } = useTranslation()
  const tMessages = translations('Messages', { returnObjects: true })
  const { orgSlug } = useRouterHook()
  const tComponents = translations('Components', { returnObjects: true })

  return (
    <div className="flex items-start justify-between gap-6 rounded-2xl bg-white p-5 shadow-box-shadow">
      <div className="flex max-w-[500px] flex-col gap-4">
        <p className="-tracking-[0.5%] font-bold font-plus-jakarta-sans text-2xl text-[#1F2123] leading-[120%]">
          {tMessages.Body.title}
        </p>

        <p className="font-inter font-normal text-[#1F2123] text-base leading-[150%]">
          {tMessages.Body.subtitle}
        </p>
      </div>

      <div className="flex gap-6">
        <Card
          icon={
            <div className="flex max-w-fit rounded-full bg-white p-6 shadow-box-shadow">
              <Icons.EmailRounded />
            </div>
          }
          title={tMessages.Body.email}
          variant="simple-compact"
          className="min-w-[327px] shadow-lg"
        >
          <Link to={`/${orgSlug}/creator/messages/create/email/editor`}>
            <Button size="small" variant="outlined" className="min-w-full font-bold">
              {tComponents.Button.text}
            </Button>
          </Link>
        </Card>

        <Card
          icon={
            <div className="flex max-w-fit rounded-full bg-white p-6 shadow-box-shadow">
              <Icons.WhatsappRounded />
            </div>
          }
          title={tMessages.Body.whatsApp}
          variant="simple-compact"
          className="min-w-[327px] shadow-lg"
        >
          <Link to={`/${orgSlug}/creator/messages/create/whatsapp`}>
            <Button size="small" variant="outlined" className="min-w-full font-bold">
              {tComponents.Button.text}
            </Button>
          </Link>
        </Card>

        {/* <Card
        icon={<Icons.TelegramRounded />}
        title={tMessages.Body.telegram}
        variant="simple-compact"
        className="shadow-lg"
        disabled
      >
        <Link>
          <Button size="small" variant="outlined" className="min-w-full">
            {tComponents.Button.text}
          </Button>
        </Link>
      </Card> */}
      </div>
    </div>
  )
}
