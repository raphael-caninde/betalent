import { BadgeIcon, Button } from '@clickmax/ui'
import { funnelTemplateData } from '@clickmax/ui-config'
import { ArrowRight } from '@phosphor-icons/react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import ElevioModal from '@/components/molecules/elevio-modal'
import { EmptyState } from '@/components/molecules/empty-state'
import useRouterHook from '@/hook/use-router'
import type { Funnel } from '@/services/funnels/funnels-contract'
import {
  useListFunnelsQuery,
  useListTemplateFunnelsQuery,
} from '@/services/funnels/use-funnels-querys'
import { useGetListInternalProductsQuery } from '@/services/products/use-products-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { openCreateFunnelModal, openExceededModal } from '@/store/modals/open-modals'
import { LoadingBody } from './loading'

export default function Template() {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Template', { returnObjects: true })
  const t2 = translations('Funnels.Templates', { returnObjects: true })
  const { projectSlug, orgSlug, templateId } = useRouterHook()
  const { data: dataTemplates, isPending: isPendingDataTemplates } = useListTemplateFunnelsQuery({
    page: 1,
    perPage: 1000,
    type: templateId,
  })
  const { data: dataProducts } = useGetListInternalProductsQuery()
  const { data: dataUser } = useUserQuery()
  const navigate = useNavigate()
  const dataTemplateFunnel = funnelTemplateData?.find((item) => item.id === templateId)

  const { data: dataFunnels } = useListFunnelsQuery({
    page: 1,
    perPage: 10,
    projectSlug,
  })

  const limitReached = dataUser?.access?.features?.funnels
    ? (dataFunnels?.data?.length ?? 0) >= dataUser?.access?.features?.funnels
    : false

  if (!dataTemplateFunnel) {
    return null
  }

  function handleUseTemplate({ template }: { template: Funnel }) {
    const premiumPlans = ['teams', 'business', 'enterprise']
    const hasAccessToPremium =
      template.category === 'premium' &&
      (premiumPlans.includes(dataUser?.access?.mainPlanType || '') || dataUser?.access?.legacy)
    const hasAccessToSpecial =
      template.category === 'special' &&
      template?.productIds?.length > 0 &&
      dataProducts?.find((product) => product.id === template?.productIds[0])?.id ===
        dataUser?.access?.productId

    if (dataUser?.access?.features?.plan_type === 'freemium') {
      void openExceededModal()
      return
    }

    if (hasAccessToPremium) {
      void navigate({
        to: '/plans',
      })
      return
    }

    if (hasAccessToSpecial) {
      window.location.href = 'https://bilhon.typeform.com/to/s7sj8Onf'
      return
    }

    void openCreateFunnelModal({ templateId: template.id })
  }

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex flex-col gap-8 rounded-2xl p-4 [background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2] sm:gap-3">
        <div className="flex w-full flex-col-reverse items-start justify-between gap-6 p-0 sm:p-4 sm:pr-0 xl:flex-row 2xl:items-start">
          <div className="flex w-full max-w-[435px] flex-col items-start gap-10">
            <div className="flex w-full flex-col gap-8">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 flex-col items-center justify-center rounded-[26px] bg-zinc-800">
                  <IconsAtoms.ClickMaxV2Sm className="size-5 [&_>_path]:fill-[#D9FF1F] first:[&_>_path]:fill-white" />
                </div>

                <span className="-tracking-[0.07px] font-medium text-black-base text-sm leading-[140%]">
                  {t.createdBy.replace('{name}', 'Clickmax')}
                </span>
              </div>

              <span className="font-manrope font-semibold text-[#363940] text-base leading-tight">
                {t.totalStep.replace('{count}', dataTemplateFunnel?.steps?.toString() || '0')}
              </span>

              <p className="font-manrope font-medium text-[#363940] text-[14px] leading-snug empty:hidden">
                {(dataTemplateFunnel &&
                  t2.Content[dataTemplateFunnel.id as keyof typeof t2.Content]?.description) ||
                  ''}
              </p>

              {/* TODO: Prices must be dymanic. Implement this in the future. */}
              {/* 
              <div className="flex flex-col gap-1">
                <p className="font-manrope font-medium text-sm text-template-gray-2 leading-snug line-through empty:hidden">
                  {t.off.replace('{price}', 'R$ 45')}
                </p>
                <h3 className="!leading-snug truncate font-manrope font-semibold text-base text-template-dark md:text-2xl">
                  Grátis
                </h3>
              </div>
              */}
            </div>

            <div className="h-px w-full bg-[#D7DDE6]" />

            <div className="flex flex-col gap-2">
              <span className="font-semibold text-[#262626] text-base leading-tight">
                {t.category}
              </span>
              <span className="font-medium text-[#344054] text-sm leading-tight">
                {t.FunnelTypes[dataTemplateFunnel?.id as keyof typeof t.FunnelTypes]}
              </span>
            </div>
          </div>

          <div className="flex w-full max-w-template-main flex-1 justify-end">
            <img
              src={dataTemplateFunnel?.imageUrl}
              width={1026}
              height={595}
              alt={t2.name.replace(
                '{name}',
                t2.Content[dataTemplateFunnel.id as keyof typeof t2.Content].title || '',
              )}
              className="h-auto w-full rounded-2xl object-cover object-top"
            />
          </div>
        </div>

        {isPendingDataTemplates ? (
          <LoadingBody />
        ) : (
          <div className="flex w-full flex-col gap-7 rounded-2xl bg-white p-4 sm:p-6">
            {(dataTemplates || [])?.length > 0 ? (
              <>
                <span className="font-bold font-plus-jakarta-sans text-base text-harder leading-tight sm:text-xl">
                  {t.sameStyleTemplatesTitle}
                </span>
                <div className="grid w-full 3xl:grid-cols-6 grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
                  {dataTemplates?.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        handleUseTemplate({ template: item })
                      }}
                      className="inline-flex cursor-pointer flex-col items-start justify-start overflow-hidden rounded-2xl bg-gradient-to-br from-10% from-white via-40% via-white to-[#D9FF1F]/10 shadow-[0px_1px_4px_0px_rgba(0,0,0,0.26),_0px_0px_0px_4px_rgba(0,0,0,0.06)] duration-300 hover:scale-[1.02]"
                    >
                      <div className="flex flex-1 flex-col gap-4 self-stretch px-4 py-3">
                        <div className="flex flex-1 items-center justify-between gap-4">
                          <span className="text-left font-inter font-semibold text-[#1F2123] text-base leading-relaxed sm:text-lg">
                            {item.name}
                          </span>

                          <div className="rounded-full bg-[#F7F7F7] p-1">
                            <IconsAtoms.Sparkle className="size-4" />
                          </div>

                          {dataUser?.access?.features?.plan_type === 'freemium' && (
                            <Tooltip message="Especial para assinantes. Faça upgrade para ter acesso completo.">
                              <Link
                                to={`/${orgSlug}/settings/profile/plans`}
                                onClick={(e) => {
                                  e.preventDefault()
                                }}
                              >
                                <BadgeIcon colorScheme="dark">
                                  <img src="/images/pro.png" alt="Ícone Pro" className="h-2 w-2" />
                                </BadgeIcon>
                              </Link>
                            </Tooltip>
                          )}
                        </div>
                      </div>

                      <div className="flex w-full justify-center px-3 pb-5">
                        <div className="relative h-48 w-full max-w-[250px] overflow-hidden rounded-2xl sm:h-52">
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-full w-full object-cover object-top"
                          />
                          <div className="absolute inset-0 h-full w-full bg-gradient-to-b from-[#000]/0 to-[#000]/5" />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <EmptyState title={t.noTemplates}>
                <Button
                  size="small"
                  onClick={() => {
                    if (limitReached) {
                      void openExceededModal({ type: 'funnels' })
                      return
                    }
                    void openCreateFunnelModal({})
                  }}
                  className="flex items-center gap-3"
                >
                  {t.create}

                  <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                    <div className="flex size-6 items-center justify-center rounded-full bg-pro-dark">
                      <ArrowRight className="h-3 w-3 text-pro-yellow transition-colors" />
                    </div>
                  </div>
                </Button>
              </EmptyState>
            )}
          </div>
        )}
      </div>

      <ElevioModal category="Funis" />
    </div>
  )
}
