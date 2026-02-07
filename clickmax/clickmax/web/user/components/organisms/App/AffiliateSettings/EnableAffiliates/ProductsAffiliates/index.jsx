'use client'

import { useTranslations } from 'next-intl'

import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { useEffect } from 'react'
import ProjectCard from './ProjectCard'
import { affiliatesConfigsActions } from '@/store/ducks/affiliatesConfigs'

export default function ProductsAffiliatess ({ productsToMap }) {
  const t = useTranslations('AffiliatesSettings.Body')
  const { affiliatesConfigs } = useSnapshot(globalStore)

  const newProducts = productsToMap?.map(product => ({
    ...product,
    offers: product.offers?.find(offer => offer.isMain),
  }))

  useEffect(() => {
    globalActions.affiliates.listAll()
  }, [])

  useEffect(() => {
    if ((affiliatesConfigs?.config?.offers && affiliatesConfigs?.config?.offers.length > 0) || newProducts?.length > 0) {
      const offersAlreadySet = affiliatesConfigs?.config?.offers?.map(offer => offer?.offerId) || []

      const offersMaped = newProducts
        ?.filter(product => product?.offers?.id && !offersAlreadySet.includes(product.offers.id)) // Filtra novas ofertas
        ?.map(product => ({
          offerId: product?.offers?.id,
          commission: 10
        }))

      if (offersMaped?.length > 0) {
        affiliatesConfigsActions.setOffers([...affiliatesConfigs?.config?.offers, ...offersMaped]) // Adiciona novas ofertas
      }
    }
  }, [newProducts, affiliatesConfigs?.config?.offers])

  return (
    <div className="bg-white flex gap-10 rounded-2xl px-6 py-[32px] w-full justify-between">
      <div className="w-[420px]">
        <div className="flex flex-col gap-5 w-full">
          <p className="text-lg font-semibold text-black-base">
            {t('commissionDefault')}
          </p>
          <p className="text-sm text-gray-900">{t('commissionDefaultSub')}</p>
          <p className="text-sm text-gray-900">{t('commissionDefaultSubTwo')}</p>
        </div>
      </div>
      <div className="w-full max-w-[685px]">
        {/* <div className="flex justify-between items-center border-b-2 border-gray-100 pb-10">
          <p className="text-lg fontsemibold text-black-base">
            {t('sameComissionAll')}
          </p>
          <Switch
            enabled={sameCommisionToAll}
            onChange={e => setSameComissionToAll(e)}
          />
        </div> */}
        <div className="flex flex-col gap-10">
          {(newProducts && newProducts.length > 0) &&
            newProducts?.map(product => (
              <ProjectCard
                key={product?.id}
                offerId={product?.offers?.id}
                productValue={product?.offers?.originalPrice}
                comissionValue={affiliatesConfigs?.config?.offers?.find(offer => offer?.offerId === product?.offers?.id)?.commission || 10}
                productName={product?.name}
              />
            ))}
        </div>
      </div>
    </div>
  )
}
