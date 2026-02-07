import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'
import { openPrivacyModal, openSupportModal, openTermsModal } from '@/store/modals/open-modals'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

interface FooterProps {
  className?: string
}

export default function Footer({ className }: FooterProps) {
  const { t: translations } = useTranslation()
  const t = translations('Auth.Footer', { returnObjects: true })
  const t2 = translations('Components.Copyright', { returnObjects: true })

  const year = new Date().getFullYear()

  const buttonStyles = 'font-inter font-normal text-[#8B8D98] text-xs sm:text-sm leading-tight'

  return (
    <div
      className={cn(
        'z-10 mt-6 flex flex-col flex-wrap items-center gap-4 p-5 sm:mt-10 sm:flex-row sm:gap-8',
        className,
      )}
    >
      <div className="order-1 flex w-full flex-col items-center justify-center gap-4 sw:gap-2 sm:w-auto sm:flex-row">
        <Icons.ClickMaxV2Sm />
        <p className="text-center font-inter font-medium text-[#60646C] text-xs leading-tight sm:text-left sm:text-sm">
          Copyright © {year} - {t2.title}
        </p>
      </div>

      <div className="order-2 hidden h-[12px] w-[2px] bg-[#E0E1E6] sm:block" />

      <p className={cn(buttonStyles, 'order-5 sm:order-3')}>{import.meta.env.VITE_BUILD_ID}</p>

      <div className="order-4 hidden h-[12px] w-[2px] bg-[#E0E1E6] sm:block" />

      <div className="order-3 flex flex-row flex-wrap items-center justify-center gap-2 sm:order-5 sm:gap-8">
        <a
          href={`https://status.${import.meta.env.VITE_CLICKMAX_DOMAIN}`}
          target="_blank"
          className={buttonStyles}
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'Status Page - Open modal support',
              event_category: 'auth',
            })
          }}
          rel="noreferrer"
        >
          {t.status}
        </a>

        <button
          type="button"
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'CTA Suporte - Open modal support',
              event_category: 'auth',
            })
            void openSupportModal()
          }}
          className={buttonStyles}
        >
          {t.support}
        </button>

        <button
          type="button"
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'CTA Termos de uso - Open modal terms',
              event_category: 'auth',
            })
            void openTermsModal()
          }}
          className={buttonStyles}
        >
          {t.termsOfAgreement}
        </button>

        <button
          type="button"
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'CTA Política de Privacidade - Open modal privacy',
              event_category: 'auth',
            })
            void openPrivacyModal()
          }}
          className={buttonStyles}
        >
          {t.privacyPolicy}
        </button>

        {/* <button
          type="button"
          onClick={() => {
            const cookieYes = document.querySelector('.cky-btn-revisit') as HTMLElement

            if (cookieYes) {
              cookieYes.click()
            }
          }}
          className={buttonStyles}
        >
          {t.cookiePolicy}
        </button> */}
      </div>
    </div>
  )
}
