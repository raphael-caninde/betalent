import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { AlertV2 } from '@/shared/ui/icons'

export const AccountAlert = () => {
  const { t: translations } = useTranslation()
  const t = translations('Wallet.AccountAlert', {
    returnObjects: true,
  })

  const { orgSlug } = useRouterHook()

  return (
    <div className="alert-banner mx-auto flex w-full items-center justify-between gap-4 rounded-2xl px-4 py-3">
      <div className="flex items-center gap-2">
        <AlertV2 className="min-w-[24px] text-[#FEA400]" width={24} height={24} />
        <p className="font-inter font-normal text-[#3A3D41] text-sm">
          {t.message}{' '}
          <Link
            to={`/${orgSlug}/sales/seller`}
            rel="noreferrer"
            className="font-bold font-inter text-[#3A3D41] text-sm underline"
          >
            {t.link}
          </Link>
        </p>
      </div>
    </div>
  )
}
