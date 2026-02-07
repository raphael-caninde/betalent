'use client'

import { Button, Icons, Skeleton } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import { cn } from '@/utils/classnames'
import FacebookIntegration from './FacebookIntegration'
import { connectionsActions } from '@/store/ducks/connections'
import { useParams } from 'next/navigation'
import { ElevioCategories, StepsIntegration } from '@/constants'
import GoogleAnalytics from './GoogleAnalytics'
import GoogleAds from './GoogleAds'
import Pinterest from './Pinterest'
import Tiktok from './Tiktok'
import Twitter from './Twitter'
import Taboola from './Taboola'
import { ElevioModal } from '@/components/molecules'
import Whatsapp from './Whatsapp'
import { SectionBox } from '@clickmax/ui'

export default function Body () {
  const t = useTranslations('DomainSetting.Connections')

  const { domainId } = useParams()
  const { domain, connections } = useSnapshot(globalStore)

  const serviceList = [
    {
      name: 'facebook',
      isActive: connections.serviceList.facebook.isActive,
    },
    {
      name: 'googleAnalytics',
      isActive: connections.serviceList.googleAnalytics.isActive,
    },
    {
      name: 'googleAds',
      isActive: connections.serviceList.googleAds.isActive,
    },
    {
      name: 'pinterest',
      isActive: connections.serviceList.pinterest.isActive,
    },
    {
      name: 'taboola',
      isActive: connections.serviceList.taboola.isActive,
    },
    {
      name: 'tiktok',
      isActive: connections.serviceList.tiktok.isActive,
    },
    {
      name: 'twitter',
      isActive: connections.serviceList.twitter.isActive,
    },
    {
      name: 'whatsapp',
      isActive: connections.serviceList.whatsapp.isActive,
    },
  ]

  useEffect(() => {
    globalActions.domain.show({ domainId })
  }, [domain.refetch])

  useEffect(() => {
    if (domain.show.data) {
      const baseOptionsRoute = domain.show.data?.options

      connectionsActions.setActive(StepsIntegration.METAFACEBOOK, baseOptionsRoute?.metaFacebook ? baseOptionsRoute.metaFacebook : false)
      connectionsActions.setActive(StepsIntegration.METAGOOGLEANALYTICS, baseOptionsRoute?.metaGoogleAnalytics ? baseOptionsRoute.metaGoogleAnalytics : false)
      connectionsActions.setActive(StepsIntegration.METAGOOGLEADS, baseOptionsRoute?.metaGoogleAds ? baseOptionsRoute.metaGoogleAds : false)
      connectionsActions.setActive(StepsIntegration.METAPINTEREST, baseOptionsRoute?.metaPinterest ? baseOptionsRoute.metaPinterest : false)
      connectionsActions.setActive(StepsIntegration.METATIKTOK, baseOptionsRoute?.metaTiktok ? baseOptionsRoute.metaTiktok : false)
      connectionsActions.setActive(StepsIntegration.METATWITTER, baseOptionsRoute?.metaTwitter ? baseOptionsRoute.metaTwitter : false)
      connectionsActions.setActive(StepsIntegration.METATABOOLA, baseOptionsRoute?.metaTaboola ? baseOptionsRoute.metaTaboola : false)
      connectionsActions.setActive(StepsIntegration.WHATSAPP, baseOptionsRoute?.whatsapp ? baseOptionsRoute.whatsapp : false)
    }
  }, [domain.show.data])

  const metatagsPages = {
    [StepsIntegration.METAFACEBOOK]: <FacebookIntegration />,
    [StepsIntegration.METAGOOGLEANALYTICS]: <GoogleAnalytics />,
    [StepsIntegration.METAGOOGLEADS]: <GoogleAds />,
    [StepsIntegration.METAPINTEREST]: <Pinterest />,
    [StepsIntegration.METATABOOLA]: <Taboola />,
    [StepsIntegration.METATIKTOK]: <Tiktok />,
    [StepsIntegration.METATWITTER]: <Twitter />,
    [StepsIntegration.WHATSAPP]: <Whatsapp />,
  }

  return (
    <div className='w-full'>
      {connections.step === StepsIntegration.LIST_ALL &&
        <SectionBox.Assembled title={t('Data.title')} subtitle={t('Data.description')}>
          {domain.show.firstLoading
            ? (
              <Skeleton.IntegrationCards repeat={6} className="w-full max-w-[258px] h-[270px] rounded" />
              )
            : (
              <div className="w-full flex flex-wrap gap-[24px]">
                {serviceList.map(service => (
                  <div key={service.name} className="flex relative  flex-col w-full max-w-[258px] h-[270px] rounded-2xl border border-details-line p-4 items-center align-center justify-between">
                    <Icons.CheckCircleFilled width={19} height={19} className={cn('absolute top-[11px] right-[10px] min-w-[19px]', service.isActive ? 'fill-primary-max' : 'fill-details-line')} />
                    <img src={`/images/logo-connections/${service.name}.png`} className={cn('w-[116px] h-[116px]', service.isActive ? 'fill-primary-max' : 'filter grayscale opacity-30')} />
                    <p className='text-center text-xs text-heading' >{t(`Data.${service.name}`)}</p>
                    <Button className={cn('btn mt-auto text-xs px-4 py-2', service.isActive ? 'btn-outlined' : 'btn-primary')}
                      onClick={() => connectionsActions.setStep(service.name)}
                    >
                      {service.isActive ? <>{t('Data.buttonDetails')}</> : <>{t('Data.buttonAdd')}</>}
                    </Button>
                  </div>
                ))}
              </div>
              )}

        </SectionBox.Assembled>
      }
      {metatagsPages[connections.step]}
      <ElevioModal category="Domínios" categoryId={ElevioCategories.DOMAIN} />
    </div>
  )
}
