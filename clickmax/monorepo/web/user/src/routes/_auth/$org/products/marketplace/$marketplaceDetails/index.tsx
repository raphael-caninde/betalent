import { Button, Skeleton } from '@clickmax/ui'
import { createFileRoute, Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import LayoutContainer from '@/components/molecules/layout-container'
import { useCreateProjectAffiliationMutation } from '@/services/affiliates/use-affiliates-mutation'
import { useMarketplaceDetailsQuery } from '@/services/affiliates/use-affiliates-query'
import { appToast } from '@/shared/ui/toast'
import { openRequestMembershipDrawer } from '@/store/drawers/open-drawers'
import { openApprovalAffiliationModal } from '@/store/modals/open-modals'
import { formatCurrency } from '@/utils/format-currency'

export const Route = createFileRoute('/_auth/$org/products/marketplace/$marketplaceDetails/')({
  component: MarketplaceDetails,
})

function MarketplaceDetails() {
  const { t: translations } = useTranslation()
  const t = translations('RegisterAffiliate', { returnObjects: true })

  const { marketplaceDetails } = Route.useParams()

  const { data: marketplaceDetailsData, isLoading } = useMarketplaceDetailsQuery({
    id: marketplaceDetails,
  })

  const { mutateAsync: createProjectAffiliation } = useCreateProjectAffiliationMutation()

  const onSubmit = async () => {
    if (marketplaceDetailsData?.project?.isManualApproval) {
      void openRequestMembershipDrawer({
        id: marketplaceDetailsData?.project?.id,
        name: marketplaceDetailsData?.project?.name,
      })
      return
    }

    await createProjectAffiliation(
      {
        projectId: marketplaceDetails,
      },
      {
        onSuccess: () => {
          void openApprovalAffiliationModal()
          return
        },
        onError(error) {
          if (
            error?.message.includes('Affiliation request') ||
            error?.message.includes('Pending/approved')
          ) {
            appToast.error({
              title: 'Opps',
              description: t.requestAlreadyExists,
            })
          }
        },
      },
    )
  }

  const buyUrl = `${import.meta.env.VITE_PAYMENTS_BASE_URL}/${
    marketplaceDetailsData?.mainOffer?.hash
  }`

  if (isLoading) {
    return <Skeleton className="mt-8 h-[600px] w-full max-w-[1436px] rounded-[4px]" />
  }

  return (
    <LayoutContainer title={marketplaceDetailsData?.project?.name}>
      <div className="flex w-full flex-col items-center gap-10 pt-10">
        <div className="flex w-full justify-center gap-12">
          <div className="flex w-full max-w-[456px] flex-col justify-start gap-14">
            <div className="flex h-[480px] w-full items-center justify-center rounded-2xl bg-black-charcoal">
              <img
                src={
                  marketplaceDetailsData?.project?.thumbnail
                    ? marketplaceDetailsData.project.thumbnail
                    : '/images/marketplace/clickmax.png'
                }
                alt=""
                className="h-[480px] w-[456px]"
              />
            </div>

            <div className="flex max-w-[415px] flex-col gap-8">
              <p className="font-semibold text-gray-900 text-sm">{t.about}</p>

              <div className="flex w-full flex-col gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={
                      marketplaceDetailsData?.owner?.imageUrl
                        ? marketplaceDetailsData.owner.imageUrl
                        : '/images/marketplace/profile.png'
                    }
                    alt=""
                    className="h-10 w-10 rounded-full"
                  />
                  <p className="font-semibold text-black-base text-lg">
                    {marketplaceDetailsData?.owner?.name}
                  </p>
                </div>
                <p className="font-medium text-gray-600 text-sm">
                  {marketplaceDetailsData?.owner?.about}
                </p>
              </div>
            </div>
          </div>

          <div className="cm-box flex w-full max-w-[585px] flex-col gap-10">
            {marketplaceDetailsData?.tags && marketplaceDetailsData?.tags.length > 0 && (
              <div className="flex gap-2">
                {marketplaceDetailsData?.tags.map((tag) => (
                  <span key={tag} className="max-w-max rounded-full bg-[#B3FF53] p-2 uppercase">
                    <p className="font-semibold text-[9px] text-primary-800">{tag}</p>
                  </span>
                ))}
              </div>
            )}

            <div>
              <p className="font-medium text-gray-900 text-sm">{t.projectName}</p>
              <p className="font-semibold text-[32px] text-gray-900">
                {marketplaceDetailsData?.project?.name}
              </p>
            </div>

            <div className="flex w-full gap-16">
              <div className="flex flex-col gap-4">
                <p className="font-semibold text-gray-900 text-sm">{t.value}</p>
                <p className="font-semibold text-2xl text-black-base">
                  {marketplaceDetailsData?.mainOffer?.price &&
                    formatCurrency(marketplaceDetailsData.mainOffer.price / 100)}
                </p>
              </div>
              <div className="flex flex-col gap-4">
                <p className="font-semibold text-gray-900 text-sm">{t.commission}</p>
                <p className="flex items-center gap-2 font-semibold text-2xl text-[#009F23]">
                  {t.until} {marketplaceDetailsData?.mainOffer?.commission}%
                  <span className="font-semibold text-gray-900 text-sm"> {t.perSale}</span>
                </p>
              </div>
            </div>

            {marketplaceDetailsData?.otherOffers &&
              marketplaceDetailsData?.otherOffers?.length > 0 && (
                <div className="w-full rounded-lg bg-gray-100 p-6">
                  <div className="flex items-center gap-2 pb-10">
                    <p className="font-semibold text-gray-500 text-sm">{t.commissionTitle}</p>
                  </div>
                  <div className="flex w-full flex-col gap-8">
                    {marketplaceDetailsData?.otherOffers.map((offer) => (
                      <div key={offer.id} className="flex w-full items-center gap-4">
                        <div className="flex min-w-[110px] flex-col gap-2">
                          <p className="font-semibold text-gray-500 text-xs uppercase">
                            {t.Types[offer?.type]}
                          </p>
                          <p className="font-medium text-black-base text-xs capitalize">
                            {offer?.name}
                          </p>
                        </div>
                        <div className="flex min-w-[110px] flex-col gap-2">
                          <p className="font-semibold text-gray-500 text-xs uppercase">
                            {t.values}
                          </p>
                          <p className="font-medium text-black-base text-xs">
                            {formatCurrency(offer.price / 100)}
                          </p>
                        </div>
                        <div className="flex min-w-[110px] flex-col gap-2">
                          <p className="font-semibold text-gray-500 text-xs uppercase">
                            {t.commissions}
                          </p>
                          <p className="font-medium text-black-base text-xs">
                            {offer?.commission}%
                          </p>
                        </div>
                        <div className="flex min-w-[110px] flex-col gap-2">
                          <p className="font-semibold text-gray-500 text-xs uppercase">
                            {t.receive}
                          </p>
                          <p className="font-medium text-[#009F23] text-xs">
                            {formatCurrency((offer?.price * offer?.commission) / 100 / 100)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            <div className="m-auto flex flex-col gap-4">
              <Button
                className="flex min-w-[289px] justify-center"
                onClick={() => void onSubmit()}
                disabled={isLoading}
                isLoading={isLoading}
              >
                {t.affiliate}
              </Button>
              <Link to={buyUrl} target="_blank">
                <Button className="min-w-[289px]" variant="outlined">
                  {t.buy}
                </Button>
              </Link>
            </div>

            <div className="flex w-full flex-col gap-10">
              <div className="flex flex-col gap-4">
                <p className="font-semibold text-gray-900 text-sm">{t.products}</p>

                <div className="w-full rounded-2xl bg-[#F8F9FA] p-8 px-14">
                  <ul className="flex list-disc flex-col gap-4">
                    {(marketplaceDetailsData?.mainOffer || marketplaceDetailsData?.otherOffers) &&
                      [
                        marketplaceDetailsData?.mainOffer,
                        ...(marketplaceDetailsData?.otherOffers ?? []),
                      ].map((offer) => (
                        <li
                          key={offer?.name}
                          className="font-semibold text-gray-500 text-sm capitalize"
                        >
                          {offer?.name}
                        </li>
                      ))}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <p className="font-semibold text-gray-900 text-sm">{t.projects}</p>

                <div className="w-full rounded-2xl bg-[#F8F9FA] p-8 px-14">
                  <ul className="flex list-disc flex-col gap-4">
                    {marketplaceDetailsData?.project?.content &&
                      Object.entries(marketplaceDetailsData.project.content).map(
                        ([key, value]) =>
                          value && (
                            <li
                              key={key}
                              className="font-semibold text-gray-500 text-sm capitalize"
                            >
                              {t.Contents[key as keyof typeof t.Contents]}
                            </li>
                          ),
                      )}
                  </ul>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <p className="font-semibold text-gray-900 text-sm">{t.aboutProject}</p>

                <div className="w-full rounded-2xl bg-[#F8F9FA] p-8">
                  <p className="font-medium text-black-base text-sm">
                    {marketplaceDetailsData?.project?.description}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex w-full flex-col items-center justify-center gap-4">
              <Button
                className="flex min-w-[390px] justify-center"
                onClick={() => void onSubmit()}
                disabled={isLoading}
                isLoading={isLoading}
              >
                {t.affiliate}
              </Button>
              <p className="max-w-[390px] text-center font-medium text-black-base text-xs">
                {t.description}
              </p>
            </div>
          </div>
        </div>
      </div>
    </LayoutContainer>
  )
}
