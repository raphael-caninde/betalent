import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'

export type ExceededModalProps = {
  type?: 'default' | 'funnels' | 'pages' | 'projects' | 'products' | 'template' | 'lists' | 'tags'
}

type HighlightedTextProps = {
  text: string
  className?: string
  highlightClassName?: string
}

export const HighlightedText = ({
  text,
  className = '',
  highlightClassName = 'text-[#FEA400]',
}: HighlightedTextProps) => {
  const match = text.match(/{{(.*?)}}/)

  if (match) {
    const [fullMatch, highlight] = match
    const [before, after] = text.split(fullMatch)

    return (
      <p className={className}>
        {before}
        <span className={highlightClassName}>{highlight}</span>
        {after}
      </p>
    )
  }

  return <p className={className}>{text}</p>
}

export const ExceededModal = NiceModal.create(({ type }: ExceededModalProps) => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('ExceededModal', { returnObjects: true })

  const { data: profile } = useUserQuery()

  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()

  const [typePlan, setTypePlan] = useState<'monthly' | 'annual'>('annual')

  const getVariant = (type: ExceededModalProps['type']) => {
    const variant = t.Type[type as keyof typeof t.Type]
    const fallback = t.Type.default

    return {
      title: variant?.title ?? fallback.title,
      description: variant?.description ?? fallback.description,
      alert: variant?.alert ?? fallback.alert,
      descriptionDefault: t.description,
    }
  }

  const { title, description, alert, descriptionDefault } = getVariant(type)

  const paymentLink =
    typePlan === 'monthly'
      ? `${import.meta.env.VITE_PAYMENTS_BASE_URL}/cx-personal-monthly?defaultEmail=${encodeURIComponent(profile?.profile.email || '')}`
      : `${import.meta.env.VITE_PAYMENTS_BASE_URL}/cx-personal-anual?defaultEmail=${encodeURIComponent(profile?.profile.email || '')}`

  return (
    <Modal.Root open={visible}>
      <Modal.Portal>
        <Modal.Overlay onClick={close} className="z-[110]" />
        <Modal.Content className="flex min-w-[840px] flex-col gap-8 p-10">
          <div className="m-auto flex w-full max-w-[728px] flex-col gap-4 text-center">
            <h4 className="font-bold font-plus-jakarta-sans text-[#1F2123] text-[32px] leading-none">
              {title}
            </h4>
            {profile?.access?.features?.plan_type === 'freemium' && (
              <HighlightedText
                text={description}
                className="font-inter font-normal text-[#565C61] text-lg"
              />
            )}
            <p className="font-inter text-[#565C61] text-lg">
              {profile?.access?.features?.plan_type === 'freemium' ? alert : descriptionDefault}
            </p>
          </div>

          {profile?.access?.features?.plan_type === 'freemium' ? (
            <>
              <div className="flex w-full flex-col gap-4">
                <div className="m-auto flex w-full max-w-[576px] justify-between rounded-full bg-[#EFEFF0] p-1">
                  <button
                    type="button"
                    onClick={() => setTypePlan('monthly')}
                    className={cn(
                      'flex w-full items-center justify-center rounded-full py-1 font-medium text-gray-500 text-sm',
                      typePlan === 'monthly' && 'bg-[#313335] text-white',
                    )}
                  >
                    {t.Body.monthly}
                  </button>
                  <button
                    type="button"
                    onClick={() => setTypePlan('annual')}
                    className={cn(
                      'flex w-full items-center justify-end gap-8 rounded-full p-0.5 font-medium text-gray-500 text-sm',
                      typePlan === 'annual' && 'bg-[#3A3D41] text-white',
                    )}
                  >
                    {t.Body.yearly}
                    <span
                      className={cn(
                        'flex items-center justify-center rounded-full bg-white/15 px-4 py-1 font-medium text-[#DDFC68] text-sm',
                        typePlan === 'monthly' && 'bg-[#DDFC68] text-[#313335]',
                      )}
                    >
                      {t.Body.save}
                    </span>
                  </button>
                </div>
                <div className="flex w-full rounded-3xl bg-[#FAFAFA] p-1">
                  <div className="flex w-full flex-col justify-between gap-6 rounded-2xl bg-white p-6">
                    <div className="flex flex-col gap-4">
                      <p className="font-bold font-plus-jakarta-sans text-[#1F2123] text-[32px] leading-none">
                        {t.Body.personalPlan.title}
                      </p>
                      <p className="font-inter font-medium text-[#989EA4] text-base">
                        {t.Body.personalPlan.description}
                      </p>
                    </div>

                    <div className="flex items-end py-4 pb-11">
                      <p className="font-medium font-plus-jakarta-sans text-5xl text-[#565C61] leading-none">
                        {typePlan === 'monthly' ? 'R$ 297' : 'R$ 197'}
                      </p>
                      <p className="font-inter font-medium text-[#989EA4] text-base">
                        {typePlan === 'monthly' ? t.monthly : t.yearly}
                      </p>
                    </div>
                    <Button size="small" asChild className="flex min-w-full items-center gap-4">
                      <a href={paymentLink} target="_blank" rel="noopener noreferrer">
                        <p className="mx-auto flex-1 text-center font-inter font-medium text-sm">
                          {t.Body.subscribe}
                        </p>
                        <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                          <div className="flex items-center justify-center rounded-full bg-[#1C2024] p-2">
                            <Icons.ArrowRightv2 className="h-4 w-4 text-[#D4FF00] transition-colors" />
                          </div>
                        </div>
                      </a>
                    </Button>
                  </div>

                  <ul className="flex w-full flex-col gap-4 p-6 text-[#565C61] text-medium text-sm">
                    <li>{t.Body.features.project}</li>
                    <li className="flex items-center gap-2">
                      {t.Body.features.funnels}
                      <span className="rounded-full bg-[#DDFC68] px-3 py-1 font-inter font-semibold text-[#1F2123] text-xs">
                        {t.Body.features.ilimited}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      {t.Body.features.pages}
                      <span className="rounded-full bg-[#DDFC68] px-3 py-1 font-inter font-semibold text-[#1F2123] text-xs">
                        {t.Body.features.ilimited}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      {t.Body.features.cloakers}
                      <span className="rounded-full bg-[#DDFC68] px-3 py-1 font-inter font-semibold text-[#1F2123] text-xs">
                        {t.Body.features.ilimited}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      {t.Body.features.products}
                      <span className="rounded-full bg-[#DDFC68] px-3 py-1 font-inter font-semibold text-[#1F2123] text-xs">
                        {t.Body.features.ilimited}
                      </span>
                    </li>
                    <li>{t.Body.features.templates}</li>
                    <li>{t.Body.features.shared}</li>
                    <li>{t.Body.features.leads}</li>
                    <li>{t.Body.features.email}</li>
                  </ul>
                </div>
              </div>
              <Button
                variant="ghost"
                className="min-w-[165px]"
                onClick={() => {
                  close()
                  navigate({ to: `/${orgSlug}/settings/profile/plans` })
                }}
              >
                {t.viewAllPlans}
              </Button>
            </>
          ) : (
            <Button
              variant="ghost"
              className="min-w-[165px]"
              onClick={() => {
                close()
              }}
            >
              {t.close}
            </Button>
          )}
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
