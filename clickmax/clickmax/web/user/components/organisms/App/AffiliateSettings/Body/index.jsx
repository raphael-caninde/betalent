'use client'

import { useEffect, useMemo } from 'react'

import ProductsAffiliatess from '../EnableAffiliates/ProductsAffiliates'
import DivulgationLink from '../DivulgationStructure'
import ComissionRules from '../ComissionRules'
import AffiliatesPageSettings from '../AffiliatesPageSettings'
import { useTranslations } from 'next-intl'
import { Button, EmptyBox, Skeleton } from '@clickmax/ui'
import { Icons, Switch } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import Image from 'next/image'
import { useParams, useRouter } from 'next/navigation'
import { productActions } from '@/store/ducks/product'
import { modalActions } from '@/store/ducks/modal'
import { Drawers, Modals } from '@/constants'
import CreateProductDrawer from '../CreateProductDrawer'
import InactiveModal from '../EnableAffiliates/inactiveModal'
import { affiliatesConfigsActions } from '@/store/ducks/affiliatesConfigs'
import RequestModerationModal from '../RequestModerationModal'

export default function Body () {
  const {
    affiliatesConfigs,
    project: {
      show: { data: projectData },
    },
    product
  } = useSnapshot(globalStore)
  const router = useRouter()
  const { projectSlug } = useParams()
  const t = useTranslations('AffiliatesSettings.Body')
  const t2 = useTranslations('AffiliatesSettings.Empty')

  const handleSaveConfigsProject = async () => {
    try {
      await globalActions.affiliatesConfigs.saveConfig(projectData?.id)
      await globalActions.affiliatesConfigs.handleConfigActivation({ isActive: true, projectId: projectData?.id })

      if (affiliatesConfigs.isOnMarketplace) {
        globalActions.modal.open({ id: Modals.REQUEST_MODERATION })
        return
      }

      globalActions.toast.open({
        title: t('Toast.titleSuccess'),
        description: t('Toast.descriptionSuccess'),
        type: 'success',
      })
      router.push(`/projects/${projectSlug}/edit/dashboard`)
    } catch (e) {
      globalActions.toast.open({
        title: t('Toast.titleError'),
        description: t('Toast.descriptionError'),
        type: 'error',
      })
    }
  }
  const newProducts = useMemo(() => { return product.listAll.data }, [product.listAll.data])

  useEffect(() => {
    globalActions.affiliatesConfigs.fetchConfig(projectData?.id)
    productActions.listAll({ projectId: projectData?.id })
  }, [projectData?.id])

  return (
    <div className="w-full flex flex-col gap-10">
      {!newProducts || newProducts.length === 0
        ? (
        <div className="w-full flex flex-col gap-1 content-center items-center mt-10">
          <div className="flex justify-center items-center">
            <Image
              alt="affiliate-empty"
              width={240}
              height={180}
              src="/images/affiliates/affiliate-empty.png"
            />
          </div>

          <EmptyBox.Box
            title={
              <p className="text-base-black font-semibold text-lg">
                {t2('title')}
              </p>
            }
            className="mt-5"
            subtitle={
              <span className="flex max-w-[562px]">
                <p className="text-sm text-gray-500 font-medium">
                  {t2('subTitle')}
                </p>
              </span>
            }
            button={
              <Button size="large" className="min-w-[150px]" onClick={() =>
                modalActions.open({
                  id: Drawers.CREATE_PRODUCT,
                })
              } >
                  <p>{t2('button')}</p>

              </Button>
            }
          />
        </div>
          )
        : (
        <>
          {affiliatesConfigs.fetchConfig.firstLoading
            ? (
            <Skeleton className="w-full h-[200px] max-w-[1280px] rounded-[4px] mt-8" />
              )
            : (
            <div className="w-full bg-white rounded-2xl px-6 py-[32px]">
              <div className="cm-box h-auto px-0">
                <div className="pb-5 px-5 flex justify-between items-center">
                  <div className='flex flex-col gap-2'>
                    <p className="text-xl font-bold text-black-base">
                      {t('enabledAffiliate')}
                    </p>
                    <p className="text-base text-gray-700">
                      {t('enabledAffiliateSub')}
                    </p>
                  </div>

                  <Switch
                    enabled={affiliatesConfigs.haveAffiliatesSettings}
                    onChange={(e) => {
                      if (!e) {
                        modalActions.open({ id: Modals.INACTIVE_AFFILIATION_MODAL })
                        return
                      }

                      affiliatesConfigsActions.setHaveAffiliatesSettings(e)
                    }}
                  />
                </div>
              </div>
            </div>
              )}

          {(affiliatesConfigs.haveAffiliatesSettings && newProducts.length > 0) && (
            <>
              <ProductsAffiliatess productsToMap={newProducts} />
              <DivulgationLink />
              <ComissionRules />
              <AffiliatesPageSettings configId={affiliatesConfigs.id} />
              <div className="w-full mt-10 flex justify-between">
                <div className="flex gap-5 items-center">
                  {affiliatesConfigs.isSaved
                    ? (
                    <div className="flex gap-2 items-center">
                      <Icons.CheckCircle
                        width={26}
                        height={26}
                        className="text-green-800"
                      />
                      <p className="text-sm font-medium leading-snug text-green-800">
                        {t('infoSave')}
                      </p>
                    </div>
                      )
                    : (
                    <div className="flex gap-2 items-center">
                      <Icons.ExclamationCircle
                        width={26}
                        height={26}
                        className="fill-slate-300 stroke-white"
                      />
                      <p className="text-slate-500 text-sm font-medium leading-snug">
                        {t('infoNotSaved')}
                      </p>
                    </div>
                      )}
                </div>

                <Button size="large" onClick={handleSaveConfigsProject}>
                  {t('save')}
                </Button>
              </div>
            </>
          )}
        </>
          )}
          <CreateProductDrawer />
          <InactiveModal />
          <RequestModerationModal />
    </div>
  )
}
