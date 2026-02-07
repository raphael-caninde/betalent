import { Button, Icons, Input, Label, SectionBox, Select } from '@clickmax/ui'
import {
  browsers as browsersConf,
  countries as countriesConf,
  platforms as platformsConf,
} from '@clickmax/ui-config'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate, useParams } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import ErrorText from '@/components/atoms/error-text'
import IconsAtoms from '@/components/atoms/icons'
import Switch from '@/components/atoms/switch'
import Tooltip from '@/components/atoms/tooltip'
import Typography from '@/components/atoms/typography'
import ElevioModal from '@/components/molecules/elevio-modal'
import IpAddressInput from '@/components/molecules/ip-address-input'
import RadioGroup from '@/components/molecules/radio-group'
import SelectTags from '@/components/molecules/select-tags'
import SwitchGroup from '@/components/molecules/switch-group'
import { StepsCreateCloakers } from '@/constants/steps-create-cloakers'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import CloakerSchema from '@/schemas/cloaker'
import type { CloakerPayload, PlatformType } from '@/services/cloakers/cloakers-contracts'
import { useCreateCloakerMutation } from '@/services/cloakers/use-cloaker-mutation'
import { useFilterDomainsQuery, useFilterPagesQuery } from '@/services/filters/use-filter-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { cloakerFiltersActions, cloakerFiltersStore } from '@/store/ducks/cloaker-filters'
import {
  parseArrayToNameAndValue,
  parseNameAndValueToString,
  parseStringToNameAndValue,
} from '@/utils/parsers'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

const countries = parseArrayToNameAndValue(Object.entries(countriesConf))
const browsers = parseStringToNameAndValue(Object.keys(browsersConf))
const platforms = parseStringToNameAndValue(Object.keys(platformsConf))

export default function CreateCloaker() {
  const { t: translations } = useTranslation()
  const t = translations('CreateCloaker', { returnObjects: true })
  const tNeutral = translations('CreateCloaker.NeutralPage', {
    returnObjects: true,
  })
  const tAd = translations('CreateCloaker.AdvertisingPage', {
    returnObjects: true,
  })
  const tCampaign = translations('CreateCloaker.Campaign', {
    returnObjects: true,
  })
  const tFilters = translations('CreateCloaker.Filters', {
    returnObjects: true,
  })
  const tErrors = translations('SchemaErrors', { returnObjects: true })

  const [domainName, setDomainName] = useState('')
  const [accessTypeAdvertising, setAccessTypeAdvertising] = useState<string | number>('embed')
  const [accessType, setAccessType] = useState<string | number | null>(null)
  const [url, setUrl] = useState(false)

  const navigate = useNavigate()
  const params = useParams({ strict: false })
  const cloakerRoute = params?.cloakerId
  const { projectSlug, orgSlug } = useRouterHook()
  const { data: domains } = useFilterDomainsQuery({ projectSlug })

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const { createCloaker } = useSnapshot(cloakerFiltersStore)

  const { data: me } = useUserQuery()
  const access = me?.access
  const { data: pages } = useFilterPagesQuery({ projectSlug })
  const { mutate: createCloakerMutation, isPending: isCreationPending } = useCreateCloakerMutation()

  const {
    formState: { errors },
    setValue,
    register,
    clearErrors,
    watch,
    reset,
    handleSubmit,
  } = useForm<CloakerPayload>({
    mode: 'all',
    resolver: zodResolver(CloakerSchema.create),
    defaultValues: {
      name: '',
      domainId: '',
      route: '',
      neutralPageType: '',
      neutralPageId: null,
      neutralPageUrl: null,
      clicks: true,
      adPageType: '',
      adPageId: null,
      adPageUrl: null,
      options: {
        clicksToForceNeutralPageUpTo: 50,
        blockWithoutUTM: false,
        disableBackButton: false,
        disableBackButtonOriginal: false,
        replaceBackButtonUrl: null,
        disableRightClick: false,
        fixDestinationLinkForRepeatedHits: false,
      },
      filters: {
        blockedOS: [],
        blockedBrowsers: [],
        blockedCountries: [],
        blockedIPs: [],
        blockedPlatforms: [],
      },
      active: true,
    },
  })

  const route = watch('route')
  const blockedOS = watch('filters.blockedOS') ?? []
  const active = watch('active')
  const clicks = watch('clicks')
  const clicksToForceNeutralPageUpTo = watch('options.clicksToForceNeutralPageUpTo')

  function toggleFiltersSwitch(_: boolean, platform: PlatformType) {
    cloakerFiltersActions.setCreating()
    const newCloakerBlockedOS = blockedOS ?? []
    const index = newCloakerBlockedOS?.indexOf(platform)

    if (index === -1) {
      newCloakerBlockedOS.push(platform)
    } else {
      newCloakerBlockedOS.splice(index, 1)
    }

    setValue('filters.blockedOS', newCloakerBlockedOS)
  }

  const onSubmit = handleSubmit((payload) => {
    if (typeof payload?.clicks === 'undefined' || payload?.clicks === false) {
      payload.clicks = false
      payload.options.clicksToForceNeutralPageUpTo = 0
    }

    createCloakerMutation(
      {
        ...payload,
        projectSlug,
        cloakerRoute,
        options: {
          ...payload.options,
          replaceBackButtonUrl: payload?.options.replaceBackButtonUrl ?? '',
        },
        active: payload?.active ?? true,
      },
      {
        onSuccess: () => {
          appToast.success({
            title: tFilters.Toast.title,
            description: tFilters.Toast.description,
          })

          void navigate({ to: `/${orgSlug}/settings/cloakers` })
        },
      },
    )
  })

  useEffect(() => {
    reset()

    if (createCloaker.step.campaign.route) {
      setValue('route', createCloaker.step.campaign.route)
    }
    if (createCloaker.step.campaign.domainName) {
      setValue('domainId', createCloaker.step.campaign.domainId || '')
      setDomainName(createCloaker.step.campaign.domainName)
    }

    if (createCloaker.step.neutralPage.neutralPageType) {
      setValue('neutralPageType', createCloaker.step.neutralPage.neutralPageType || '')
      setAccessType(createCloaker.step.neutralPage.neutralPageType !== 'page' ? 'url' : 'page')
    }

    setValue('neutralPageUrl', createCloaker.step.neutralPage.neutralPageUrl || null)

    if (createCloaker.step.neutralPage.neutralPageId) {
      setValue('neutralPageId', createCloaker.step.neutralPage.neutralPageId || null)
    }

    setAccessTypeAdvertising(
      createCloaker.step.advertisingPage.adPageType !== 'page' ? 'url' : 'page',
    )
    setValue('adPageId', createCloaker.step.advertisingPage.adPageId || null)
    setValue('adPageType', createCloaker.step.advertisingPage.adPageType)
    setValue('adPageUrl', createCloaker.step.advertisingPage.adPageUrl || null)
    setValue(
      'options.disableRightClick',
      createCloaker.step.advertisingPage.options.disableRightClick,
    )
    setValue(
      'options.disableBackButton',
      createCloaker.step.advertisingPage.options.disableBackButton === 'url'
        ? false
        : createCloaker.step.advertisingPage.options.disableBackButton,
    )
    setValue('options.blockWithoutUTM', createCloaker.step.advertisingPage.options.blockWithoutUTM)
    setValue(
      'options.fixDestinationLinkForRepeatedHits',
      createCloaker.step.advertisingPage.options.fixDestinationLinkForRepeatedHits,
    )
    setValue(
      'options.replaceBackButtonUrl',
      createCloaker.step.advertisingPage.options.replaceBackButtonUrl || null,
    )
  }, [])

  const accessTypeList = [
    {
      id: 'page',
      title: tNeutral.neutralOption1,
    },
    {
      id: 'url',
      title: tNeutral.neutralOption2,
    },
  ]

  const actionsTypeList = [
    {
      id: 'embed',
      title: (
        <span className="flex gap-4">
          <span>{tNeutral.actionOption1}</span>
          <span className="max-h-fit rounded-full bg-[#95ff00] px-2 py-[7px] font-semibold text-[#1F2123] text-xs">
            {tNeutral.actionOptionFlag}
          </span>
        </span>
      ),
    },
    {
      id: 'redirect',
      title: tNeutral.actionOption2,
    },
  ]

  const optionsButton = [
    {
      id: false,
      title: tAd.Button.enableButton,
    },
    {
      id: true,
      title: tAd.Button.disableButton,
    },
    {
      id: 'url',
      title: tAd.Button.replaceUrl,
    },
  ]

  const selectedBlockedCountries = parseStringToNameAndValue([])
  const selectedBlockedBrowsers = parseStringToNameAndValue([])
  const selectedBlockedIPs = parseStringToNameAndValue([])
  const selectedBlockedPlatforms = parseStringToNameAndValue([])

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <SectionBox.Assembled title={tCampaign.title} subtitle={tCampaign.description}>
        <div className="flex flex-col gap-8">
          <div className="relative mb-8 flex flex-col gap-2">
            <Label
              htmlFor="name"
              className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
              required
            >
              {tCampaign.cloakerName}
            </Label>

            <Input.Field
              id="name"
              version="simple"
              {...register('name', {
                onChange: (e) => {
                  cloakerFiltersActions.setCreating()
                  cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.NEUTRALPAGE, {
                    campaign: {
                      name: e.target.value,
                      domainId: createCloaker.step.campaign.domainId || null,
                      route: e.target.value?.replaceAll(' ', '-')?.toLowerCase() || null,
                      status: createCloaker.step.campaign.status,
                    },
                  })
                  setValue('name', e.target.value)
                  setValue('route', e.target.value?.replaceAll(' ', '-')?.toLowerCase())
                  clearErrors('name')
                  clearErrors('route')
                },
              })}
              defaultValue={createCloaker.step[StepsCreateCloakers.CAMPAIGN].name || ''}
              error={'name' in errors}
              placeholder={tCampaign.cloakerNamePlaceholder}
            />
            {errors?.name?.message && (
              <div className="lef-0 absolute top-full">
                <ErrorText>{tErrors[errors.name?.message as keyof typeof tErrors]}</ErrorText>
              </div>
            )}
          </div>
        </div>

        <div className="mb-2 flex flex-col gap-2">
          <Label
            htmlFor="domainId"
            className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
            required
          >
            {tCampaign.domain}
          </Label>

          <div className="flex items-center gap-2">
            <Select.Root
              {...register('domainId')}
              items={
                domains?.map((item) => ({
                  ...item,
                  value: item.name,
                })) || []
              }
              onSelectedItemChange={({ selectedItem }) => {
                setValue('domainId', String(selectedItem?.id) || '')
                setDomainName(selectedItem?.value || '')
                cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.NEUTRALPAGE, {
                  campaign: {
                    ...createCloaker.step.campaign,
                    domainName: selectedItem?.value,
                  },
                })
                clearErrors('domainId')
              }}
            >
              <div className="menu-scroll relative flex-1">
                <input ref={register('domainId').ref} className="absolute h-0 w-0" />
                <Select.Button
                  {...register('domainId')}
                  placeholder={tCampaign.domainPlaceholder}
                  hasError={'domainId' in errors}
                  className={cn(
                    'flex items-center gap-4 rounded-xl px-6 py-3.5 shadow-box-shadow',
                    errors.domainId ? 'border border-red-500' : 'border-none',
                  )}
                >
                  {({ isOpen, selectedItem }) => (
                    <>
                      <p className="max-w-[200px] truncate font-normal text-sm">
                        {selectedItem ? selectedItem?.value : tCampaign.domainPlaceholder}
                      </p>
                      {
                        <Icons.ArrowDown
                          width={16}
                          height={16}
                          className={cn(
                            'stroke-[#989EA4]',
                            !isOpen
                              ? 'rotate-0 transition-transform'
                              : 'rotate-180 transition-transform',
                          )}
                        />
                      }
                    </>
                  )}
                </Select.Button>

                <Select.List className="max-h-[250px] rounded-lg bg-white p-0 shadow-box-shadow">
                  {({ highlightedIndex, getItemProps, items }) =>
                    items.map((item, index) => (
                      <li
                        className="cm-select-item flex h-[56px] items-center gap-4 p-6"
                        key={item.id}
                        data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                        {...getItemProps({
                          item: {
                            id: item.id,
                            value: item.value,
                            name: item.value,
                          },
                          index,
                        })}
                      >
                        <div className="w-full text-start">
                          <p className="max-w-[220px] truncate font-semibold text-base text-heading">
                            {item?.value}
                          </p>
                        </div>
                      </li>
                    ))
                  }
                </Select.List>
                {errors?.domainId?.message && (
                  <div className="lef-0 absolute top-full">
                    <ErrorText>
                      {tErrors[errors.domainId?.message as keyof typeof tErrors]}
                    </ErrorText>
                  </div>
                )}
              </div>
            </Select.Root>

            <div className="relative flex flex-1 rounded-xl shadow-box-shadow">
              <Input.Adornment
                className="rounded-r-none rounded-l-[32px] border-r-0 bg-white px-6 py-4"
                error={'route' in errors}
              >
                <IconsAtoms.SlashBar height={16} width={6} className="stroke-[#7A8696]" />
              </Input.Adornment>
              <Input.Field
                {...register('route')}
                error={'route' in errors}
                version="simple"
                className="rounded-l-none shadow-none"
                placeholder={tCampaign.urlPlaceholder}
                id="route"
                onChange={(e) => {
                  cloakerFiltersActions.setCreating()
                  cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.CAMPAIGN, {
                    campaign: {
                      ...createCloaker.step.campaign,
                      route: e.target.value?.replace(/ /g, '-')?.toLowerCase(),
                    },
                  })
                  setValue('route', e.target.value?.replace(/ /g, '-')?.toLowerCase())
                  e.target.value = e.target.value?.replace(/ /g, '-')?.toLowerCase()
                  clearErrors('route')
                }}
              />
              {errors?.route?.message && (
                <div className="lef-0 absolute top-full">
                  <ErrorText>{tErrors[errors.route?.message as keyof typeof tErrors]}</ErrorText>
                </div>
              )}
            </div>
          </div>

          {domainName && route && (
            <div className="flex w-full justify-between rounded-xl bg-details-hover2 p-6 font-medium text-[#03A0F0] text-base">
              <p id="linkUrl">
                https://{domainName}/{route}
              </p>
              <Tooltip message="Copiado" side="bottom" open={openTooltip[0]}>
                <Icons.Copy
                  width={24}
                  height={24}
                  className="cursor-pointer stroke-[#03A0F0]"
                  onClick={() => handleTooltipCopy(`https://${domainName}/${route}`)}
                />
              </Tooltip>
            </div>
          )}
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled title={tNeutral.neutralPage} subtitle={tNeutral.neutralPageDescription}>
        <div className="flex flex-col gap-6 rounded-xl p-6 shadow-box-shadow">
          <div className="flex w-full justify-between rounded-full bg-[#EFEFF0] p-1">
            <button
              type="button"
              onClick={() => {
                setValue('neutralPageType', 'page')
                setValue('neutralPageUrl', '')
                setAccessType(accessTypeList[0]?.id ?? '')
                cloakerFiltersActions.setCloakerPages({
                  neutralPageType: 'page',
                })
                clearErrors('neutralPageUrl')
              }}
              className={cn(
                'flex w-full items-center justify-center rounded-full py-2 font-medium text-sm',
                accessType === accessTypeList[0]?.id ? 'bg-[#313335] text-white' : 'text-gray-500',
              )}
            >
              {accessTypeList[0]?.title || ''}
            </button>
            <button
              type="button"
              onClick={() => {
                setValue('neutralPageType', 'embed')
                setValue('neutralPageId', '')
                setAccessType('embed')
                setAccessType(accessTypeList[1]?.id ?? '')
                cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.NEUTRALPAGE, {
                  neutralPage: {
                    neutralPageType: 'url',
                    clicks: createCloaker.step.neutralPage.clicks,
                    options: createCloaker.step.neutralPage.options,
                  },
                })
                clearErrors('neutralPageId')
              }}
              className={cn(
                'flex w-full items-center justify-center rounded-full py-2 font-medium text-sm',
                accessType === accessTypeList[1]?.id ? 'bg-[#313335] text-white' : 'text-gray-500',
              )}
            >
              {accessTypeList[1]?.title || ''}
            </button>
          </div>

          {accessType === 'page' && (
            <div className="w-full max-w-[822px]">
              <Select.Root
                items={
                  pages?.map((item) => ({
                    ...item,
                    value: item.name,
                  })) || []
                }
                onSelectedItemChange={({ selectedItem }) => {
                  setValue('neutralPageId', String(selectedItem?.id) || '')
                  cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.NEUTRALPAGE, {
                    neutralPage: {
                      neutralPageId: String(selectedItem?.id),
                      neutralPageType: createCloaker.step.neutralPage.neutralPageType,
                      clicks: createCloaker.step.neutralPage.clicks,
                      options: createCloaker.step.neutralPage.options,
                    },
                  })
                  cloakerFiltersActions.setCreating()
                  clearErrors('neutralPageId')
                }}
              >
                <div className="menu-scroll relative flex-1">
                  <input ref={register('neutralPageId').ref} className="absolute h-0 w-0" />
                  <Select.Button
                    placeholder={tNeutral.pageUrl}
                    hasError={'neutralPageId' in errors}
                    className={cn(
                      'flex items-center gap-4 rounded-xl px-6 py-3.5 shadow-box-shadow',
                      errors.neutralPageId ? 'border border-red-500' : 'border-none',
                    )}
                  >
                    {({ isOpen, selectedItem }) => {
                      return (
                        <>
                          <p className="font-normal text-sm">
                            {selectedItem ? selectedItem?.value : tNeutral.pageUrl}
                          </p>
                          {
                            <Icons.ArrowDown
                              width={16}
                              height={16}
                              className={cn(
                                'stroke-[#989EA4]',
                                !isOpen
                                  ? 'rotate-0 transition-transform'
                                  : 'rotate-180 transition-transform',
                              )}
                            />
                          }
                        </>
                      )
                    }}
                  </Select.Button>
                  <Select.List className="max-h-[250px] rounded-xl bg-white p-0 shadow-box-shadow">
                    {({ highlightedIndex, getItemProps, items }) =>
                      items.map((item, index) => (
                        <li
                          className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                          key={item.id}
                          data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                          {...getItemProps({
                            item: {
                              id: item.id,
                              value: item.value,
                              name: item.value,
                            },
                            index,
                          })}
                        >
                          <div className="w-full text-start">
                            <p className="font-semibold text-base text-heading">{item?.value}</p>
                          </div>
                        </li>
                      ))
                    }
                  </Select.List>
                  {errors?.neutralPageId?.message && (
                    <div className="lef-0 absolute top-full">
                      <ErrorText>
                        {tErrors[errors.neutralPageId?.message as keyof typeof tErrors]}
                      </ErrorText>
                    </div>
                  )}
                </div>
              </Select.Root>
            </div>
          )}

          {accessType === 'url' && (
            <div className="flex w-full max-w-[822px] flex-col">
              <div className="relative flex flex-1 rounded-xl shadow-box-shadow">
                <Input.Adornment
                  className="rounded-r-none rounded-l-[32px] border-r-0 bg-white px-6 py-4"
                  error={'neutralPageUrl' in errors}
                >
                  <IconsAtoms.Linked width={14} height={14} className="stroke-[#989EA4]" />
                </Input.Adornment>
                <Input.Field
                  {...register('neutralPageUrl')}
                  defaultValue={createCloaker.step.neutralPage.neutralPageUrl}
                  error={'neutralPageUrl' in errors}
                  className="rounded-l-none shadow-none"
                  version="simple"
                  placeholder={tNeutral.urlExternalPlaceholder}
                  id="neutralPageUrl"
                  onChange={(e) => {
                    cloakerFiltersActions.setCreating()
                    cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.NEUTRALPAGE, {
                      neutralPage: {
                        neutralPageType: createCloaker.step.neutralPage.neutralPageType,
                        neutralPageUrl: e.target.value,
                        clicks: createCloaker.step.neutralPage.clicks,
                        options: createCloaker.step.neutralPage.options,
                      },
                    })
                    setValue('neutralPageUrl', e.target.value)
                    clearErrors('neutralPageUrl')
                  }}
                />
                {errors?.neutralPageUrl?.message && (
                  <div className="lef-0 absolute top-full">
                    <ErrorText>
                      {tErrors[errors.neutralPageUrl?.message as keyof typeof tErrors]}
                    </ErrorText>
                  </div>
                )}
              </div>
              <div className="mt-6 flex flex-col gap-6 rounded-xl p-6 shadow-box-shadow">
                <p className="font-bold text-[#565C61] text-xl">{tNeutral.actionDescription}</p>
                <RadioGroup
                  itens={actionsTypeList}
                  value={createCloaker.step.neutralPage.neutralPageType}
                  onChange={(value) => {
                    cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.NEUTRALPAGE, {
                      neutralPage: {
                        neutralPageType: value as 'url' | 'page',
                        clicks: createCloaker.step.neutralPage.clicks,
                        options: createCloaker.step.neutralPage.options,
                      },
                    })
                    setValue('neutralPageType', String(value))
                    cloakerFiltersActions.setCreating()
                    clearErrors('neutralPageType')
                  }}
                  className="w-full"
                />
              </div>
            </div>
          )}

          {(access?.features?.cloakers === 'advanced' || access?.legacy) && (
            <div className="flex flex-col gap-6">
              <div className="flex gap-3 rounded-xl p-5 shadow-box-shadow">
                <div className="flex flex-col">
                  <Typography.Body className="text-heading">{tNeutral.flowOption1}</Typography.Body>
                  <Typography.Body className="text-[#989EA4]">
                    {tNeutral.flowDescription1}
                  </Typography.Body>
                </div>
                <Switch
                  enabled={clicks}
                  onChange={(e) => {
                    cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.NEUTRALPAGE, {
                      neutralPage: {
                        ...createCloaker.step.neutralPage,
                        clicks: e,
                      },
                    })
                    setValue('clicks', e)
                    cloakerFiltersActions.setCreating()
                    clearErrors('clicks')
                  }}
                />
              </div>
              {clicks && (
                <div className="relative w-full px-4">
                  <input
                    type="range"
                    min="0"
                    max="500"
                    value={clicksToForceNeutralPageUpTo}
                    onChange={(e) => {
                      cloakerFiltersActions.setCreating()
                      setValue('options.clicksToForceNeutralPageUpTo', Number(e.target.value))
                      cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.NEUTRALPAGE, {
                        neutralPage: {
                          ...createCloaker.step.neutralPage,
                          options: {
                            ...createCloaker.step.neutralPage.options,
                            clicksToForceNeutralPageUpTo: e.target.value,
                          },
                        },
                      })
                      clearErrors('options.clicksToForceNeutralPageUpTo')
                    }}
                    className="h-2 w-full appearance-none rounded-lg bg-gray-200 accent-green-500 outline-none"
                    style={{
                      background: `linear-gradient(to right, #7FFF00 0%, #7FFF00 ${
                        clicksToForceNeutralPageUpTo / 5
                      }%, #E5E7EB ${clicksToForceNeutralPageUpTo / 5}%, #E5E7EB 100%)`,
                    }}
                  />
                  <div className="mt-1 flex justify-between text-gray-400 text-sm">
                    <span>0</span>
                    <span>100</span>
                    <span>200</span>
                    <span>300</span>
                    <span>400</span>
                    <span>500</span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled title={tAd.advertisingPage} subtitle={tAd.advertisingPageDescription}>
        <div className="flex flex-col gap-6 rounded-xl p-5 shadow-box-shadow">
          <div className="flex w-full justify-between rounded-full bg-[#EFEFF0] p-1">
            <button
              type="button"
              onClick={() => {
                setValue('adPageType', 'page')
                setValue('adPageUrl', '')
                setAccessTypeAdvertising('page')
                cloakerFiltersActions.setCloakerPages({
                  adPageType: 'page',
                })
                clearErrors('adPageUrl')
              }}
              className={cn(
                'flex w-full items-center justify-center rounded-full py-2 font-medium text-sm',
                accessTypeAdvertising === 'page' ? 'bg-[#313335] text-white' : 'text-gray-500',
              )}
            >
              {t.AdvertisingPage.page}
            </button>
            <button
              type="button"
              onClick={() => {
                setValue('adPageType', 'embed')
                setValue('adPageId', '')
                setAccessTypeAdvertising('embed')
                cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.NEUTRALPAGE, {
                  advertisingPage: {
                    ...createCloaker.step.advertisingPage,
                    adPageType: 'embed',
                  },
                })
                setAccessTypeAdvertising('embed')
                clearErrors('adPageId')
              }}
              className={cn(
                'flex w-full items-center justify-center rounded-full py-2 font-medium text-sm',
                accessTypeAdvertising === 'embed' ? 'bg-[#313335] text-white' : 'text-gray-500',
              )}
            >
              {t.AdvertisingPage.url}
            </button>
          </div>

          {accessTypeAdvertising === 'page' && (
            <div className="w-full max-w-[822px]">
              <Select.Root
                items={
                  pages?.map((item) => ({
                    ...item,
                    value: item.name,
                  })) || []
                }
                onSelectedItemChange={({ selectedItem }) => {
                  setValue('adPageId', String(selectedItem?.id))
                  cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.NEUTRALPAGE, {
                    advertisingPage: {
                      adPageId: String(selectedItem?.id),
                      adPageType: createCloaker.step.advertisingPage.adPageType,
                      options: createCloaker.step.advertisingPage.options,
                    },
                  })
                  cloakerFiltersActions.setCreating()
                  clearErrors('adPageId')
                }}
              >
                <div className="menu-scroll relative flex-1">
                  <input ref={register('adPageId').ref} className="absolute h-0 w-0" />
                  <Select.Button
                    placeholder={tAd.pageUrl}
                    hasError={'adPageId' in errors}
                    className={cn(
                      'flex items-center gap-4 rounded-xl px-6 py-3.5 shadow-box-shadow',
                      errors.adPageId ? 'border border-red-500' : 'border-none',
                    )}
                  >
                    {({ isOpen, selectedItem }) => (
                      <>
                        <p className="font-normal text-sm">
                          {selectedItem ? selectedItem?.value : tAd.pageUrl}
                        </p>
                        {
                          <Icons.ArrowDown
                            width={16}
                            height={16}
                            className={cn(
                              'stroke-[#989EA4]',
                              !isOpen
                                ? 'rotate-0 transition-transform'
                                : 'rotate-180 transition-transform',
                            )}
                          />
                        }
                      </>
                    )}
                  </Select.Button>
                  <Select.List className="max-h-[250px] rounded-xl bg-white p-0 shadow-box-shadow">
                    {({ highlightedIndex, getItemProps, items }) =>
                      items.map((item, index) => (
                        <li
                          className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                          key={item.id}
                          data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                          {...getItemProps({
                            item: {
                              id: item.id,
                              value: item.value,
                              name: item.value,
                            },
                            index,
                          })}
                        >
                          <div className="w-full text-start">
                            <p className="font-semibold text-base text-heading">{item?.value}</p>
                          </div>
                        </li>
                      ))
                    }
                  </Select.List>
                  {errors?.adPageId?.message && (
                    <div className="lef-0 absolute top-full">
                      <ErrorText>
                        {tErrors[errors.adPageId?.message as keyof typeof tErrors]}
                      </ErrorText>
                    </div>
                  )}
                </div>
              </Select.Root>
            </div>
          )}

          {accessTypeAdvertising === 'embed' && (
            <div className="flex w-full max-w-[822px] flex-col">
              <div className="relative flex flex-1 rounded-xl border-none shadow-box-shadow">
                <Input.Adornment
                  className="rounded-r-none rounded-l-[32px] border-r-0 bg-white px-6 py-4"
                  error={'adPageUrl' in errors}
                >
                  <IconsAtoms.Linked width={14} height={14} className="stroke-[#989EA4]" />
                </Input.Adornment>
                <Input.Field
                  {...register('adPageUrl')}
                  defaultValue={createCloaker.step.advertisingPage.adPageUrl}
                  error={'adPageUrl' in errors}
                  className="rounded-l-none shadow-none"
                  version="simple"
                  placeholder={tAd.urlExternalPlaceholder}
                  id="adPageUrl"
                  onChange={(e) => {
                    cloakerFiltersActions.setCreating()
                    setValue('adPageUrl', e.target.value)
                    cloakerFiltersActions.setCloakerPages({
                      adPageUrl: e.target.value,
                    })
                    clearErrors('adPageUrl')
                  }}
                />
                {errors?.adPageUrl?.message && (
                  <div className="lef-0 absolute top-full">
                    <ErrorText>
                      {tErrors[errors.adPageUrl?.message as keyof typeof tErrors]}
                    </ErrorText>
                  </div>
                )}
              </div>

              <div className="mt-6 flex flex-col gap-6 rounded-xl p-6 shadow-box-shadow">
                <Typography.Body className="text-heading">{tNeutral.label}</Typography.Body>
                <RadioGroup
                  itens={actionsTypeList}
                  value={createCloaker.step.neutralPage.neutralPageType}
                  onChange={(value) => {
                    cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.NEUTRALPAGE, {
                      advertisingPage: {
                        ...createCloaker.step.advertisingPage,
                        adPageType: value as 'url' | 'page',
                      },
                    })
                    setValue('adPageType', String(value))
                    cloakerFiltersActions.setCreating()
                    clearErrors('adPageType')
                  }}
                  className="w-full"
                />
              </div>
            </div>
          )}
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled title={tAd.Button.title} subtitle={tAd.Button.description}>
        <div className="flex gap-3 rounded-xl p-5 shadow-box-shadow">
          <RadioGroup
            itens={optionsButton}
            value={
              createCloaker.step[StepsCreateCloakers.ADVERTISINGPAGE].options
                .disableBackButtonOriginal
            }
            onChange={(selected) => {
              cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.ADVERTISINGPAGE, {
                options: { disableBackButtonOriginal: selected },
              })
              cloakerFiltersActions.setCreating()

              if (selected === 'url') {
                setValue('options.disableBackButton', false)
                setUrl(true)

                return
              }

              setValue(
                'options.disableBackButton',
                typeof selected === 'boolean' ? selected : false,
              )
              clearErrors('options.replaceBackButtonUrl')
              setValue('options.replaceBackButtonUrl', null)
              cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.ADVERTISINGPAGE, {
                options: { replaceBackButtonUrl: null },
              })
              setUrl(false)
            }}
          >
            {(url ||
              createCloaker.step[StepsCreateCloakers.ADVERTISINGPAGE].options
                .disableBackButtonOriginal === 'url') && (
              <div className="relative flex flex-1 rounded-xl shadow-box-shadow">
                <Input.Adornment className="rounded-r-none rounded-l-[32px] border-r-0 bg-white px-6 py-4">
                  <IconsAtoms.Linked width={14} height={14} className="stroke-[#989EA4]" />
                </Input.Adornment>
                <Input.Field
                  {...register('options.replaceBackButtonUrl')}
                  className="rounded-l-none shadow-none"
                  version="simple"
                  placeholder={tAd.Button.urlPlaceholder}
                  id="path"
                  onChange={(e) => {
                    cloakerFiltersActions.setCreating()
                    cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.ADVERTISINGPAGE, {
                      advertisingPage: {
                        ...createCloaker.step.advertisingPage,
                        options: {
                          ...createCloaker.step.advertisingPage.options,
                          replaceBackButtonUrl: e.target.value,
                        },
                      },
                    })
                    setValue('options.replaceBackButtonUrl', e.target.value)
                    clearErrors('options.replaceBackButtonUrl')
                  }}
                />
              </div>
            )}
          </RadioGroup>
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled title={tAd.Project.title} subtitle={tAd.Project.description}>
        <div className="flex flex-col gap-8 rounded-xl p-5 shadow-box-shadow">
          <div className="flex w-full items-center justify-between gap-6">
            <div>
              <Typography.Body className="text-[#374151]">{tAd.Project.pinLink}</Typography.Body>
              <Typography.Body className="text-[#989EA4]">
                {tAd.Project.pinLinkPlaceholder}
              </Typography.Body>
            </div>
            <Switch
              data-cy="fixed-link-switch"
              enabled={watch('options.fixDestinationLinkForRepeatedHits')}
              onChange={(active) => {
                cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.ADVERTISINGPAGE, {
                  advertisingPage: {
                    ...createCloaker.step.advertisingPage,
                    options: {
                      ...createCloaker.step.advertisingPage.options,
                      fixDestinationLinkForRepeatedHits: active,
                    },
                  },
                })
                cloakerFiltersActions.setCreating()
                setValue('options.fixDestinationLinkForRepeatedHits', active)
                clearErrors('options.fixDestinationLinkForRepeatedHits')
              }}
            />
          </div>
          <div className="flex w-full items-center justify-between gap-6">
            <div>
              <Typography.Body className="text-[#374151]">
                {tAd.Project.blockAccess}
              </Typography.Body>
              <Typography.Body className="text-[#989EA4]">
                {tAd.Project.blockAccessPlaceholder}
              </Typography.Body>
            </div>
            <Switch
              enabled={watch('options.blockWithoutUTM')}
              onChange={(active) => {
                cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.ADVERTISINGPAGE, {
                  advertisingPage: {
                    ...createCloaker.step.advertisingPage,
                    options: {
                      ...createCloaker.step.advertisingPage.options,
                      blockWithoutUTM: active,
                    },
                  },
                })
                cloakerFiltersActions.setCreating()
                setValue('options.blockWithoutUTM', active)
                clearErrors('options.blockWithoutUTM')
              }}
            />
          </div>
          <div className="flex w-full items-center justify-between gap-6">
            <div>
              <Typography.Body className="text-[#374151]">
                {tAd.Project.disableButton}
              </Typography.Body>
              <Typography.Body className="text-[#989EA4]">
                {tAd.Project.disableButtonPlaceholder}
              </Typography.Body>
            </div>
            <Switch
              enabled={watch('options.disableRightClick')}
              onChange={(active) => {
                setValue('options.disableRightClick', active)
                cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.ADVERTISINGPAGE, {
                  advertisingPage: {
                    ...createCloaker.step.advertisingPage,
                    options: {
                      ...createCloaker.step.advertisingPage.options,
                      disableRightClick: active,
                    },
                  },
                })
                cloakerFiltersActions.setCreating()
                clearErrors('options.disableRightClick')
              }}
            />
          </div>
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled
        title={tFilters.AccessRules.title}
        subtitle={tFilters.AccessRules.description}
      >
        <div className="flex w-full max-w-[822px] flex-col gap-2">
          <div className="w-full max-w-[822px]">
            <SelectTags
              placeholder={tFilters.AccessRules.placeholder}
              label={tFilters.AccessRules.blockedCountries}
              items={countries.map((item) => ({
                ...item,
                id: item.value,
              }))}
              selectedTags={selectedBlockedCountries}
              onChange={(items) => {
                setValue('filters.blockedCountries', parseNameAndValueToString(items))
                cloakerFiltersActions.setCreating()
                clearErrors('filters.blockedCountries')
              }}
            />
          </div>

          <div className="flex w-full flex-col rounded-lg p-4 shadow-box-shadow">
            <Typography.Body className="text-[#374151]">
              {tFilters.AccessRules.blockedOS}
            </Typography.Body>
            <Typography.Body className="text-[#989EA4]">
              {tFilters.AccessRules.blockedOSDescription}
            </Typography.Body>
            <div className="mt-4 flex flex-col gap-6">
              <SwitchGroup
                id="android-switch"
                label="Android"
                enabled={blockedOS?.includes('android')}
                onChange={(active) => toggleFiltersSwitch(active, 'android')}
              />
              <SwitchGroup
                label="iOS"
                enabled={blockedOS?.includes('iOS')}
                onChange={(active) => toggleFiltersSwitch(active, 'iOS')}
              />
              <SwitchGroup
                label="Linux"
                enabled={blockedOS?.includes('linux')}
                onChange={(active) => toggleFiltersSwitch(active, 'linux')}
              />
              <SwitchGroup
                label="MacOS"
                enabled={blockedOS?.includes('macOS')}
                onChange={(active) => toggleFiltersSwitch(active, 'macOS')}
              />
              <SwitchGroup
                label="Windows"
                enabled={blockedOS?.includes('windows')}
                onChange={(active) => toggleFiltersSwitch(active, 'windows')}
              />
            </div>
          </div>
        </div>
      </SectionBox.Assembled>

      {(access?.features?.cloakers !== 'basic' || access?.legacy) && (
        <SectionBox.Assembled
          title={tFilters.AdvancedOptions.title}
          subtitle={tFilters.AdvancedOptions.description}
        >
          <div className="flex w-full max-w-[822px] flex-col gap-6">
            <IpAddressInput
              placeholder={tFilters.AdvancedOptions.blockedIPsPlaceholder}
              label={tFilters.AdvancedOptions.blockedIPs}
              selectedTags={selectedBlockedIPs}
              onChangeTag={(items) => {
                setValue('filters.blockedIPs', parseNameAndValueToString(items))
                cloakerFiltersActions.setCreating()
                clearErrors('filters.blockedIPs')
              }}
            />

            <SelectTags
              placeholder={tFilters.AdvancedOptions.blockedUsersAgentsPlaceholder}
              label={tFilters.AdvancedOptions.blockedUsersAgents}
              items={browsers.map((item) => ({
                ...item,
                id: item.value,
              }))}
              selectedTags={selectedBlockedBrowsers}
              onChange={(items) => {
                setValue('filters.blockedBrowsers', parseNameAndValueToString(items))
                cloakerFiltersActions.setCreating()
                clearErrors('filters.blockedBrowsers')
              }}
            />

            <SelectTags
              placeholder={tFilters.AdvancedOptions.blockedProvidersPlaceholder}
              label={tFilters.AdvancedOptions.blockedProviders}
              items={platforms.map((item) => ({
                ...item,
                id: item.value,
              }))}
              selectedTags={selectedBlockedPlatforms}
              onChange={(items) => {
                setValue('filters.blockedPlatforms', parseNameAndValueToString(items))
                cloakerFiltersActions.setCreating()
                clearErrors('filters.blockedPlatforms')
              }}
            />
          </div>
        </SectionBox.Assembled>
      )}

      <SectionBox.Assembled title={tCampaign.cloakerStatus}>
        <div className="flex w-full items-center justify-between gap-6">
          <div>
            <Typography.Body className="w-full max-w-[45ch] text-[#374151]">
              {tCampaign.cloakerStatusLabel}
            </Typography.Body>
          </div>
          <Switch
            enabled={active}
            onChange={(active) => {
              setValue('active', active)
              cloakerFiltersActions.setCreateCloaker(StepsCreateCloakers.CAMPAIGN, {
                campaign: {
                  ...createCloaker.step.campaign,
                  status: active as boolean,
                },
              })
              cloakerFiltersActions.setCreating()
            }}
          />
        </div>
      </SectionBox.Assembled>

      <div className="flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircle />
          <Typography.Body size="sm" className="font-semibold text-[#4D5258]">
            {t.Header.saveDescription}
          </Typography.Body>
        </div>

        <Button
          type="submit"
          className="btn-primary disabled:!cm-btn-disabled w-full min-w-[288px]"
          disabled={isCreationPending}
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'CTA próximo step',
              event_category: 'cloakers',
            })
          }}
        >
          {t.Header.save}
        </Button>
      </div>

      <div className="flex justify-center">
        <ElevioModal category="Cloakers" />
      </div>
    </form>
  )
}
