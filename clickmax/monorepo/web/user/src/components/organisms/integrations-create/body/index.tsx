import { webhookPlatforms, webhookPlatformsOutgoings } from '@clickmax/ui-config'
import { zodResolver } from '@hookform/resolvers/zod'
import { getRouteApi, useNavigate } from '@tanstack/react-router'
import type { AxiosError } from 'axios'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import ElevioModal from '@/components/molecules/elevio-modal'
import {
  integrationCircle,
  integrationToPiperun,
  useActionsActiveCampaignData,
  useActionsData,
  useActionsNotaDoInfoprodutorData,
} from '@/constants/integrations-data'
import useRouterHook from '@/hook/use-router'
import IntegrationSchema from '@/schemas/integration'
import {
  useCompaniesInfoprodutorMutation,
  useIntegrationCreateMutation,
  useIntegrationTestMutation,
  useRetrieveAllListsToActiveCampaignMutation,
  useRetrieveFunnelsMutation,
} from '@/services/integrations/use-integrations-mutations'
import type { ErrorResponse } from '@/shared/api/http-client'
import { appToast } from '@/shared/ui/toast'
import { openExceededModal } from '@/store/modals/open-modals'
import { getErrorMessage } from '@/utils/get-error-message'

import AboutIntegration from './about-integration'
import ActionSelector from './action-selector'
import ActiveCampaignSettings from './active-campaign-settings'
import BasicSettings from './basic-settings'
import ClickmaxSettings from './clickmax-settings'
import FormActions from './form-actions'
import NotaDoInfoprodutorSettings from './nota-do-infoprodutor-settings'
import PlatformSelector from './platform-selector'
import StatusSettings from './status-settings'
import WebhookConfiguration from './webhook-configuration'

const receiveLeadsIntegrations = [
  'manychat',
  'vunel',
  'activecampaign',
  'pagarme',
  'vstage',
  'webinarkit',
]
const nfeIntegrations = ['notadoinfoprodutor', 'notazz']
const integrationsWithMoreOneStep = [
  'piperun',
  'nibo',
  'googlesheets',
  'jivochat',
  'zendesk',
  'intercom',
  'zoomwebinar',
  'hubspot',
  'pipedrive',
  'rdstation',
  'calendly',
  'shopify',
  'woocommerce',
  'dropbox',
  'drive',
  'slack',
  'discord',
  'basecamp',
  'notion',
  'eventbrite',
  'quickbooks',
]

type SelectOption = {
  id: string
  value: string
}

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('CreateIntegration.Form', { returnObjects: true })
  const errorMessages = translations('Error', { returnObjects: true })

  const { actionsData } = useActionsData()
  const { actionsActiveCampaignData } = useActionsActiveCampaignData()
  const { actionsNotaDoInfoprodutorData } = useActionsNotaDoInfoprodutorData()
  const [platformIntegrationsCircle, setPlatformIntegrationsCircle] = useState('')
  const [platformIntegrationsWithMoreOneStep, setPlatformIntegrationsWithMoreOneStep] = useState('')
  const [companiesData, setCompaniesData] = useState<SelectOption[]>([])
  const [listsActiveCampaignData, setListsActiveCampaignData] = useState<SelectOption[]>([])
  const [funnelsData, setFunnelsData] = useState<SelectOption[]>([])

  const routeApi = getRouteApi('/_auth/$org/integrations/explore/create')
  const params = routeApi.useSearch()
  const typeIntegration = params?.type || ''
  const typeIntegrationFormatted =
    webhookPlatformsOutgoings[`${typeIntegration}`] || webhookPlatforms[`${typeIntegration}`]
  const eventIntegration = params?.event || ''

  const { orgSlug } = useRouterHook()
  const navigate = useNavigate()

  const { mutate: createIntegration, isPending: isCreateIntegrationPending } =
    useIntegrationCreateMutation()
  const { mutate: testIntegration, isPending: isTestIntegrationPending } =
    useIntegrationTestMutation()
  const {
    mutate: listInfoprodutorCompanies,
    isSuccess: isInfoprodutorCompaniesSuccess,
    isError: isInfoprodutorCompaniesError,
    isPending: isInfoprodutorCompaniesPending,
  } = useCompaniesInfoprodutorMutation()
  const {
    mutate: listsToActiveCampaign,
    isSuccess: isListsToActiveCampaignSuccess,
    isError: isListsToActiveCampaignError,
    isPending: isListsToActiveCampaignPending,
  } = useRetrieveAllListsToActiveCampaignMutation()
  const { mutate: retrieveFunnels } = useRetrieveFunnelsMutation()

  const {
    handleSubmit,
    register,
    formState: { errors, isValid },
    watch,
    getValues,
    setValue,
  } = useForm({
    resolver: zodResolver(
      Object.keys(webhookPlatformsOutgoings).includes(typeIntegration)
        ? IntegrationSchema.createOutput
        : IntegrationSchema.createInput,
    ),
    mode: 'all',
  })

  const bearerToken = watch('bearerToken')
  const apiKey = watch('apiKey')
  const apiUrl = watch('apiUrl')

  const integrationToPiperunItems = integrationToPiperun.map((item) => ({
    id: item.name,
    value: item.value,
  }))

  const integrationCircleItems = integrationCircle.map((item) => ({
    id: item.name,
    value: item.value,
  }))

  const actionsDataItems = actionsData.map((item) => ({
    id: item.name,
    value: item.value,
  }))

  const actionsActiveCampaignDataItems = actionsActiveCampaignData.map((item) => ({
    id: item.name,
    value: item.value,
  }))

  const actionsNotaDoInfoprodutorDataItems = actionsNotaDoInfoprodutorData.map((item) => ({
    id: item.name,
    value: item.value,
  }))

  const actionItemsMap = {
    activecampaignout: actionsActiveCampaignDataItems,
    notadoinfoprodutor: actionsNotaDoInfoprodutorDataItems,
    default: actionsDataItems,
  }

  const integrationConfigs = {
    notadoinfoprodutor: (data: any) => ({
      ...data,
      type: 'out',
      apiTokens: {
        apiKey: data.apiKey,
        empresaUuid: data.empresaUuid,
        bearerToken: data.bearerToken,
      },
    }),
    activecampaignout: (data: any) => ({
      ...data,
      type: 'out',
      apiTokens: {
        apiKey: data.apiKey,
      },
      configs: {
        activeCampaign: { listId: data.listId },
        clickmax: { funnelId: data.funnelId },
      },
    }),
    yampi: (data: any) => ({
      ...data,
      type: 'in',
      apiTokens: {
        secret: data.clientSecret,
        token: data.apiTokens,
        alias: data.alias,
        receiveLeads: data.receiveLeads,
      },
    }),
    tmb: (data: any) => ({
      ...data,
      type: 'in',
      apiTokens: {
        headerKey: data.headerKey,
        headerValue: data.headerValue,
      },
    }),
    defaultIn: (data: any) => ({
      ...data,
      type: 'in',
      apiTokens: {
        clientId: data.clientId,
        clientSecret: data.clientSecret,
        token: data.apiTokens,
      },
    }),
    defaultOut: (data: any) => ({
      ...data,
      type: 'out',
    }),
  }

  const onSubmit = handleSubmit((data) => {
    let integrationData: any

    const configKey = typeIntegration as keyof typeof integrationConfigs
    const configFn = integrationConfigs[configKey]

    if (Object.keys(webhookPlatformsOutgoings).includes(typeIntegration)) {
      integrationData = configFn ? configFn(data) : integrationConfigs.defaultOut(data)
    } else {
      integrationData = configFn ? configFn(data) : integrationConfigs.defaultIn(data)
    }

    createIntegration(integrationData, {
      onSuccess: () => {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })
        void navigate({
          to: `/${orgSlug}/integrations`,
        })
      },
      onError: (error) => {
        const errorIntegrationAxios = error as AxiosError<ErrorResponse>
        if (errorIntegrationAxios) {
          if (errorIntegrationAxios?.code === 'PLAN_EXCEEDED') {
            void openExceededModal()
            return
          }
        }
      },
    })
  })

  const trigger = watch('trigger')

  const onIntegrationTest = handleSubmit((data) => {
    const integrationTestData = {
      ...data,
      url: data.url,
      event: trigger,
    }

    testIntegration(integrationTestData, {
      onSuccess: () => {
        appToast.success({
          title: t.Toast.titleTest,
          description: t.Toast.descriptionTest,
        })
      },
      onError: (error) => {
        const errorIntegrationTestAxios = error as AxiosError<ErrorResponse>
        if (errorIntegrationTestAxios?.code) {
          appToast.error({
            title: '',
            description: getErrorMessage(errorIntegrationTestAxios?.code, errorMessages),
          })
        }
      },
    })
  })

  let defaultIntegration: string

  if (Object.keys(webhookPlatformsOutgoings).includes(typeIntegration)) {
    if (typeIntegration === 'circle') {
      defaultIntegration = platformIntegrationsCircle
    } else if (integrationsWithMoreOneStep.includes(typeIntegration)) {
      defaultIntegration = platformIntegrationsWithMoreOneStep
    } else {
      defaultIntegration = typeIntegration
    }
  } else if (receiveLeadsIntegrations.includes(typeIntegration)) {
    defaultIntegration = typeIntegration
  } else {
    defaultIntegration = 'default'
  }

  const requiredFields = watch(['url', 'trigger', 'name'])
  const isButtonDisabled = !isValid || requiredFields.some((field) => !field)

  const renderListItem = (key: string) => {
    const platformIntegration =
      defaultIntegration === 'default' ? typeIntegration : defaultIntegration

    function getIntegrationText<T extends keyof typeof t.In.AboutIntegrations>(
      platform: T,
      keyText: keyof (typeof t.In.AboutIntegrations)[T],
    ): string {
      return t.In.AboutIntegrations[platform][keyText] as string
    }

    const text = getIntegrationText(
      platformIntegration as keyof typeof t.In.AboutIntegrations,
      key as keyof (typeof t.In.AboutIntegrations)[keyof typeof t.In.AboutIntegrations],
    )
    const url = getIntegrationText(
      platformIntegration as keyof typeof t.In.AboutIntegrations,
      'url' as keyof (typeof t.In.AboutIntegrations)[keyof typeof t.In.AboutIntegrations],
    )

    if (text.includes('CreateIntegration.Form.In.AboutIntegrations')) {
      return <li key={key}>{text}</li>
    }

    let strongText: string

    if (typeIntegration === 'circle') {
      strongText = platformIntegrationsCircle
    } else if (integrationsWithMoreOneStep.includes(typeIntegration)) {
      strongText = platformIntegrationsWithMoreOneStep
    } else {
      strongText = typeIntegrationFormatted || ''
    }

    const isAboutIntegrations = url.includes('CreateIntegration.Form.In.AboutIntegrations')
    const strongContent = isAboutIntegrations
      ? strongText
      : `<a href="${url}" target="_blank">${strongText}</a>`
    const replaceText = `<strong class="text-[#0000FF]" style="text-transform: capitalize">${strongContent}</strong>`

    return (
      <li
        key={key}
        // biome-ignore lint/security/noDangerouslySetInnerHtml: <explanation>
        dangerouslySetInnerHTML={{
          __html: text.replace('/type/', replaceText),
        }}
      />
    )
  }

  const handleTriggerChange = (triggerValue: string) => {
    if (triggerValue === 'LEAD_CREATED' && typeIntegration === 'activecampaignout') {
      retrieveFunnels(undefined, {
        onSuccess: (data) => {
          const arrayData =
            data?.data?.map((funnel) => ({
              id: funnel.name,
              value: funnel.id,
            })) ?? []
          setFunnelsData(arrayData)
        },
        onError: () => {
          setFunnelsData([])
        },
      })
    } else {
      setFunnelsData([])
    }
  }

  const handleTokenChange = (token: string) => {
    if (token) {
      listInfoprodutorCompanies(
        { token },
        {
          onSuccess: (data) => {
            const arrayData =
              data?.data?.map((company) => ({
                id: company.nome_fantasia,
                value: company.uuid,
              })) ?? []
            setCompaniesData(arrayData)
          },
          onError: () => {
            setCompaniesData([])
          },
        },
      )
    } else {
      setCompaniesData([])
    }
  }

  const handleActiveCampaignApiChange = () => {
    const apiKey = getValues('apiKey')
    const apiUrl = getValues('apiUrl')

    listsToActiveCampaign(
      { apiKey, apiUrl },
      {
        onSuccess: (data) => {
          const arrayData =
            data?.data?.lists?.map((list) => ({
              id: list.name,
              value: list.id,
            })) ?? []
          setListsActiveCampaignData(arrayData)
        },
        onError: () => {
          setListsActiveCampaignData([])
        },
      },
    )
  }

  useEffect(() => {
    if (receiveLeadsIntegrations.includes(typeIntegration) || typeIntegration === 'tmb') {
      setValue('token', Math.random().toString(36).slice(2, 10))
    }

    if (typeIntegration === 'clickmax') {
      setValue('platform', typeIntegration)
      setValue('trigger', eventIntegration)
    } else {
      setValue('platform', typeIntegration)
    }

    if (typeIntegration !== 'circle') {
      setPlatformIntegrationsCircle('.')
    }

    if (!integrationsWithMoreOneStep.includes(typeIntegration)) {
      setPlatformIntegrationsWithMoreOneStep('.')
    }

    if (typeIntegration === 'notadoinfoprodutor') {
      setValue('url', 'https://api.notadoinfoprodutor.com.br/apiV1/venda')
    }
  }, [])

  useEffect(() => {
    if (typeIntegration === 'activecampaignout') {
      const path = trigger === 'LEAD_CREATED' ? 'contact/sync' : 'contactTags'

      if (apiUrl) {
        setValue('url', `${apiUrl}/api/3/${path}`)
      }
    }
  }, [apiUrl])

  return (
    <form onSubmit={onSubmit} className="flex w-full flex-col gap-8">
      {typeIntegration === 'circle' && (
        <PlatformSelector
          typeIntegration={typeIntegration}
          platformValue={platformIntegrationsCircle}
          setPlatformValue={setPlatformIntegrationsCircle}
          items={integrationCircleItems}
          title={t.automationPlatformTitle}
          subtitle={t.automationPlatformSubtitle}
          label={t.automationPlatformSelectLabel}
          placeholder={t.selectPlaceholder}
          errors={errors}
        />
      )}

      {integrationsWithMoreOneStep.includes(typeIntegration) && (
        <PlatformSelector
          typeIntegration={typeIntegration}
          platformValue={platformIntegrationsWithMoreOneStep}
          setPlatformValue={setPlatformIntegrationsWithMoreOneStep}
          items={typeIntegration === 'piperun' ? integrationToPiperunItems : integrationCircleItems}
          title={t.automationPlatformTitle}
          subtitle={t.automationPlatformSubtitle}
          label={t.automationPlatformSelectLabel}
          placeholder={t.selectPlaceholder}
          errors={errors}
        />
      )}

      {platformIntegrationsCircle !== '' && platformIntegrationsWithMoreOneStep !== '' && (
        <>
          <AboutIntegration
            typeIntegration={typeIntegration}
            eventIntegration={eventIntegration}
            defaultIntegration={defaultIntegration}
            platformIntegrationsCircle={platformIntegrationsCircle}
            platformIntegrationsWithMoreOneStep={platformIntegrationsWithMoreOneStep}
            typeIntegrationFormatted={typeIntegrationFormatted || ''}
            t={t}
            renderListItem={renderListItem}
          />

          {typeIntegration === 'clickmax' ? (
            <ClickmaxSettings register={register} errors={errors} t={t} />
          ) : (
            (!receiveLeadsIntegrations.includes(typeIntegration) ||
              nfeIntegrations.includes(typeIntegration)) &&
            (defaultIntegration === typeIntegration ||
            defaultIntegration === platformIntegrationsCircle ||
            defaultIntegration === platformIntegrationsWithMoreOneStep ? (
              <ActionSelector
                typeIntegration={typeIntegration}
                typeIntegrationFormatted={typeIntegrationFormatted || ''}
                items={
                  actionItemsMap[typeIntegration as keyof typeof actionItemsMap] ||
                  actionItemsMap.default
                }
                onTriggerChange={handleTriggerChange}
                setValue={setValue}
                watch={watch}
                funnelsData={funnelsData}
                errors={errors}
                t={t}
              />
            ) : (
              <BasicSettings
                typeIntegration={typeIntegration}
                register={register}
                setValue={setValue}
                watch={watch}
                errors={errors}
                t={t}
              />
            ))
          )}

          {typeIntegration === 'notadoinfoprodutor' && (
            <NotaDoInfoprodutorSettings
              bearerToken={bearerToken}
              setValue={setValue}
              companiesData={companiesData}
              isCompaniesRequestSuccess={isInfoprodutorCompaniesSuccess}
              isCompaniesRequestError={isInfoprodutorCompaniesError}
              isCompaniesRequestPending={isInfoprodutorCompaniesPending}
              onTokenChange={handleTokenChange}
              errors={errors}
              t={t}
            />
          )}

          {typeIntegration === 'activecampaignout' && (
            <ActiveCampaignSettings
              apiKey={apiKey}
              apiUrl={apiUrl}
              setValue={setValue}
              trigger={trigger}
              listsActiveCampaignData={listsActiveCampaignData}
              isActiveCampaignRequestSuccess={isListsToActiveCampaignSuccess}
              isActiveCampaignRequestError={isListsToActiveCampaignError}
              isActiveCampaignRequestPending={isListsToActiveCampaignPending}
              onApiChange={handleActiveCampaignApiChange}
              errors={errors}
              t={t}
            />
          )}

          {(defaultIntegration === typeIntegration ||
            defaultIntegration === platformIntegrationsCircle ||
            defaultIntegration === platformIntegrationsWithMoreOneStep) &&
          typeIntegration !== 'clickmax' &&
          !receiveLeadsIntegrations.includes(typeIntegration) &&
          !nfeIntegrations.includes(typeIntegration) &&
          typeIntegration !== 'activecampaignout' ? (
            <WebhookConfiguration
              typeIntegration={typeIntegration}
              platformIntegrationsCircle={platformIntegrationsCircle}
              platformIntegrationsWithMoreOneStep={platformIntegrationsWithMoreOneStep}
              integrationsWithMoreOneStep={integrationsWithMoreOneStep}
              register={register}
              errors={errors}
              onIntegrationTest={() => void onIntegrationTest()}
              isTestIntegrationPending={isTestIntegrationPending}
              t={t}
            />
          ) : (
            <StatusSettings
              register={register}
              setValue={setValue}
              watch={watch}
              errors={errors}
              t={t}
            />
          )}
        </>
      )}

      <FormActions
        typeIntegration={typeIntegration}
        defaultIntegration={defaultIntegration}
        platformIntegrationsCircle={platformIntegrationsCircle}
        platformIntegrationsWithMoreOneStep={platformIntegrationsWithMoreOneStep}
        receiveLeadsIntegrations={receiveLeadsIntegrations}
        isButtonDisabled={isButtonDisabled}
        isCreateIntegrationPending={isCreateIntegrationPending}
        t={t}
      />

      <div className="flex w-full items-center justify-center">
        <ElevioModal category="Integrações" />
      </div>
    </form>
  )
}
