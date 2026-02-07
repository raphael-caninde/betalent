import { Button, SectionBox } from '@clickmax/ui'
import { createFileRoute } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import Skeleton from '@/components/atoms/skeleton'
import {
  FacebookIntegration,
  GoogleAds,
  GoogleAnalytics,
  Pinterest,
  Taboola,
  Tiktok,
  Twitter,
  Whatsapp,
} from '@/components/organisms/domains/connections'
import StepsIntegration from '@/constants/steps-integration'
import { useShowDomainQuery } from '@/services/domains/use-domain-querys'
import { cn } from '@/shared/lib/classnames'
import { connectionsActions, connectionsStore } from '@/store/ducks/connections'

export const Route = createFileRoute(
  '/_auth/$org/creator/domains/_domain-layout/$domainId/connections/',
)({
  component: Connections,
})

function Connections() {
  const { t: translations } = useTranslation()
  const t = translations('DomainSetting.Connections', { returnObjects: true })

  const { domainId } = Route.useParams()

  const { step, serviceList: serviceLists } = useSnapshot(connectionsStore)

  const { data: showDomainData, isPending } = useShowDomainQuery({ domainId })

  const serviceList = [
    {
      name: 'facebook',
      isActive: serviceLists.facebook.isActive,
    },
    {
      name: 'googleAnalytics',
      isActive: serviceLists.googleAnalytics.isActive,
    },
    {
      name: 'googleAds',
      isActive: serviceLists.googleAds.isActive,
    },
    {
      name: 'pinterest',
      isActive: serviceLists.pinterest.isActive,
    },
    {
      name: 'taboola',
      isActive: serviceLists.taboola.isActive,
    },
    {
      name: 'tiktok',
      isActive: serviceLists.tiktok.isActive,
    },
    {
      name: 'twitter',
      isActive: serviceLists.twitter.isActive,
    },
    {
      name: 'whatsapp',
      isActive: serviceLists.whatsapp.isActive,
    },
  ]

  useEffect(() => {
    if (showDomainData) {
      const baseOptionsRoute = showDomainData?.options

      connectionsActions.setActive(
        StepsIntegration.METAFACEBOOK,
        baseOptionsRoute?.metaFacebook ? baseOptionsRoute.metaFacebook : false,
      )
      connectionsActions.setActive(
        StepsIntegration.METAGOOGLEANALYTICS,
        baseOptionsRoute?.metaGoogleAnalytics ? baseOptionsRoute.metaGoogleAnalytics : false,
      )
      connectionsActions.setActive(
        StepsIntegration.METAGOOGLEADS,
        baseOptionsRoute?.metaGoogleAds ? baseOptionsRoute.metaGoogleAds : false,
      )
      connectionsActions.setActive(
        StepsIntegration.METAPINTEREST,
        baseOptionsRoute?.metaPinterest ? baseOptionsRoute.metaPinterest : false,
      )
      connectionsActions.setActive(
        StepsIntegration.METATIKTOK,
        baseOptionsRoute?.metaTiktok ? baseOptionsRoute.metaTiktok : false,
      )
      connectionsActions.setActive(
        StepsIntegration.METATWITTER,
        baseOptionsRoute?.metaTwitter ? baseOptionsRoute.metaTwitter : false,
      )
      connectionsActions.setActive(
        StepsIntegration.METATABOOLA,
        baseOptionsRoute?.metaTaboola ? baseOptionsRoute.metaTaboola : false,
      )
      connectionsActions.setActive(
        StepsIntegration.WHATSAPP,
        baseOptionsRoute?.whatsapp ? baseOptionsRoute.whatsapp : false,
      )
    }
  }, [showDomainData])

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
    <div className="w-full">
      {step === StepsIntegration.LIST_ALL && (
        <SectionBox.Assembled
          title={t.Data.title}
          subtitle={t.Data.description}
          headingClassName="max-w-[361px]"
          rootClassName="[&>div:nth-child(2)]:max-w-[822px]"
        >
          {isPending ? (
            <Skeleton.IntegrationCards
              repeat={6}
              className="h-[270px] w-full max-w-[258px] rounded"
            />
          ) : (
            <div className="flex w-full flex-wrap gap-[24px]">
              {serviceList.map((service) => (
                <div
                  key={service.name}
                  className="relative flex h-[270px] w-full max-w-[258px] flex-col items-center justify-between rounded-2xl border border-[#d7dde6] p-4 align-center"
                >
                  <Icons.CheckCircleFilled
                    width={19}
                    height={19}
                    className={cn(
                      'absolute top-[11px] right-[10px] min-w-[19px]',
                      service.isActive ? 'fill-primary-max' : 'fill-details-line',
                    )}
                  />
                  <img
                    alt={service.name}
                    src={`/images/logo-connections/${service.name}.png`}
                    className={cn(
                      'h-[116px] w-[116px]',
                      service.isActive ? 'fill-primary-max' : 'opacity-30 grayscale filter',
                    )}
                  />
                  <p className="text-center text-heading text-xs">
                    {String(t.Data[service.name as keyof typeof t.Data])}
                  </p>
                  <Button
                    className={cn(
                      'btn mt-auto min-w-full px-4 py-2 text-xs',
                      service.isActive ? 'btn-outlined' : 'btn-primary',
                    )}
                    onClick={() => connectionsActions.setStep(service.name)}
                  >
                    {service.isActive ? t.Data.buttonDetails : t.Data.buttonAdd}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </SectionBox.Assembled>
      )}
      {metatagsPages[step]}
    </div>
  )
}
