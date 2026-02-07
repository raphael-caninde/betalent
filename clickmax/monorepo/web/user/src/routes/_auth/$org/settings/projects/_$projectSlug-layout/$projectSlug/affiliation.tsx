import type {
  CreateOrUpdateConfigBody,
  GetCloakersForSelectionBody,
} from '@clickmax/affiliates-sdk'
import { Button, EmptyBox, Input, SectionBox, TextArea } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute } from '@tanstack/react-router'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import type { statusColors } from '@/components/atoms/status-badge'
import StatusBadge from '@/components/atoms/status-badge'
import Switch from '@/components/atoms/switch'
import FileDrop from '@/components/molecules/file-drop'
import ProductCard from '@/components/molecules/product-card'
import useRouterHook from '@/hook/use-router'
import AffiliateSchema from '@/schemas/affiliate'
import {
  useCreateOrUpdateConfigMutation,
  useSaveThumbnailUrlMutation,
  useUploadConfigThumbnailMutation,
} from '@/services/affiliates/use-affiliates-mutation'
import {
  useGetAssetsForSelectionQuery,
  useGetCloakersForSelectionQuery,
  useGetConfigQuery,
  useGetFunnelsForSelectionQuery,
  useGetPagesForSelectionQuery,
} from '@/services/affiliates/use-affiliates-query'
import { useSignedUrlMutation } from '@/services/products/use-products-mutation'
import { useProductsQuery } from '@/services/products/use-products-query'
import { appToast } from '@/shared/ui/toast'
import {
  openCreateProductDrawer,
  openSelectAssetsDrawer,
  openSelectCloakersDrawer,
  openSelectFunnelsDrawer,
  openSelectPagesDrawer,
} from '@/store/drawers/open-drawers'
import {
  affiliationSettingsActions,
  affiliationSettingsStore,
} from '@/store/ducks/affiliation-settings'
import {
  openInactiveAffiliationModal,
  openRequestModerationModal,
} from '@/store/modals/open-modals'

export const Route = createFileRoute(
  '/_auth/$org/settings/projects/_$projectSlug-layout/$projectSlug/affiliation',
)({
  component: RouteComponent,
})

function RouteComponent() {
  const { t: translations } = useTranslation()
  const t = translations('AffiliatesSettings.Body', { returnObjects: true })
  const t2 = translations('AffiliatesSettings.Empty', { returnObjects: true })

  const { selected } = useSnapshot(affiliationSettingsStore)
  const { projectId } = useRouterHook()

  useEffect(() => {
    affiliationSettingsActions.resetSelected()
  }, [projectId])

  const { data } = useProductsQuery({
    projectId,
  })
  const { data: config } = useGetConfigQuery(projectId)
  const { data: pages } = useGetPagesForSelectionQuery(projectId)
  const { data: assets } = useGetAssetsForSelectionQuery(projectId)
  const { data: funnels } = useGetFunnelsForSelectionQuery(projectId)
  const { data: cloakers } = useGetCloakersForSelectionQuery(
    projectId,
    config?.config?.pages as GetCloakersForSelectionBody,
  )

  const { mutateAsync: signedUrl } = useSignedUrlMutation()
  const { mutateAsync: saveThumbnailUrl } = useSaveThumbnailUrlMutation()
  const { mutateAsync: createOrUpdateConfig } = useCreateOrUpdateConfigMutation()
  const { mutateAsync: uploadConfigThumbnail } = useUploadConfigThumbnailMutation()

  const [isProvideSalesStructure, setIsProvideSalesStructure] = useState(false)

  const [selectedOffers, setSelectedOffers] = useState<
    {
      offerId: string
      commission: number
    }[]
  >([])

  const keys = ['funnels', 'pages', 'cloakers', 'assets'] as const

  useEffect(() => {
    if (!config?.config) return

    let hasAnyData = false

    for (const key of keys) {
      const data = config.config[key]
      if (Array.isArray(data) && data.length) {
        affiliationSettingsActions.addManySelected(key, data)
        hasAnyData = true
      }
    }

    if (hasAnyData) {
      setIsProvideSalesStructure(true)
    }
  }, [config?.config])

  const products = useMemo(() => {
    return data
  }, [data])

  const newProducts = products?.map((product) => ({
    ...product,
    offers: product.offers?.find((offer) => offer.isMain),
  }))

  useEffect(() => {
    if ((selectedOffers && selectedOffers.length > 0) || (newProducts && newProducts?.length > 0)) {
      const offersAlreadySet = selectedOffers?.map((offer) => offer?.offerId) || []

      const offersMaped = newProducts
        ?.filter((product) => product?.offers?.id && !offersAlreadySet.includes(product.offers.id))
        ?.map((product) => ({
          offerId: product?.offers?.id,
          commission:
            config?.config?.offers.find((o) => o.offerId === product?.offers?.id)?.commission || 10,
        }))

      if (offersMaped && offersMaped?.length > 0) {
        setSelectedOffers([
          ...selectedOffers,
          ...(offersMaped.filter((offer) => offer.offerId !== undefined) as {
            offerId: string
            commission: number
          }[]),
        ])
      }
    }
  }, [newProducts, selectedOffers])

  const uploadImage = async (files: File[]) => {
    const file = files[0]

    if (!file) return

    await uploadConfigThumbnail(
      { id: config?.id ?? '', file: { ...file, mimetype: file.type } },
      {
        onSuccess: (res: { signedUrl: string; finalUrl: string }) => {
          void signedUrl(
            {
              signedUrl: res.signedUrl,
              payload: {
                method: 'PUT',
                body: file,
              },
            },
            {
              onSuccess: () => {
                if (config?.id) {
                  void saveThumbnailUrl({
                    id: config.id,
                    saveThumbnailUrlBody: { finalUrl: res.finalUrl },
                  })
                }
                appToast.success({
                  title: t.Toast.title2,
                  description: t.Toast.description2,
                })
              },
            },
          )
        },
      },
    )
  }

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(AffiliateSchema.create),
    mode: 'all',
    values: config,
  })

  const onSubmit = handleSubmit(async (data) => {
    const formattedData: CreateOrUpdateConfigBody = {
      ...data,
      config: {
        funnels: [...selected.funnels],
        pages: [...selected.pages],
        cloakers: [...selected.cloakers],
        assets: [...selected.assets],
        flows: [...selected.flows],
        offers: selectedOffers || [],
      },
      mainOffer: selectedOffers && selectedOffers?.length > 0 ? selectedOffers[0]?.offerId : '',
      projectId,
    }
    await createOrUpdateConfig(formattedData, {
      onSuccess: () => {
        if (data?.isOnMarketplace) {
          void openRequestModerationModal()
          return
        }

        appToast.success({
          title: t.Toast.titleSuccess,
          description: t.Toast.descriptionSuccess,
        })
      },
    })
  })

  const handleCommissionChange = useCallback((offerId: string, newValue: number) => {
    setSelectedOffers((prev) =>
      prev?.map((offer) =>
        offer.offerId === offerId ? { ...offer, commission: newValue } : offer,
      ),
    )
  }, [])

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit(e)
      }}
      className="flex h-auto max-h-fit w-full flex-col items-end gap-6 rounded-lg bg-[#EFF1F2] p-4"
    >
      {!products?.length ? (
        <div className="mt-10 flex w-full flex-col content-center items-center gap-1">
          <EmptyBox.Box
            title={<p className="font-semibold text-base-black text-lg">{t2.title}</p>}
            className="mt-5"
            subtitle={
              <span className="flex max-w-[562px]">
                <p className="font-medium text-gray-500 text-sm">{t2.subTitle}</p>
              </span>
            }
            button={
              <Button
                size="large"
                className="min-w-[150px]"
                onClick={() => void openCreateProductDrawer({})}
              >
                <p>{t2.button}</p>
              </Button>
            }
          />
        </div>
      ) : (
        <SectionBox.Assembled title={t.enabledAffiliate} subtitle={t.enabledAffiliateSub}>
          <div className="flex h-full w-full items-center justify-between">
            {config?.isActive && (
              <div className="flex flex-col gap-4">
                <p className="font-semibold text-black-base text-lg">{t.statusTitle}</p>
                <StatusBadge status={config?.status as keyof typeof statusColors}>
                  {t.status[config?.status as keyof typeof t.status]}
                </StatusBadge>
              </div>
            )}

            <Switch
              enabled={watch('isActive')}
              onChange={(e) => {
                if (!e && config?.isActive) {
                  void openInactiveAffiliationModal()
                  return
                }

                setValue('isActive', e)
              }}
              className="my-auto ml-auto"
            />
          </div>
        </SectionBox.Assembled>
      )}

      {watch('isActive') && !!products?.length && (
        <>
          <SectionBox.Assembled title={t.commissionDefault} subtitle={t.commissionDefaultSub}>
            <div className="flex flex-col gap-10">
              {newProducts &&
                newProducts.length > 0 &&
                newProducts?.map((product) => (
                  <ProductCard
                    key={product?.id}
                    productValue={product?.offers?.originalPrice}
                    comissionValue={
                      selectedOffers?.find((offer) => offer?.offerId === product?.offers?.id)
                        ?.commission || 10
                    }
                    productName={product?.name}
                    onCommissionChange={(value) => {
                      if (product?.offers?.id) handleCommissionChange(product?.offers?.id, value)
                    }}
                  />
                ))}
            </div>
          </SectionBox.Assembled>
          <SectionBox.Assembled title={t.disclosureStructure} subtitle={t.disclosureStructureSub}>
            <div className="flex w-full max-w-[685px] flex-col gap-10">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-black-base text-lg">{t.allowSellsStructure}</p>
                <Switch
                  enabled={isProvideSalesStructure}
                  onChange={(e) => setIsProvideSalesStructure(e)}
                />
              </div>

              <div className="flex flex-col gap-10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <p className="font-semibold text-gray-900 text-lg">{t.funnels}</p>
                    {!!selected.funnels?.length && (
                      <p className="rounded-full bg-[#B3FF53] p-1 px-2 font-medium text-base-black text-sm">
                        {selected.funnels.length} {t.selectedM}
                      </p>
                    )}

                    {(funnels?.funnels?.length === 0 || !funnels?.funnels) && (
                      <p className="rounded-full bg-gray-100 p-1 px-3 font-medium text-base-black text-sm">
                        {t.noneM} {t.funnels}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="outlined"
                    type="button"
                    className="min-w-[252px]"
                    disabled={
                      !isProvideSalesStructure ||
                      funnels?.funnels?.length === 0 ||
                      !funnels?.funnels
                    }
                    onClick={() => openSelectFunnelsDrawer()}
                  >
                    {t.select} {t.funnels}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <p className="font-semibold text-gray-900 text-lg">{t.pages}</p>

                    {!!selected.pages?.length && (
                      <p className="rounded-full bg-[#B3FF53] p-1 px-2 font-medium text-base-black text-sm">
                        {selected.pages.length} {t.selectedValues}
                      </p>
                    )}

                    {(pages?.pages?.length === 0 || !pages?.pages) && (
                      <p className="rounded-full bg-gray-100 p-1 px-3 font-medium text-base-black text-sm">
                        {t.none} {t.pages}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="outlined"
                    type="button"
                    className="min-w-[252px]"
                    disabled={
                      !isProvideSalesStructure || pages?.pages?.length === 0 || !pages?.pages
                    }
                    onClick={() => openSelectPagesDrawer()}
                  >
                    {t.select} {t.pages}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <p className="font-semibold text-gray-900 text-lg">{t.cloakers}</p>
                    {!!selected.cloakers?.length && (
                      <p className="rounded-full bg-[#B3FF53] p-1 px-2 font-medium text-base-black text-sm">
                        {selected.cloakers.length} {t.selectedM}
                      </p>
                    )}

                    {(cloakers?.cloakers.length === 0 || !cloakers?.cloakers) && (
                      <p className="rounded-full bg-gray-100 p-1 px-3 font-medium text-base-black text-sm">
                        {t.noneM} {t.cloakers}{' '}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="outlined"
                    type="button"
                    className="min-w-[252px]"
                    disabled={
                      !cloakers?.cloakers ||
                      cloakers.cloakers?.length === 0 ||
                      !isProvideSalesStructure
                    }
                    onClick={() => openSelectCloakersDrawer()}
                  >
                    {t.select} {t.cloakers}
                  </Button>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-5">
                    <p className="font-semibold text-gray-900 text-lg">{t.publicityMaterials}</p>

                    {selected.assets && selected.assets?.length > 0 && (
                      <p className="rounded-full bg-[#B3FF53] p-1 px-2 font-medium text-base-black text-sm">
                        {selected.assets.length} {t.selectedValues}
                      </p>
                    )}

                    {(!assets?.assets || assets?.assets.length === 0) && (
                      <p className="rounded-full bg-gray-100 p-1 px-3 font-medium text-base-black text-sm">
                        {t.none2} {t.publicityMaterial}
                      </p>
                    )}
                  </div>
                  <Button
                    variant="outlined"
                    type="button"
                    className="min-w-[252px]"
                    disabled={!isProvideSalesStructure}
                    onClick={() => openSelectAssetsDrawer()}
                  >
                    {t.publicityMaterials}
                  </Button>
                </div>
              </div>
            </div>
          </SectionBox.Assembled>
          <SectionBox.Assembled title={t.affiliatesDefition} subtitle={t.affiliatesDefitionSub}>
            <div className="flex w-full max-w-[685px] flex-col gap-10">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-black-base text-lg">{t.approveeAffiliates}</p>
                <Switch
                  enabled={watch('isManualApproval')}
                  onChange={(e) => setValue('isManualApproval', e)}
                />
              </div>

              <div className="flex flex-col gap-5">
                <p className="font-semibold text-black-base text-lg">{t.emailSupport}</p>
                <Input.Field
                  id="email"
                  value={watch('supportEmail')}
                  placeholder="emailusuario@clickmax.com.br"
                  onChange={(e) => setValue('supportEmail', e.target.value)}
                  error={!!errors?.supportEmail}
                />
              </div>
            </div>
          </SectionBox.Assembled>
          <SectionBox.Assembled title={t.affiliatesDefition} subtitle={t.affiliatesDefitionSub}>
            <div className="w-full max-w-[685px]">
              {config?.id && (
                <div className="flex flex-col gap-5 border-gray-100 border-b-2 pb-10">
                  <p className="font-semibold text-gray-900 text-lg">{t.projectImage}</p>

                  <FileDrop
                    fileDropConfig={{
                      onDrop: (e) => uploadImage(e),
                      accept: { 'image/*': ['.png', '.jpg'] },
                    }}
                  >
                    <div className="relative flex h-36 w-full flex-col items-center justify-center rounded-2xl bg-[#F8F9FA] transition-all">
                      {config?.thumbnail && config?.thumbnail !== '' ? (
                        <>
                          <div
                            className={`absolute h-full w-full rounded-lg bg-[#2c2c2caa] opacity-${0} transition-opacity`}
                          >
                            <div className="flex h-full items-center justify-center">
                              <Button className="bg-white text-heading">{t.replaceImage}</Button>
                            </div>
                          </div>
                          <div className="h-full w-full">
                            <img
                              src={`${config.thumbnail}?${Date.now()}`}
                              alt={t.replaceImageAlt}
                              className="h-full w-full rounded-lg object-cover"
                            />
                          </div>
                        </>
                      ) : (
                        <div className="flex flex-col items-center gap-4">
                          <p className="font-semibold text-black-base text-sm">{t.uploadFiles}</p>
                          <div className="text-center">
                            <span className="font-medium text-gray-600 text-xs">
                              {t.formatSuports}
                            </span>
                            <p className="font-medium text-gray-600 text-xs">
                              {t.resolutionRecomend}{' '}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </FileDrop>
                </div>
              )}

              <div className="mt-10 flex flex-col gap-5 border-gray-100 border-b-2 pb-10">
                <p className="pb-5 font-semibold text-black-base text-lg">{t.projectDescription}</p>
                <TextArea
                  value={watch('description')}
                  placeholder={t.projectDescriptionSub}
                  onChange={(e) => setValue('description', e.target.value)}
                />
              </div>

              <div className="mt-10 flex flex-col gap-5 border-gray-100 border-b-2 pb-10">
                <p className="font-semibold text-black-base text-lg">{t.aboutTheProductor}</p>
                <TextArea
                  value={watch('about')}
                  placeholder={t.aboutTheProductorSub}
                  onChange={(e) => setValue('about', e.target.value)}
                />
              </div>

              <div className="mt-10 flex w-full justify-between pb-10">
                <p className="font-semibold text-black-base text-lg">{t.avalibleOnMarketplace}</p>
                <Switch
                  enabled={watch('isOnMarketplace')}
                  onChange={(e) => setValue('isOnMarketplace', e)}
                />
              </div>
            </div>
          </SectionBox.Assembled>
          <Button size="large">{t.save}</Button>
        </>
      )}
    </form>
  )
}
