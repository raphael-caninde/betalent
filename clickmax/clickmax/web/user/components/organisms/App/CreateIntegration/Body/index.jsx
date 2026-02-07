'use client'

import { ElevioModal } from '@/components/molecules'
import { useTranslations } from 'next-intl'
import { Button, Input, Label, SectionBox } from '@clickmax/ui'
import { Switch, Icons, Select, Tooltip } from '@/components/atoms'
import { useRouter, useSearchParams } from 'next/navigation'
import {
  ElevioCategories,
  Modals,
  integrationCircle,
  integrationToPiperun,
  useActionsData,
  useActionsActiveCampaignData
} from '@/constants'
import { zodResolver } from '@hookform/resolvers/zod'
import { IntegrationSchema } from '@/schemas'
import { useForm } from 'react-hook-form'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { useSnapshot } from 'valtio'
import ExceededModal from '../../ExceededModal'
import { useEffect, useState } from 'react'
import { findCheckoutLogo } from '@/utils/findCheckoutLogo'
import { webhookPlatformsOutgoings, webhookPlatforms } from '@clickmax/config'
import GuideModal from '../GuideModal'

export default function Body () {
  const t = useTranslations('CreateIntegration.Form')
  const errorMessages = useTranslations('Error')
  const router = useRouter()
  const { actionsData } = useActionsData()
  const { actionsActiveCampaignData } = useActionsActiveCampaignData()
  const [platformIntegrationsCircle, setPlatformIntegrationsCircle] = useState('')
  const [platformIntegrationsWithMoreOneStep, setPlatformIntegrationsWithMoreOneStep] = useState('')
  const [companiesData, setCompaniesData] = useState([])
  const [listsActiveCampaignData, setListsActiveCampaignData] = useState([])
  const [funnelsData, setFunnelsData] = useState([])

  const query = useSearchParams()
  const typeIntegration = query.get('type')
  const typeIntegrationFormatted = webhookPlatformsOutgoings[`${typeIntegration}`] || webhookPlatforms[`${typeIntegration}`]
  const eventIntegration = query.get('event')

  const { getMessage } = useErrors(errorMessages)

  const receiveLeadsIntegrations = ['manychat', 'vunel', 'activecampaign', 'pagarme']
  const nfeIntegrations = ['notadoinfoprodutor']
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

  const {
    integration: {
      create: { isLoading },
    },
  } = useSnapshot(globalStore)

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
        : IntegrationSchema.createInput
    ),
    mode: 'all',
  })

  useEffect(() => {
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
      setValue('trigger', 'SALE_MADE')
    }
  }, [])

  const onSubmit = handleSubmit(async (data) => {
    let integrationData

    if (Object.keys(webhookPlatformsOutgoings).includes(typeIntegration)) {
      if (typeIntegration === 'notadoinfoprodutor') {
        integrationData = {
          ...data,
          type: 'out',
          apiTokens: {
            apiKey: data.apiKey,
            empresaUuid: data.empresaUuid,
            bearerToken: data.bearerToken
          }
        }
      } else if (typeIntegration === 'activecampaignout') {
        integrationData = {
          ...data,
          type: 'out',
          apiTokens: {
            apiKey: data.apiKey,
          },
          configs: {
            activeCampaign: {
              listId: data.listId,
            },
            clickmax: {
              funnelId: data.funnelId,
            },
          },
        }
      } else {
        integrationData = {
          ...data,
          type: 'out',
        }
      }
    } else {
      if (typeIntegration === 'yampi') {
        integrationData = {
          ...data,
          type: 'in',
          apiTokens: {
            secret: data.clientSecret,
            token: data.apiTokens,
            alias: data.alias,
            receiveLeads: data.receiveLeads
          },
        }
      } else {
        integrationData = {
          ...data,
          type: 'in',
          apiTokens: {
            clientId: data.clientId,
            clientSecret: data.clientSecret,
            token: data.apiTokens,
          },
        }
      }
    }

    let isSuccess
    let error

    if (typeIntegration === 'startbet') {
      const profileResponse = await globalActions.user.getProfile()
      isSuccess = profileResponse.isSuccess

      if (isSuccess) {
        const updateResponse = await globalActions.user.updateProfile(profileResponse.profile.id, {
          name: `${profileResponse.profile.firstName} ${profileResponse.profile.lastName}`,
          email: profileResponse.profile.email,
          phone: profileResponse.profile.phone,
          configs: {
            ...profileResponse.profile.configs,
            startbet: {
              ...(profileResponse.profile.configs?.startbet || {}),
              affiliateCode: data.affiliateCode
            }
          }
        })

        isSuccess = updateResponse.isSuccess
        error = updateResponse.error
      }
    }

    const integrationResponse = await globalActions.integration.create(integrationData)
    isSuccess = integrationResponse.isSuccess
    error = integrationResponse.error

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Webhooks', ...error },
      })
      return
    }

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push('/integrations')
      await globalActions.user.getProfile()
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  const trigger = watch('trigger')

  const onIntegrationTest = handleSubmit(async (data) => {
    const integrationData = {
      ...data,
      url: data.url,
      event: trigger,
    }

    const { isSuccess, error } =
      await globalActions.integration.integrationTest(integrationData)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.titleTest'),
        description: t('Toast.descriptionTest'),
        type: 'success',
      })
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  let isDefaultIntegration

  if (Object.keys(webhookPlatformsOutgoings).includes(typeIntegration)) {
    if (typeIntegration === 'circle') {
      isDefaultIntegration = platformIntegrationsCircle
    } else if (integrationsWithMoreOneStep.includes(typeIntegration)) {
      isDefaultIntegration = platformIntegrationsWithMoreOneStep
    } else {
      isDefaultIntegration = typeIntegration
    }
  } else if (receiveLeadsIntegrations.includes(typeIntegration)) {
    isDefaultIntegration = typeIntegration
  } else {
    isDefaultIntegration = 'default'
  }

  const requiredFields = watch(['url', 'trigger', 'name'])
  const isButtonDisabled = !isValid || requiredFields.some(field => !field)

  const renderListItem = (key) => {
    const text = t(`In.AboutIntegrations.${isDefaultIntegration === 'default' ? typeIntegration : isDefaultIntegration}.${key}`)
    const url = t(`In.AboutIntegrations.${isDefaultIntegration === 'default' ? typeIntegration : isDefaultIntegration}.url`)

    if (text.includes('CreateIntegration.Form.In.AboutIntegrations')) {
      return <li>{text}</li>
    } else {
      let strongText

      if (typeIntegration === 'circle') {
        strongText = platformIntegrationsCircle
      } else if (integrationsWithMoreOneStep.includes(typeIntegration)) {
        strongText = platformIntegrationsWithMoreOneStep
      } else {
        strongText = typeIntegrationFormatted
      }

      const isAboutIntegrations = url.includes('CreateIntegration.Form.In.AboutIntegrations')
      const strongContent = isAboutIntegrations ? strongText : `<a href="${url}" target="_blank">${strongText}</a>`
      const replaceText = `<strong class="text-[#0000FF]" style="text-transform: capitalize">${strongContent}</strong>`

      return (
        <li
          dangerouslySetInnerHTML={{
            __html: text.replace(
              '/type/',
              replaceText
            ),
          }}
        />
      )
    }
  }

  if (receiveLeadsIntegrations.includes(typeIntegration) || typeIntegration === 'startbet') {
    setValue('token', Math.random().toString(36).slice(2, 10))
  }

  const bearerToken = watch('bearerToken')

  const companiesInfoprodutor = async () => {
    const response = await globalActions.integration.companiesInfoprodutor({
      token: bearerToken,
    })

    if (response.isSuccess) {
      const data = []
      response.response.data.map(company =>
        data.push({ name: company.nome_fantasia, value: company.uuid })
      )
      setCompaniesData(data)
    } else {
      setCompaniesData([])
    }
  }

  useEffect(() => {
    if (bearerToken) {
      companiesInfoprodutor()
    }
  }, [bearerToken])

  const apiKey = watch('apiKey')
  const apiUrl = watch('apiUrl')

  const listsToActiveCampaign = async () => {
    const response = await globalActions.integration.listsToActiveCampaign({
      apiKey,
      apiUrl,
    })

    if (response.isSuccess) {
      const data = []
      response.response.data.lists.map(list =>
        data.push({ name: list.name, value: list.id })
      )
      setListsActiveCampaignData(data)
    } else {
      setListsActiveCampaignData([])
    }
  }

  useEffect(() => {
    if (apiKey && apiUrl) {
      listsToActiveCampaign({
        apiKey,
        apiUrl,
      })
    }
  }, [apiKey, apiUrl])

  const retrieveFunnels = async () => {
    const response = await globalActions.integration.retrieveFunnels()

    if (response.isSuccess) {
      const data = []
      response.response.data.map(funnel =>
        data.push({ name: funnel.name, value: funnel.id })
      )
      setFunnelsData(data)
    } else {
      setFunnelsData([])
    }
  }

  useEffect(() => {
    if (trigger === 'LEAD_CREATED' && typeIntegration === 'activecampaignout') {
      retrieveFunnels()
    }
  }, [trigger])

  useEffect(() => {
    if (typeIntegration === 'activecampaignout') {
      const urlValue = getValues('apiUrl')
      const path = trigger === 'LEAD_CREATED' ? 'contact/sync' : 'contactTags'
      urlValue && setValue('url', `${urlValue}/api/3/${path}`)
    }
  }, [apiUrl])

  return (
    <form onSubmit={onSubmit} className="w-full flex flex-col gap-8">
      {typeIntegration === 'circle' && (
        <SectionBox.Assembled
          title={t('automationPlatformTitle')}
          subtitle={t('automationPlatformSubtitle')}
          rootClassName="py-8"
        >
          <div className="flex flex-col gap-4 mb-10">
            <Label className="font-medium flex w-full gap-1 items-center">
              {t('automationPlatformSelectLabel')}{' '}
              <small className="text-primary-800 text-base">*</small>
            </Label>
            <Select
              items={integrationCircle}
              placeholder={t('selectPlaceholder')}
              onChange={(e) => {
                globalActions.modal.open({
                  id: Modals.INTEGRATION_CREATION_GUIDE_MODAL,
                  info: { type: 'GuideModal' },
                })

                setPlatformIntegrationsCircle(e)
              }}
              variant="custom"
              error={'trigger' in errors}
              disabled={platformIntegrationsCircle !== ''}
            />
          </div>
        </SectionBox.Assembled>
      )}
      {integrationsWithMoreOneStep.includes(typeIntegration) && (
        <SectionBox.Assembled
          title={t('automationPlatformTitle')}
          subtitle={t('automationPlatformSubtitle')}
          rootClassName="py-8"
        >
          <div className="flex flex-col gap-4 mb-10">
            <Label className="font-medium flex w-full gap-1 items-center">
              {t('automationPlatformSelectLabel')}{' '}
              <small className="text-primary-800 text-base">*</small>
            </Label>
            <Select
              items={typeIntegration === 'piperun' ? integrationToPiperun : integrationCircle}
              placeholder={t('selectPlaceholder')}
              onChange={e => setPlatformIntegrationsWithMoreOneStep(e)}
              variant="custom"
              error={'trigger' in errors}
              disabled={platformIntegrationsWithMoreOneStep !== ''}
            />
          </div>
        </SectionBox.Assembled>
      )}
      {(platformIntegrationsCircle !== '' && platformIntegrationsWithMoreOneStep !== '') &&
        (
        <>
          <SectionBox.Assembled
            title={t('about')}
            subtitle={t('aboutDescription')}
            rootClassName="py-8"
          >
            {isDefaultIntegration === 'clickmax'
              ? (
              <ol className="w-full list-decimal text-sm font-medium text-black-base flex flex-col gap-2 pl-4">
                <li>
                  {t('type')} <strong>{t(eventIntegration)}</strong>
                </li>
                <li>{t('Out.text1')}</li>
                <li>{t('Out.text2')}</li>
              </ol>
                )
              : (
              <ol className="w-full list-decimal text-sm font-medium text-black-base flex flex-col gap-2 pl-4">
                {
                  typeIntegration === 'startbet'
                    ? ['text1', 'text2'].map(key =>
                        renderListItem(key)
                      )
                    : ['text1', 'text2', 'text3', 'text4'].map(key =>
                        renderListItem(key)
                      )
                }

                {(
                  typeIntegration === 'hotmart' ||
                  typeIntegration === 'ticto' ||
                  typeIntegration === 'kiwify' ||
                  typeIntegration === 'eduzz' ||
                  typeIntegration === 'monetizze' ||
                  typeIntegration === 'pagarme' ||
                  typeIntegration === 'perfectpay' ||
                  typeIntegration === 'stripe' ||
                  typeIntegration === 'yampi'
                ) && (
                  <>
                    {renderListItem('text5')}
                    {renderListItem('text6')}
                    {renderListItem('text7')}
                  </>
                )}

                {(
                  typeIntegration === 'hotmart' ||
                  typeIntegration === 'eduzz' ||
                  typeIntegration === 'perfectpay' ||
                  typeIntegration === 'stripe' ||
                  typeIntegration === 'yampi'
                ) && renderListItem('text8')}

                {typeIntegration === 'stripe' && renderListItem('text9')}

                {(isDefaultIntegration === 'piperun' || ['manychat'].includes(typeIntegration)) && renderListItem('text5')}

                {(
                  isDefaultIntegration === typeIntegration ||
                  isDefaultIntegration === platformIntegrationsCircle ||
                  isDefaultIntegration === platformIntegrationsWithMoreOneStep
                ) && (
                  <>
                    {['make', 'zapier'].includes(isDefaultIntegration) && (
                      <>
                        {renderListItem('text5')}
                        {renderListItem('text6')}
                      </>
                    )}
                 {(typeIntegration === 'zapier' || isDefaultIntegration === 'zapier') && renderListItem('text7')}
                 {['vunel', 'activecampaign'].includes(typeIntegration) &&
                    <>
                      {renderListItem('text5')}
                      {renderListItem('text6')}
                    </>
                    }
                  </>
                )}
              </ol>
                )}
          </SectionBox.Assembled>
          {typeIntegration === 'clickmax'
            ? (
            <SectionBox.Assembled
              title={t('setting')}
              subtitle={t('settingDescription')}
              rootClassName="py-8"
            >
              <div className="flex flex-col gap-4 mb-10">
                <Label className="font-medium">{t('Out.url')}</Label>
                <Input.Field
                  size="medium"
                  placeholder={t('Out.urlPlaceholder')}
                  error={'url' in errors}
                  {...register('url')}
                />
              </div>
            </SectionBox.Assembled>
              )
            : (!receiveLeadsIntegrations.includes(typeIntegration) && !nfeIntegrations.includes(typeIntegration)) && (
              <>
                {(
                  isDefaultIntegration === typeIntegration ||
                  isDefaultIntegration === platformIntegrationsCircle ||
                  isDefaultIntegration === platformIntegrationsWithMoreOneStep
                )
                  ? (
                    <>
                      <SectionBox.Assembled
                        title={t('In.WebHook.InitialAction.title')}
                        subtitle={`${t('In.WebHook.InitialAction.subtitle')} ${
                          typeIntegrationFormatted
                        }`}
                        rootClassName="py-8"
                      >
                        <div className="flex flex-col gap-4 mb-10">
                         <div className="flex flex-col gap-4 mb-10">
                           <Label className="font-medium flex w-full gap-1 items-center">
                             {t('In.WebHook.InitialAction.label')}{' '}
                             <small className="text-primary-800 text-base">*</small>
                           </Label>
                           <Select
                             items={typeIntegration === 'activecampaignout' ? actionsActiveCampaignData : actionsData}
                             placeholder={t('selectPlaceholder')}
                             onChange={e => setValue('trigger', e)}
                             variant="custom"
                             error={'trigger' in errors}
                           />
                         </div>
                         {typeIntegration === 'activecampaignout' && trigger === 'LEAD_CREATED' && (
                            <div className="flex flex-col gap-4 mb-10">
                              <Label className="font-medium flex w-full gap-1 items-center">
                                {t('In.funnels')}{' '}
                                <small className="text-primary-800 text-base">*</small>
                              </Label>
                              <Select
                                items={funnelsData}
                                placeholder={t('selectPlaceholder')}
                                onChange={e => setValue('funnelId', e)}
                                variant="custom"
                                error={'funnelId' in errors}
                              />
                            </div>
                         )}
                         {typeIntegration !== 'activecampaignout' && (
                            <div className="flex justify-between items-center">
                              <div>
                                <Label className="font-medium">
                                  {t('In.WebHook.InitialAction.switchlabel')}
                                </Label>
                                <p className="text-xs font-medium text-gray-500">
                                  {t('In.WebHook.InitialAction.labelsubtitle')}
                                </p>
                              </div>
                              <Switch
                                enabled={watch('active')}
                                onChange={(e) => {
                                  setValue('active', e)
                                }}
                              />
                            </div>
                         )}
                        </div>
                      </SectionBox.Assembled>
                    </>
                    )
                  : typeIntegration === 'startbet'
                    ? (
                    <SectionBox.Assembled
                      title={t('setting')}
                      subtitle={t('settingDescription')}
                      rootClassName="py-8"
                    >
                      <div className="flex flex-col gap-4 mb-10">
                        <Label className="font-medium">{t('In.affiliateCode')}</Label>
                        <Input.Field
                          placeholder={t('In.affiliateCodePlaceholder')}
                          error={'affiliateCode' in errors}
                          {...register('affiliateCode')}
                        />
                      </div>
                    </SectionBox.Assembled>
                      )
                    : (
                      <SectionBox.Assembled
                        title={t('setting')}
                        subtitle={t('settingDescription')}
                        rootClassName="py-8"
                      >
                        <div className="flex flex-col gap-4 mb-10">
                          <Label className="font-medium">{typeIntegration === 'yampi' ? t('In.secretKeyWebhook') : t('In.token')}</Label>
                          <Input.Field
                            placeholder={typeIntegration === 'yampi' ? t('In.secretKeyWebhookPlaceholder') : t('In.tokenPlaceholder')}
                            error={'token' in errors}
                            {...register('token')}
                        />
                        </div>
                        {typeIntegration === 'yampi' && (
                          <>
                            <div className="flex flex-col gap-4 mb-10">
                              <Label className="font-medium">{t('In.alias')}</Label>
                              <Input.Field
                                placeholder={t('In.aliasPlaceholder')}
                                error={'alias' in errors}
                                {...register('alias')}
                              />
                            </div>
                            <div className="flex flex-col gap-4 mb-10">
                              <Label className="font-medium">{t('In.tokenApi')}</Label>
                              <Input.Field
                                placeholder={t('In.tokenApiPlaceholder')}
                                error={'apiTokens' in errors}
                                {...register('apiTokens')}
                              />
                            </div>
                            <div className="flex flex-col gap-4 mb-10">
                              <Label className="font-medium">
                                {t('In.secretKeyApi')}
                              </Label>
                              <Input.Field
                                placeholder={t('In.secretKeyApiPlaceholder')}
                                error={'clientSecret' in errors}
                                {...register('clientSecret')}
                              />
                            </div>
                            <div className="flex justify-between items-center">
                              <div>
                                <Label className="font-medium">{t('In.receiveLeadsLabel')}</Label>
                                <p className="text-xs font-medium text-gray-500">
                                  {t('In.receiveLeadsPlaceholder')}
                                </p>
                              </div>
                              <Switch
                                enabled={watch('receiveLeads')}
                                onChange={(e) => {
                                  setValue('receiveLeads', e)
                                }}
                              />
                            </div>
                          </>
                        )}
                      </SectionBox.Assembled>
                      )
                }
              </>
              )}
          {typeIntegration === 'notadoinfoprodutor' && (
            <SectionBox.Assembled
              title={t('setting')}
              subtitle={t('settingDescription')}
              rootClassName="py-8"
            >
              <Label className="cm-label font-medium mb-4">
                {t('Out.token')}
                <small className="text-primary-800 text-base">*</small>
              </Label>
              <div className="flex mb-10">
                <Input.Adornment className="rounded-r-none rounded-l-[32px] border-r-0 px-6 py-4 bg-white cm-input-medium cm-input-solid-primary">
                  Bearer
                </Input.Adornment>
                <Input.Field
                  className="rounded-l-none shadow-none"
                  placeholder={t('Out.tokenPlaceholder')}
                  error={'bearerToken' in errors}
                  {...register('bearerToken')}
                />
              </div>
              <div className="flex flex-col gap-4 mb-10">
                <Label className="font-medium flex w-full gap-1 items-center">
                  {t('In.WebHook.InitialAction.company')}{' '}
                  <small className="text-primary-800 text-base">*</small>
                </Label>
                <Select
                  items={companiesData}
                  placeholder={t('selectPlaceholder')}
                  onChange={e => setValue('empresaUuid', e)}
                  variant="custom"
                  error={'empresaUuid' in errors}
                />
              </div>
            </SectionBox.Assembled>
          )}
          {typeIntegration === 'activecampaignout' && (
            <SectionBox.Assembled
              title={t('setting')}
              subtitle={t('settingDescription')}
              rootClassName="py-8"
            >
              <div className="flex flex-col gap-4 mb-10">
                <Label className="font-medium">
                  {t('In.apiUrl')}
                </Label>
                <Input.Field
                  placeholder={t('In.apiUrlPlaceholder')}
                  error={'apiUrl' in errors}
                  {...register('apiUrl')}
                />
              </div>
              <div className="flex flex-col gap-4 mb-10">
                <Label className="font-medium">
                  {t('In.apiKey')}
                </Label>
                <Input.Field
                  placeholder={t('In.apiKeyPlaceholder')}
                  error={'apiKey' in errors}
                  {...register('apiKey')}
                />
              </div>
              {trigger === 'LEAD_CREATED' && (
                <div className="flex flex-col gap-4 mb-10">
                  <Label className="font-medium flex w-full gap-1 items-center">
                    {t('In.listsActiveCampaign')}{' '}
                    <small className="text-primary-800 text-base">*</small>
                  </Label>
                  <Select
                    items={listsActiveCampaignData}
                    placeholder={t('selectPlaceholder')}
                    onChange={e => setValue('listId', e)}
                    variant="custom"
                    error={'listId' in errors}
                  />
                </div>
              )}
            </SectionBox.Assembled>
          )}
          {(
            isDefaultIntegration === typeIntegration ||
            isDefaultIntegration === platformIntegrationsCircle ||
            isDefaultIntegration === platformIntegrationsWithMoreOneStep) &&
            typeIntegration !== 'clickmax' &&
            !receiveLeadsIntegrations.includes(typeIntegration) &&
            !nfeIntegrations.includes(typeIntegration) &&
            typeIntegration !== 'activecampaignout'
            ? (
              <SectionBox.Assembled
                title={t('setting')}
                subtitle={t('settingDescription')}
                rootClassName="py-8"
              >
              <>
                <div className="flex flex-col gap-4 mb-10">
                  <Label className="font-medium">
                    {t('In.nameLabel')}{' '}
                    <small className="text-primary-800 text-base">*</small>{' '}
                  </Label>
                  <Input.Field
                    placeholder={t('In.namePlaceholder')}
                    error={'name' in errors}
                    {...register('name')}
                  />
                </div>
                <Label className="font-medium w-full flex items-center gap-1">
                  {t('In.WebHook.title')}{' '}
                  <small className="text-primary-800 text-base">*</small>{' '}
                  <Tooltip
                    message={t('tooltipPlaceholder')}
                    side="right"
                    className="max-w-xs"
                  >
                    <Icons.CircleInfo />
                  </Tooltip>
                </Label>
                <p
                  className="text-sm font-medium text-gray-500"
                  dangerouslySetInnerHTML={{
                    __html: t('In.WebHook.subtitle').replace(
                      '/type/',
                      `<span style="text-transform: capitalize">${typeIntegration}</span>`
                    ),
                  }}
                />
                <Input.Field
                  placeholder={t('In.WebHook.placeholder')}
                  error={'url' in errors}
                  {...register('url')}
                  className="my-4"
                />
                <div className="flex justify-between w-full items-center">
                  <div className="flex items-center gap-4">
                    <span className="border rounded-lg border-solid border-gray-200">
                      {findCheckoutLogo('clickmax')}
                    </span>
                    {typeIntegration === 'circle' && (
                      <div className="flex items-center gap-4">
                        <Icons.ArrowRightIntegration width={16} height={12} />
                        {findCheckoutLogo(platformIntegrationsCircle)}
                      </div>
                    )}
                    {integrationsWithMoreOneStep.includes(typeIntegration) && (
                      <div className="flex items-center gap-4">
                        <Icons.ArrowRightIntegration width={16} height={12} />
                        {findCheckoutLogo(platformIntegrationsWithMoreOneStep)}
                      </div>
                    )}
                    <Icons.ArrowRightIntegration width={16} height={12} />
                    {findCheckoutLogo(typeIntegration)}
                  </div>
                  <Button
                    onClick={onIntegrationTest}
                    variant="outlined"
                    type="button"
                    className="h-[48px] min-w-[184px] text-sm font-semibold"
                  >
                    {t('In.WebHook.InitialAction.testingbutton')}
                  </Button>
                </div>
              </>
            </SectionBox.Assembled>
              )
            : (
            <SectionBox.Assembled
              title={t('data')}
              subtitle={t('dataDescription')}
              rootClassName="py-8"
            >
              <div className="flex flex-col gap-4 mb-10">
                <Label className="font-medium">
                  {t('In.nameLabel')}{' '}
                  <small className="text-primary-800 text-base">*</small>{' '}
                </Label>
                <Input.Field
                  placeholder={t('In.namePlaceholder')}
                  error={'name' in errors}
                  {...register('name')}
                />
              </div>
              <div className="flex justify-between items-center">
                <div>
                  <Label className="font-medium">{t('In.statusLabel')}</Label>
                  <p className="text-xs font-medium text-gray-500">
                    {t('In.statusPlaceholder')}
                  </p>
                </div>
                <Switch
                  enabled={watch('active')}
                  onChange={(e) => {
                    setValue('active', e)
                  }}
                />
              </div>
            </SectionBox.Assembled>
              )}
        </>
        )
      }
      <ExceededModal />
      {(
        (
          isDefaultIntegration === typeIntegration ||
          isDefaultIntegration === platformIntegrationsCircle ||
          isDefaultIntegration === platformIntegrationsWithMoreOneStep
        ) &&
        !receiveLeadsIntegrations.includes(typeIntegration) &&
        typeIntegration !== 'notadoinfoprodutor')
        ? (
        <div className="flex justify-between w-full pr-6">
          <span className="flex gap-2 items-center">
            {isButtonDisabled
              ? (
              <Icons.CheckCircleFilled2 />
                )
              : (
              <Icons.CheckCircle />
                )}
            <Label className="font-semibold">
              {t('In.WebHook.InitialAction.completeinformations')}
            </Label>
          </span>
          <Button
            type="submit"
            disabled={isButtonDisabled}
            className="h-12 min-w-[288px] text-sm font-semibold"
          >
            {t('createWebhook')}
          </Button>
        </div>
          )
        : (
        <div className="flex justify-end pr-6">
          <Button
            type="submit"
            disabled={isLoading}
            className="h-12 min-w-[288px] text-sm font-semibold"
          >
            {t('create')}
          </Button>
        </div>
          )}

      <div className="flex w-full justify-center items-center">
        <ElevioModal
          category="Integrações"
          categoryId={ElevioCategories.WEBHOOK}
        />
      </div>

      <GuideModal selectedPlatform={platformIntegrationsCircle}/>
    </form>
  )
}
