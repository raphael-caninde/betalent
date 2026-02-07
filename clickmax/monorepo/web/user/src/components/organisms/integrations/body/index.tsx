import { Icons } from '@clickmax/ui'
import { webhookPlatforms, webhookPlatformsOutgoings } from '@clickmax/ui-config'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import Skeleton from '@/components/atoms/skeleton'
import Switch from '@/components/atoms/switch'
import Tooltip from '@/components/atoms/tooltip'
import ElevioModal from '@/components/molecules/elevio-modal'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import { useIntegrationsListAllQuery } from '@/services/integrations/use-integrations-query'
import { cn } from '@/shared/lib/classnames'
import {
  openIntegrationActiveModal,
  openIntegrationInactiveModal,
  openIntegrationsDeleteModal,
} from '@/store/modals/open-modals'
import { findCheckoutLogo } from '@/utils/find-checkout-logo'
import { parseArrayToNameAndValue } from '@/utils/parsers'
import NotFound from '../not-found'

export default function Body() {
  const { t: translations } = useTranslation()
  const w = translations('IntegrationEvents', { returnObjects: true })
  const t = translations('Integrations.Body', { returnObjects: true })
  const t2 = translations('Integrations.Header', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const plataformsIn = parseArrayToNameAndValue(Object.entries(webhookPlatforms))

  const plataformsOut = parseArrayToNameAndValue(Object.entries(webhookPlatformsOutgoings))

  const { data: listAll, isLoading } = useIntegrationsListAllQuery({
    page: 1,
    perPage: 100,
  })

  return (
    <>
      <div className="flex gap-1">
        <p className="max-w-[627px] font-inter text-base text-gray-800">{t2.subtitle}</p>
        <p className="max-w-[627px] font-bold font-inter text-base text-gray-800">
          {listAll?.data.webhooks.filter((item) => item.active).length} {t2.subtitle2}
        </p>
      </div>
      {isLoading ? (
        <Skeleton.Table className="mt-8 h-[600px] w-full max-w-[1436px] rounded-[4px]" />
      ) : listAll && listAll.data.webhooks.length > 0 ? (
        <div
          className="flex w-full flex-wrap gap-6 rounded-[14px] border-[1.5px] border-[var(--Colors-Slate-3,#F0F0F3)] p-8 shadow-[rgba(255,255,255,0.8)_0px_3px_0px_0px]"
          style={{
            background: `
            radial-gradient(64.36% 133.08% at 108.87% 119.41%, rgba(254, 255, 228, 0.16) 0%, rgba(212, 255, 0, 0) 100%), 
            radial-gradient(101.57% 103.02% at 89.39% 96.47%, rgba(254, 255, 228, 0.2) 0%, rgba(212, 255, 0, 0) 100%), 
            rgba(239, 241, 242, 0.6)
          `,
            backgroundBlendMode: 'plus-darker, plus-darker, normal',
          }}
        >
          {listAll.data.webhooks?.map((integration, index) => (
            <div
              key={integration.id}
              className="group/item flex w-full max-w-[408px] flex-col gap-10 rounded-2xl bg-white p-6 shadow-box-shadow transition-all duration-300 hover:ring-1 hover:ring-gray-200"
            >
              <div className="flex w-full items-center justify-between">
                <div className="flex items-center gap-4">
                  {findCheckoutLogo(integration.platform)}
                  <p className="font-semibold text-base text-black-base capitalize">
                    {integration.type === 'in'
                      ? plataformsIn?.find((obj) => obj.value === integration.platform)?.name
                      : plataformsOut?.find((obj) => obj.value === integration.platform)?.name}
                  </p>
                </div>
                <Icons.Delete
                  onClick={() => {
                    void openIntegrationsDeleteModal({
                      info: {
                        integrationId: integration.id,
                        type: integration.type,
                        name: integration.name,
                      },
                    })
                  }}
                  className="invisible cursor-pointer stroke-gray-500 transition-all duration-300 group-hover/item:visible group-hover/item:animate-fade-in"
                  width={24}
                  height={24}
                />
              </div>
              <div className="flex w-full flex-col gap-5">
                <p className="font-semibold text-black-base text-lg capitalize leading-none">
                  {integration.platform === 'circle' && <>Comunidade {'>'} </>}
                  {integration.name}
                </p>
                <div className="flex w-full items-center justify-between rounded-full bg-gray-100 px-4 py-3 font-medium text-[#03A0F0] text-xs leading-none">
                  <p className="max-w-[290px] truncate">{integration.url}</p>
                  <Tooltip message="Copiado" side="bottom" open={openTooltip[index] || false}>
                    <Icons.Copy
                      width={24}
                      height={24}
                      className="cursor-pointer stroke-[#03A0F0]"
                      onClick={() => handleTooltipCopy(integration.url, index)}
                    />
                  </Tooltip>
                </div>
              </div>
              <div className="flex w-full flex-col gap-5">
                <div className="flex w-full items-center justify-between">
                  <div className="flex w-full max-w-[150px] items-center justify-between">
                    <p className="font-medium text-gray-600 text-xs">{w.type}</p>
                    <p className="font-semibold text-black-base text-sm">
                      {integration.type === 'in' ? t.input : t.output}
                    </p>
                  </div>
                </div>
                <hr />
                <div className="flex w-full items-center justify-between">
                  <div className="flex w-full max-w-[150px] items-center justify-between">
                    <p className="font-medium text-gray-600 text-xs">{w.requests}</p>
                    <p className="font-semibold text-black-base text-sm">
                      {integration.requestCount}
                    </p>
                  </div>
                  <Link to={`/${orgSlug}/integrations/${integration.id}?type=${integration.type}`}>
                    <p className="font-semibold text-[#03A0F0] text-xs">{w.viewRequests}</p>
                  </Link>
                </div>
                <hr />
                <div className="flex w-full items-center justify-between">
                  <div className="flex w-full max-w-[150px] items-center justify-between">
                    <p className="font-medium text-gray-600 text-xs">Status</p>
                    <p
                      className={cn(
                        'font-semibold text-sm',
                        integration.active ? 'text-[#3A9020]' : 'text-red-400',
                      )}
                    >
                      {integration.active ? t.active : t.inactive}
                    </p>
                  </div>
                  <Switch
                    enabled={integration?.active}
                    onChange={() => {
                      if (integration.active) {
                        void openIntegrationInactiveModal({
                          info: {
                            id: integration.id,
                            type: integration.type,
                          },
                        })
                      } else {
                        void openIntegrationActiveModal({
                          info: {
                            id: integration.id,
                            type: integration.type,
                          },
                        })
                      }
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <NotFound />
      )}

      {listAll && listAll?.data.webhooks?.length > 0 && <ElevioModal category="Integrações" />}
    </>
  )
}
