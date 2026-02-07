import { Button } from '@clickmax/ui'
import { createFileRoute } from '@tanstack/react-router'
import { Trans, useTranslation } from 'react-i18next'
import { addonsTypes } from '@/constants/addons-types'
import { hermesRepository } from '@/repository/hermes-repository'
import { useUserQuery } from '@/services/user/use-user-query'
import { appToast } from '@/shared/ui/toast'
import { formatCurrency } from '@/utils/format-currency'

export const Route = createFileRoute('/_auth/$org/settings/_profile-layout/profile/packages/')({
  component: Packages,
})

function Packages() {
  const { t: translations } = useTranslation()
  const { t: tPackages } = useTranslation(undefined, { keyPrefix: 'Profile.Packages' })
  const t = translations('Profile.Packages', { returnObjects: true })

  const tBusiness = translations('ConfigWhatsApp.Body.NoInstanceAvailableBusinessModal', {
    returnObjects: true,
  })

  const { useRegisterWhatsappBusinessPlan, useListPrivateWhatsAppInstance } = hermesRepository
  const { mutateAsync, isPending } = useRegisterWhatsappBusinessPlan()
  const { data: user } = useUserQuery()

  const { data: listPrivate, refetch } = useListPrivateWhatsAppInstance()

  const isBusiness = user?.access?.mainPlanType === 'business'

  async function handleActivate() {
    try {
      await mutateAsync()
      appToast.success({
        title: tBusiness.Toast.Success.title,
        description: '',
      })
      await refetch()
    } catch (error: any) {
      appToast.error({
        title: tBusiness.Toast.Error.title,
        description: error.message,
      })
    }
  }

  return (
    <div className="flex w-full flex-col gap-6 rounded-2xl border border-gray-200 bg-[#FFFFFFCC] p-8">
      {isBusiness && listPrivate?.length && (
        <div className="flex w-full flex-row gap-6 rounded-2xl border border-[#00000014] bg-[#FAFAFA] p-4">
          <div className="flex h-[72px] w-full max-w-[89px] flex-col items-center justify-between rounded-md bg-gray-100 p-2">
            <img src={'/images/profile/WhatsApp.png'} alt="" />
            <p className="font-semibold text-[8px] text-black-base">Whatsapp</p>
          </div>

          <div className="flex flex-col">
            <p className="font-bold text-lg text-slate-12">{tBusiness.title}</p>
            <p className="font-normal text-[#3A3D41] text-sm">{t.businessActiveFree}</p>
          </div>
        </div>
      )}

      <div className="flex flex-col">
        <p className="min-w-fit font-bold text-2xl text-slate-12">{t.title}</p>
        <p className="min-w-fit font-bold text-slate-9 text-sm">
          {listPrivate?.length ? (
            <Trans
              t={tPackages}
              i18nKey="hasOnePackage"
              values={{
                count: listPrivate?.length ?? 0,
              }}
            />
          ) : (
            t.hasNoPackage
          )}
        </p>
      </div>

      <div className="flex w-full gap-5">
        {isBusiness && !listPrivate?.length && (
          <div className="flex min-h-[354px] w-full max-w-[372px] flex-col justify-between rounded-3xl border border-[#00000014] bg-[#FAFAFA] p-8">
            <div className="flex flex-col gap-6">
              <div className="flex min-h-[72px] w-full max-w-[89px] flex-col items-center justify-between rounded-md bg-gray-100 p-2">
                <img src={'/images/profile/WhatsApp.png'} alt="" />
                <p className="font-semibold text-[8px] text-black-base">Whatsapp</p>
              </div>
              <div className="flex flex-col gap-6">
                <p className="font-bold text-slate-12 text-xl">{tBusiness.title}</p>
                <p className="font-normal text-[#3A3D41] text-sm">{tBusiness.description}</p>
              </div>
            </div>

            <div className="pt- flex w-full flex-col gap-4">
              <hr />
              <div className="flex w-full flex-row-reverse">
                <Button onClick={handleActivate} isLoading={isPending}>
                  {t.enable}
                </Button>
              </div>
            </div>
          </div>
        )}

        {isBusiness && listPrivate && listPrivate.length > 1 && (
          <div className="flex min-h-[354px] w-full max-w-[372px] flex-col justify-between rounded-3xl border border-[#00000014] bg-[#FAFAFA] p-8">
            <div className="flex flex-col gap-6">
              <div className="flex min-h-[72px] w-full max-w-[89px] flex-col items-center justify-between rounded-md bg-gray-100 p-2">
                <img src={'/images/profile/WhatsApp.png'} alt="" />
                <p className="font-semibold text-[8px] text-black-base">Whatsapp</p>
              </div>
              <div className="flex flex-col gap-6">
                <p className="font-bold text-slate-12 text-xl">{tBusiness.title}</p>
                <p className="font-normal text-[#3A3D41] text-sm">
                  <Trans
                    t={tPackages}
                    i18nKey="businessActivePaid"
                    values={{
                      count: (listPrivate?.length ?? 0) - 1,
                    }}
                  />
                </p>
              </div>
            </div>
          </div>
        )}

        {!isBusiness && Boolean(listPrivate?.length) && (
          <div className="flex min-h-[354px] w-full max-w-[372px] flex-col justify-between rounded-3xl border border-[#00000014] bg-[#FAFAFA] p-8">
            <div className="flex flex-col gap-6">
              <div className="flex min-h-[72px] w-full max-w-[89px] flex-col items-center justify-between rounded-md bg-gray-100 p-2">
                <img src={'/images/profile/WhatsApp.png'} alt="" />
                <p className="font-semibold text-[8px] text-black-base">Whatsapp</p>
              </div>
              <div className="flex flex-col gap-6">
                <p className="font-normal text-[#3A3D41] text-sm">
                  <Trans
                    t={tPackages}
                    i18nKey="noPlanBusiness"
                    values={{
                      count: listPrivate?.length ?? 0,
                    }}
                  />
                </p>
              </div>
            </div>
          </div>
        )}

        {addonsTypes.map((addon) => (
          <div
            key={addon.id}
            className="flex min-h-[354px] w-full max-w-[372px] flex-col justify-between rounded-3xl border border-[#00000014] bg-[#FAFAFA] p-8"
          >
            <div className="flex flex-col gap-6">
              <div className="flex min-h-[72px] w-full max-w-[89px] flex-col items-center justify-between rounded-md bg-gray-100 p-2">
                <img src={`/images/profile/${addon.name}.png`} alt="" />
                <p className="font-semibold text-[8px] text-black-base">{addon.name}</p>
              </div>
              <div className="flex flex-col gap-6">
                <p className="font-bold text-slate-12 text-xl">
                  {t.addonTitle} {addon.name}
                </p>
                <p className="font-normal text-[#3A3D41] text-sm">
                  {t[addon.type as keyof typeof t]}
                </p>
              </div>
            </div>

            <div className="pt- flex w-full flex-col gap-4">
              <hr />
              <div className="flex w-full items-center justify-between">
                <p className="font-normal text-[#697077] text-lg">
                  {formatCurrency(addon.value / 100 || 0)}/{t.month}
                </p>
                <a
                  href={`${import.meta.env.VITE_PAYMENTS_BASE_URL}/${addon.hash}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Button>{t.buy}</Button>
                </a>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
