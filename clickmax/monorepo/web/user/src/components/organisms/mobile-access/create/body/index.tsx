import { Button } from '@clickmax/ui'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import QRCode from 'react-qr-code'
import Spinner from '@/components/atoms/spinner'
import useRouterHook from '@/hook/use-router'
import { temisRepository } from '@/repository/temis-repository'

export default function Body() {
  const navigate = useNavigate()
  const { orgSlug } = useRouterHook()
  const { t: translations } = useTranslation()
  const t = translations('ConnectApp.Create', { returnObjects: true })

  const { useGenerateMobileQRCode } = temisRepository
  const generateMobile = useGenerateMobileQRCode()

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex w-full flex-row gap-5 rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        <div className="flex w-[40%] flex-col gap-2">
          <p className="font-bold text-xl">{t.title}</p>
          <p className="text-xs">{t.subtitle}</p>
        </div>
        <div className="flex w-full flex-col gap-4">
          <div className="flex flex-row justify-between rounded-2xl bg-white px-10 py-6">
            <div className="flex flex-col gap-2">
              <p className="text-xl">{t.CardQrCode.title}</p>
              <p className="text-xs">1. {t.CardQrCode.step1}</p>
              <p className="text-xs">2. {t.CardQrCode.step2}</p>
              <p className="text-xs">3. {t.CardQrCode.step3}</p>
            </div>

            <div className="flex h-[188px] max-h-[188px] w-[195px] max-w-[195px] items-center justify-center rounded-2xl bg-white p-2 shadow-sm">
              {generateMobile.isPending && !generateMobile.data ? (
                <Spinner className="h-20 w-20 fill-[#D4FF00]" />
              ) : (
                <QRCode
                  size={188}
                  style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
                  value={generateMobile.data!}
                  viewBox="0 0 188 188"
                />
              )}
            </div>
          </div>
          <div className="flex flex-row-reverse">
            <Button
              variant="outlined"
              className="px-8"
              onClick={() =>
                void navigate({
                  to: `/${orgSlug}/settings/mobile-access/`,
                })
              }
            >
              {t.back}
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
