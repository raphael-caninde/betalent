'use client'

import { SectionBox, Input, Label, Select, Icons, Button } from '@clickmax/ui'
import { useParams, useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslations } from 'next-intl'
import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'
import {
  countries as countriesConf,
  browsers as browsersConf,
  platforms as platformsConf,
  systems as systemsConf,
} from '@clickmax/config'

import {
  Icons as IconsAtoms,
  Switch,
  Typography,
  Slider,
  Tooltip,
  ErrorText,
} from '@/components/atoms'
import {
  RadioGroup,
  SelectTags,
  SwitchGroup,
  ElevioModal,
  IpAddressInput,
} from '@/components/molecules'
import { cloakerActions, cloakerStore } from '@/store/ducks/cloaker'
import { ElevioCategories, StepsCreateCloakers } from '@/constants'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { useCopyToClipboard, useErrors } from '@/hooks'
import { globalActions, globalStore } from '@/store'
import { CloakerSchema } from '@/schemas'
import { cn } from '@/utils/classnames'
import {
  parseArrayToNameAndValue,
  parseNameAndValueToString,
  parseStringToNameAndValue,
} from '@/utils/parsers'

const countries = parseArrayToNameAndValue(Object.entries(countriesConf))
const browsers = parseStringToNameAndValue(Object.keys(browsersConf))
const platforms = parseStringToNameAndValue(Object.keys(platformsConf))
const systems = parseStringToNameAndValue(Object.keys(systemsConf))

export default function Create () {
  const [accessType, setAccessType] = useState(null)
  const [accessTypeAdvertising, setAccessTypeAdvertising] = useState('embed')
  const [domainName, setDomainName] = useState()
  const [url, setUrl] = useState(false)

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const {
    cloaker,
    filter,
    createCloaker,
    user: { access },
  } = useSnapshot(globalStore)
  const { create } = useSnapshot(cloakerStore)
  const { projectSlug, cloakerRoute } = useParams()
  const router = useRouter()
  const t = useTranslations('CreateCloaker')
  const tNeutral = useTranslations('CreateCloaker.NeutralPage')
  const tAdvertising = useTranslations('CreateCloaker.AdvertisingPage')
  const tCampaign = useTranslations('CreateCloaker.Campaign')
  const tFilters = useTranslations('CreateCloaker.Filters')
  const t2 = useTranslations('SchemaErrors')
  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)

  const {
    formState: { errors },
    handleSubmit,
    setValue,
    register,
    clearErrors,
    watch,
    reset,
  } = useForm({
    mode: 'all',
    resolver: zodResolver(CloakerSchema.create),
    defaultValues: {
      blockedOS: [],
      blockedBrowsers: [],
      blockedCountries: [],
      blockedIPs: [],
      blockedPlatforms: [],
      clicks: true,
      clicksToForceNeutralPageUpTo: 50,
    },
  })

  useEffect(() => {
    if (Object.keys(errors)?.length) {
      globalActions.toast.open({
        title: t('ToastType.title'),
        description: t('ToastType.description'),
        type: 'error',
      })
    }
  }, [errors])

  useEffect(() => {
    reset()
    globalActions.filter.getPages({ projectSlug })
    globalActions.filter.getDomains({ projectSlug })

    // CampaignBody

    if (globalStore.createCloaker.step.campaign.route) {
      setValue('route', globalStore.createCloaker.step.campaign.route)
    }
    if (globalStore.createCloaker.step.campaign.domainName) {
      setValue('domainId', globalStore.createCloaker.step.campaign.domainId)
      setDomainName(globalStore.createCloaker.step.campaign.domainName)
    }

    if (globalStore.createCloaker.step.neutralPage.neutralPageType) {
      setValue(
        'neutralPageType',
        globalStore.createCloaker.step.neutralPage.neutralPageType || ''
      )
      setAccessType(
        globalStore.createCloaker.step.neutralPage.neutralPageType !== 'page'
          ? 'url'
          : 'page'
      )
    }

    // Neutralpage

    setValue(
      'neutralPageUrl',
      globalStore.createCloaker.step.neutralPage.neutralPageUrl
    )

    if (globalStore.createCloaker.step.neutralPage.neutralPageId) {
      setValue(
        'neutralPageId',
        globalStore.createCloaker.step.neutralPage.neutralPageId
      )
    }

    // AdvertisingPage

    setAccessTypeAdvertising(
      createCloaker.step.advertisingPage.adPageType !== 'page' ? 'url' : 'page'
    )
    setValue('adPageId', createCloaker.step.advertisingPage.adPageId)
    setValue('adPageType', createCloaker.step.advertisingPage.adPageType)
    setValue('adPageUrl', createCloaker.step.advertisingPage.adPageUrl)
    setValue(
      'disableRightClick',
      createCloaker.step.advertisingPage.options.disableRightClick
    )
    setValue(
      'disableBackButton',
      createCloaker.step.advertisingPage.options.disableBackButton === 'url'
        ? false
        : createCloaker.step.advertisingPage.options.disableBackButton
    )
    setValue(
      'blockWithoutUTM',
      createCloaker.step.advertisingPage.options.blockWithoutUTM
    )
    setValue(
      'fixDestinationLinkForRepeatedHits',
      createCloaker.step.advertisingPage.options
        .fixDestinationLinkForRepeatedHits
    )
    setValue(
      'replaceBackButtonUrl',
      createCloaker.step.advertisingPage.options.replaceBackButtonUrl
    )
  }, [])

  useEffect(() => {
    if (cloaker.show.data) {
      const filters = cloaker.show.data.filters

      systems.forEach(({ value }) => {
        if (filters.blockedOS.includes(value)) {
          globalActions.cloakerFilters.set('blockedOS', value)
        }
      })
    }
  }, [cloaker.show.data])

  const accessTypeList = [
    {
      id: 'page',
      title: tNeutral('neutralOption1'),
    },
    {
      id: 'url',
      title: tNeutral('neutralOption2'),
    },
  ]

  const actionsTypeList = [
    {
      id: 'embed',
      title: (
        <span className="flex gap-4">
          <span>{tNeutral('actionOption1')}</span>
          <span className="rounded-xl border bg-details-line2 px-2 py-[7px] font-semibold text-[9px] text-[#61666D] leading-[10.8px]">
            {tNeutral('actionOptionFlag')}
          </span>
        </span>
      ),
    },
    {
      id: 'redirect',
      title: tNeutral('actionOption2'),
    },
  ]

  const optionsButton = [
    {
      id: false,
      title: tAdvertising('Button.enableButton'),
    },
    {
      id: true,
      title: tAdvertising('Button.disableButton'),
    },
    {
      id: 'url',
      title: tAdvertising('Button.replaceUrl'),
    },
  ]

  const onSubmit = handleSubmit(async (data) => {
    const blockedCountries = parseNameAndValueToString(data.blockedCountries)
    const blockedOS = data.blockedOS ?? []
    const blockedBrowsers = parseNameAndValueToString(data.blockedBrowsers)
    const blockedIPs = parseNameAndValueToString(data.blockedIPs)
    const blockedPlatforms = parseNameAndValueToString(data.blockedPlatforms)

    const newFilters = {
      blockedOS,
      blockedBrowsers,
      blockedCountries,
      blockedIPs,
      blockedPlatforms,
    }

    const newData = {
      name: data?.name,
      domainId: data?.domainId,
      route: data?.route,
      neutralPageType: data?.neutralPageType,
      neutralPageId: data?.neutralPageId,
      neutralPageUrl: data?.neutralPageUrl,
      clicks: data?.clicks,
      adPageType: data?.adPageType,
      adPageId: data?.adPageId,
      adPageUrl: data?.adPageUrl,
      options: {
        clicksToForceNeutralPageUpTo: data?.clicksToForceNeutralPageUpTo,
        blockWithoutUTM: data?.blockWithoutUTM,
        disableBackButton: data?.disableBackButton,
        disableBackButtonOriginal: data?.disableBackButtonOriginal,
        replaceBackButtonUrl: data?.replaceBackButtonUrl ?? '',
        disableRightClick: data?.disableRightClick,
        fixDestinationLinkForRepeatedHits:
          data?.fixDestinationLinkForRepeatedHits,
      },
      filters: newFilters,
      active: data?.status ?? true,
    }

    if (typeof data?.clicks === 'undefined' || data?.clicks === false) {
      newData.clicks = false
      newData.options.clicksToForceNeutralPageUpTo = 0
    }

    const { isSuccess, error } = await globalActions.cloaker.create({
      projectSlug,
      cloakerRoute,
      ...newData,
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: tFilters('Toast.title'),
        description: tFilters('Toast.description'),
        type: 'success',
      })
      router.push(`/projects/${projectSlug}/cloakers`)

      return
    }

    if (!isSuccess) {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })
    }
  })

  const cloakerPath = watch('route')
  const cloakerBlockedOS = watch('blockedOS')
  const cloakerStatus = watch('status')
  const clicks = watch('clicks')
  const clicksToForceNeutralPageUpTo = watch('clicksToForceNeutralPageUpTo')

  function toggleSwitch (_, platform) {
    globalActions.cloaker.setCreating()
    const newCloakerBlockedOS = cloakerBlockedOS ?? []
    const index = newCloakerBlockedOS?.indexOf(platform)

    if (index === -1) {
      newCloakerBlockedOS.push(platform)
    } else {
      newCloakerBlockedOS.splice(index, 1)
    }

    setValue('blockedOS', newCloakerBlockedOS)
  }

  const selectedBlockedCountries = parseStringToNameAndValue(
    cloaker.show.data?.filters?.blockedCountries
  )
  const selectedBlockedBrowsers = parseStringToNameAndValue(
    cloaker.show.data?.filters?.blockedBrowsers
  )
  const selectedBlockedIPs = parseStringToNameAndValue(
    cloaker.show.data?.filters?.blockedIPs
  )
  const selectedBlockedPlatforms = parseStringToNameAndValue(
    cloaker.show.data?.filters?.blockedPlatforms
  )

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-8">
      <SectionBox.Assembled title={tCampaign('title')}>
        <div className="flex flex-col gap-8">
          <div className="relative flex flex-col gap-4">
            <Label
              className="font-medium text-sm -tracking-[0.07px] leading-[120%]"
              required
            >
              {tCampaign('cloakerName')}
            </Label>
            <Input.Field
              id="name"
              {...register('name', {
                onChange: (e) => {
                  globalActions.cloaker.setCreating()
                  globalActions.createCloaker.set(
                    StepsCreateCloakers.NEUTRALPAGE,
                    {
                      name: e.target.value,
                      route: e.target.value
                        ?.replaceAll(' ', '-')
                        ?.toLowerCase(),
                    }
                  )
                  setValue('name', e.target.value)
                  clearErrors('name')
                  clearErrors('route')
                  setValue(
                    'route',
                    e.target.value?.replaceAll(' ', '-')?.toLowerCase()
                  )
                },
              })}
              defaultValue={
                globalStore.createCloaker.step[StepsCreateCloakers.CAMPAIGN]
                  .name
              }
              error={'name' in errors}
              placeholder={tCampaign('cloakerNamePlaceholder')}
            />
            {errors?.name?.message && (
              <div className="absolute top-full lef-0">
                <ErrorText>{t2(errors.name?.message)}</ErrorText>
              </div>
            )}
          </div>
          <div className="flex flex-col gap-4">
            <Label
              className="font-medium text-sm -tracking-[0.07px] leading-[120%]"
              required
            >
              {tCampaign('domain')}
            </Label>
            <div className="flex flex-col gap-2 items-center">
              <Select.Root
                {...register('domainId')}
                items={filter.domains}
                onSelectedItemChange={({ selectedItem }) => {
                  setValue('domainId', selectedItem?.value)
                  setDomainName(selectedItem.originalName)
                  globalActions.createCloaker.set(
                    StepsCreateCloakers.NEUTRALPAGE,
                    { domainId: selectedItem?.value }
                  )
                  clearErrors('domainId')
                }}
              >
                <div className="relative menu-scroll flex-1 w-full">
                  <Select.Button
                    {...register('domainId')}
                    placeholder={tCampaign('domainPlaceholder')}
                    hasError={'domainId' in errors}
                    className={cn(
                      'border rounded-full border-[#B7C2D2] py-3.5 px-6 flex items-center gap-4'
                    )}
                  >
                    {({ isOpen, selectedItem }) => (
                      <>
                        <p className="text-sm font-normal">
                          {selectedItem
                            ? selectedItem?.name
                            : tCampaign('domainPlaceholder')}
                        </p>
                        {
                          <Icons.ArrowDown
                            width={16}
                            height={16}
                            className={cn(
                              'stroke-subtitle',
                              !isOpen
                                ? 'rotate-0 transition-transform'
                                : 'rotate-180 transition-transform'
                            )}
                          />
                        }
                      </>
                    )}
                  </Select.Button>
                  <Select.List className="bg-white border rounded-lg max-h-[250px] p-0">
                    {({ highlightedIndex, getItemProps, items }) => (
                      <>
                        {items.map((item, index) => (
                          <li
                            className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                            key={item.id}
                            data-state={
                              highlightedIndex === index
                                ? 'selected'
                                : 'unselected'
                            }
                            {...getItemProps({
                              item: {
                                id: item.id,
                                value: item.value,
                                name: item.name,
                              },
                              index,
                            })}
                          >
                            <div className="w-full text-start">
                              <p className="text-heading text-base font-semibold">
                                {item?.name}
                              </p>
                            </div>
                          </li>
                        ))}
                      </>
                    )}
                  </Select.List>
                  {errors?.domainId?.message && (
                    <div className="absolute top-full lef-0">
                      <ErrorText>{t2(errors.domainId?.message)}</ErrorText>
                    </div>
                  )}
                </div>
              </Select.Root>

              <div className="relative flex flex-1 w-full">
                <Input.Adornment
                  className="rounded-r-none rounded-l-[32px] border-r-0 px-6 py-4 bg-white"
                  error={'route' in errors}
                >
                  <svg
                    width="6"
                    height="16"
                    viewBox="0 0 6 16"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M3.528 2.92H5.005L2.317 13H0.84L3.528 2.92Z"
                      fill="#7A8696"
                    />
                  </svg>
                </Input.Adornment>
                <Input.Field
                  {...register('route')}
                  error={'route' in errors}
                  className="rounded-l-none shadow-none"
                  placeholder={tCampaign('urlPlaceholder')}
                  id="route"
                  onChange={(e) => {
                    globalActions.cloaker.setCreating()
                    globalActions.cloakerPages.set({
                      route: e.target.value
                        ?.replaceAll(' ', '-')
                        ?.toLowerCase(),
                    })
                    setValue(
                      'route',
                      e.target.value?.replaceAll(' ', '-')?.toLowerCase()
                    )
                    e.target.value = e.target.value
                      ?.replaceAll(' ', '-')
                      ?.toLowerCase()
                    clearErrors('route')
                  }}
                />
                {errors?.route?.message && (
                  <div className="absolute top-full lef-0">
                    <ErrorText>{t2(errors.route?.message)}</ErrorText>
                  </div>
                )}
              </div>
            </div>
          </div>
          {domainName && cloakerPath && (
            <div className="flex justify-between text-primary-max font-medium w-full text-base p-6 bg-details-hover2 rounded-full">
              <p id="linkUrl">
                https://{domainName}/{cloakerPath}
              </p>
              <Tooltip message="Copiado" side="bottom" open={openTooltip[0]}>
                <Icons.Copy
                  width={24}
                  height={24}
                  className="stroke-primary-max cursor-pointer"
                  onClick={() =>
                    handleTooltipCopy(`https://${domainName}/${cloakerPath}`)
                  }
                />
              </Tooltip>
            </div>
          )}
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled
        title={tNeutral('neutralPage')}
        subtitle={tNeutral('neutralPageDescription')}
      >
        <div className="flex flex-col gap-8">
          <RadioGroup
            id="neutral-page-radio"
            itens={accessTypeList}
            value={accessType}
            onChange={(accessTypeProps) => {
              if (accessTypeProps === 'page') {
                setValue('neutralPageType', accessTypeProps)
                globalActions.cloakerPages.set({
                  neutralPageType: accessTypeProps,
                })
                setValue('neutralPageUrl', undefined)
                clearErrors('neutralPageUrl')
              } else {
                setValue('neutralPageType', 'embed')
                setAccessType('neutralPageType', 'embed')
                globalActions.createCloaker.set(
                  StepsCreateCloakers.NEUTRALPAGE,
                  { neutralPageType: 'embed' }
                )
                setValue('neutralPageId', undefined)
                clearErrors('neutralPageId')
              }

              setAccessType(accessTypeProps)
            }}
            className="w-full"
          />
          <div className="flex flex-col gap-2">
            {accessType === 'page' && (
              <div className="mt-4 relative">
                <Select.Root
                  items={filter?.pages}
                  onSelectedItemChange={({ selectedItem }) => {
                    setValue('neutralPageId', selectedItem?.value)
                    globalActions.createCloaker.set(
                      StepsCreateCloakers.NEUTRALPAGE,
                      { neutralPageId: selectedItem?.value }
                    )
                    globalActions.cloaker.setCreating()
                    clearErrors('neutralPageId')
                  }}
                  // selectedItem={selectedNeutralPageId}
                  disabled={filter?.pages.length === 0}
                >
                  <div className="relative menu-scroll flex-1">
                    <Select.Button
                      placeholder={tNeutral('pageUrl')}
                      hasError={'neutralPageId' in errors}
                      className={cn(
                        'border rounded-full border-[#B7C2D2] py-3.5 px-6 flex items-center gap-4'
                      )}
                    >
                      {({ isOpen, selectedItem }) => {
                        return (
                          <>
                            <p className="text-sm font-normal">
                              {selectedItem
                                ? selectedItem?.name
                                : tNeutral('pageUrl')}
                            </p>
                            {
                              <Icons.ArrowDown
                                width={16}
                                height={16}
                                className={cn(
                                  'stroke-subtitle',
                                  !isOpen
                                    ? 'rotate-0 transition-transform'
                                    : 'rotate-180 transition-transform'
                                )}
                              />
                            }
                          </>
                        )
                      }}
                    </Select.Button>
                    <Select.List className="bg-white border rounded-lg max-h-[250px] p-0">
                      {({ highlightedIndex, getItemProps, items }) => (
                        <>
                          {items.map((item, index) => (
                            <li
                              className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                              key={item.id}
                              data-state={
                                highlightedIndex === index
                                  ? 'selected'
                                  : 'unselected'
                              }
                              {...getItemProps({
                                item: {
                                  id: item.id,
                                  value: item.value,
                                  name: item.name,
                                },
                                index,
                              })}
                            >
                              <div className="w-full text-start">
                                <p className="text-heading text-base font-semibold">
                                  {item?.name}
                                </p>
                              </div>
                            </li>
                          ))}
                        </>
                      )}
                    </Select.List>
                    {errors?.neutralPageId?.message && (
                      <div className="absolute top-full lef-0">
                        <ErrorText>
                          {t2(errors.neutralPageId?.message)}
                        </ErrorText>
                      </div>
                    )}
                  </div>
                </Select.Root>
              </div>
            )}
            {accessType === 'url' && (
              <div className="flex flex-col">
                <div className="relative flex flex-1 mt-4">
                  <Input.Adornment
                    className="rounded-r-none rounded-l-[32px] border-r-0 px-6 py-4 bg-white"
                    error={'neutralPageUrl' in errors}
                  >
                    <IconsAtoms.Linked
                      width={14}
                      height={14}
                      className="stroke-subtitle"
                    />
                  </Input.Adornment>
                  <Input.Field
                    {...register('neutralPageUrl')}
                    defaultValue={
                      globalStore.createCloaker.step.neutralPage.neutralPageUrl
                    }
                    error={'neutralPageUrl' in errors}
                    className="rounded-l-none shadow-none"
                    placeholder={tNeutral('urlExternalPlaceholder')}
                    id="neutralPageUrl"
                    onChange={(e) => {
                      globalActions.cloaker.setCreating()
                      globalActions.createCloaker.set(
                        StepsCreateCloakers.NEUTRALPAGE,
                        { neutralPageUrl: e.target.value }
                      )
                      setValue('neutralPageUrl', e.target.value)
                      clearErrors('neutralPageUrl')
                    }}
                  />
                  {errors?.neutralPageUrl?.message && (
                    <div className="absolute top-full lef-0">
                      <ErrorText>
                        {t2(errors.neutralPageUrl?.message)}
                      </ErrorText>
                    </div>
                  )}
                </div>
                <Typography.Body className="text-heading my-8">
                  {tNeutral('actionDescription')}
                </Typography.Body>
                <RadioGroup
                  itens={actionsTypeList}
                  value={createCloaker.step.neutralPage.neutralPageType}
                  onChange={(value) => {
                    globalActions.createCloaker.set(
                      StepsCreateCloakers.NEUTRALPAGE,
                      { neutralPageType: value }
                    )
                    setValue('neutralPageType', value)
                    globalActions.cloaker.setCreating()
                    clearErrors('neutralPageType')
                  }}
                  className="w-full"
                />
              </div>
            )}
          </div>
          {(access?.features?.cloakers === 'advanced' || access?.legacy) && (
            <>
              <div className="h-[1px] w-full bg-details-line" />
              <div className="">
                <div className="flex gap-3">
                  <div className="flex flex-col">
                    <Typography.Body className="text-heading">
                      {tNeutral('flowOption1')}
                    </Typography.Body>
                    <Typography.Body className="text-subtitle">
                      {tNeutral('flowDescription1')}
                    </Typography.Body>
                  </div>
                  <Switch
                    enabled={clicks}
                    onChange={(e) => {
                      globalActions.createCloaker.set(
                        StepsCreateCloakers.NEUTRALPAGE,
                        { clicks: e }
                      )
                      setValue('clicks', e)
                      globalActions.cloaker.setCreating()
                      clearErrors('clicks')
                    }}
                  />
                </div>
                {clicks && (
                  <div className="w-full mt-12">
                    <Slider
                      className="w-full ml-0"
                      maxValue={500}
                      value={clicksToForceNeutralPageUpTo}
                      defaultValue={[clicksToForceNeutralPageUpTo]}
                      handleValueChange={(e) => {
                        globalActions.cloaker.setCreating()
                        setValue('clicksToForceNeutralPageUpTo', e[0])
                        globalActions.createCloaker.set(
                          StepsCreateCloakers.NEUTRALPAGE,
                          { options: { clicksToForceNeutralPageUpTo: e[0] } }
                        )
                        clearErrors('clicksToForceNeutralPageUpTo')
                      }}
                    />
                    <div className="w-full mt-12">
                      <div className="flex w-full justify-between items-start text-base text-black-base font-semibold">
                        <p className="pl-6">0</p>
                        <p className="pl-1">250</p>
                        <p className="pr-3">500</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled
        title={tAdvertising('advertisingPage')}
        subtitle={tAdvertising('advertisingPageDescription')}
      >
        <RadioGroup
          id="ad-page-radio"
          itens={accessTypeList}
          value={accessTypeAdvertising}
          onChange={(accessTypeProps) => {
            if (accessTypeProps === 'page') {
              setValue('adPageType', accessTypeProps)
              globalActions.cloakerPages.set({
                adPageType: accessTypeProps,
              })
              setValue('adPageUrl', undefined)
              clearErrors('adPageUrl')
            } else {
              setValue('adPageType', 'embed')
              setAccessTypeAdvertising('adPageType', 'embed')
              globalActions.createCloaker.set(StepsCreateCloakers.NEUTRALPAGE, {
                adPageType: 'embed',
              })
              setValue('adPageId', undefined)
              clearErrors('adPageId')
            }

            setAccessTypeAdvertising(accessTypeProps)
          }}
          className="w-full"
        />

        <div className="flex flex-col">
          {accessTypeAdvertising === 'page' && (
            <div className="mt-4">
              <Select.Root
                items={filter?.pages}
                onSelectedItemChange={({ selectedItem }) => {
                  setValue('adPageId', selectedItem.value)
                  globalActions.createCloaker.set(
                    StepsCreateCloakers.NEUTRALPAGE,
                    { adPageId: selectedItem.value }
                  )
                  globalActions.cloaker.setCreating()
                  clearErrors('adPageId')
                }}
                // selectedItem={selectedAdPageId}
              >
                <div className="relative menu-scroll flex-1">
                  <Select.Button
                    placeholder={tAdvertising('pageUrl')}
                    hasError={'adPageId' in errors}
                    className={cn(
                      'border rounded-full border-[#B7C2D2] py-3.5 px-6 flex items-center gap-4'
                    )}
                  >
                    {({ isOpen, selectedItem }) => (
                      <>
                        <p className="text-sm font-normal">
                          {selectedItem
                            ? selectedItem?.name
                            : tAdvertising('pageUrl')}
                        </p>
                        {
                          <Icons.ArrowDown
                            width={16}
                            height={16}
                            className={cn(
                              'stroke-subtitle',
                              !isOpen
                                ? 'rotate-0 transition-transform'
                                : 'rotate-180 transition-transform'
                            )}
                          />
                        }
                      </>
                    )}
                  </Select.Button>
                  <Select.List className="bg-white border rounded-lg max-h-[250px] p-0">
                    {({ highlightedIndex, getItemProps, items }) => (
                      <>
                        {items.map((item, index) => (
                          <li
                            className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                            key={item.id}
                            data-state={
                              highlightedIndex === index
                                ? 'selected'
                                : 'unselected'
                            }
                            {...getItemProps({
                              item: {
                                id: item.id,
                                value: item.value,
                                name: item.name,
                              },
                              index,
                            })}
                          >
                            <div className="w-full text-start">
                              <p className="text-heading text-base font-semibold">
                                {item?.name}
                              </p>
                            </div>
                          </li>
                        ))}
                      </>
                    )}
                  </Select.List>
                  {errors?.adPageId?.message && (
                    <div className="absolute top-full lef-0">
                      <ErrorText>{t2(errors.adPageId?.message)}</ErrorText>
                    </div>
                  )}
                </div>
              </Select.Root>
            </div>
          )}
          {accessTypeAdvertising === 'url' && (
            <>
              <div className="relative flex flex-1 mt-4">
                <Input.Adornment
                  className="rounded-r-none rounded-l-[32px] border-r-0 px-6 py-4 bg-white"
                  error={'adPageUrl' in errors}
                >
                  <IconsAtoms.Linked
                    width={14}
                    height={14}
                    className="stroke-subtitle"
                  />
                </Input.Adornment>
                <Input.Field
                  {...register('adPageUrl')}
                  defaultValue={
                    globalStore.createCloaker.step.advertisingPage.adPageUrl
                  }
                  error={'adPageUrl' in errors}
                  className="rounded-l-none shadow-none"
                  placeholder={tAdvertising('urlExternalPlaceholder')}
                  id="adPageUrl"
                  onChange={(e) => {
                    globalActions.cloaker.setCreating()
                    setValue('adPageUrl', e.target.value)
                    globalActions.cloakerPages.set({
                      adPageUrl: e.target.value,
                    })
                    clearErrors('adPageUrl')
                  }}
                />
                {errors?.adPageUrl?.message && (
                  <div className="absolute top-full lef-0">
                    <ErrorText>{t2(errors.adPageUrl?.message)}</ErrorText>
                  </div>
                )}
              </div>
              <Typography.Body className="text-heading my-8">
                {tNeutral('label')}
              </Typography.Body>
              <RadioGroup
                itens={actionsTypeList}
                value={createCloaker.step.neutralPage.adPageType}
                onChange={(value) => {
                  globalActions.createCloaker.set(
                    StepsCreateCloakers.NEUTRALPAGE,
                    { adPageType: value }
                  )
                  setValue('adPageType', value)
                  globalActions.cloaker.setCreating()
                  clearErrors('adPageType')
                }}
                className="w-full"
              />
            </>
          )}
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled
        title={tAdvertising('Button.title')}
        subtitle={tAdvertising('Button.description')}
      >
        <RadioGroup
          itens={optionsButton}
          value={
            createCloaker.step[StepsCreateCloakers.ADVERTISINGPAGE].options
              .disableBackButtonOriginal
          }
          onChange={(selected) => {
            globalActions.createCloaker.set(
              StepsCreateCloakers.ADVERTISINGPAGE,
              { options: { disableBackButtonOriginal: selected } }
            )
            cloakerActions.setCreating()

            if (selected === 'url') {
              setValue('disableBackButton', false)
              setUrl(true)

              return
            }

            setValue('disableBackButton', selected)
            clearErrors('replaceBackButtonUrl')
            setValue('replaceBackButtonUrl', undefined)
            globalActions.createCloaker.set(
              StepsCreateCloakers.ADVERTISINGPAGE,
              { options: { replaceBackButtonUrl: undefined } }
            )
            setUrl(false)
          }}
        />
        <div className="flex flex-col gap-2">
          {(url ||
            createCloaker.step[StepsCreateCloakers.ADVERTISINGPAGE].options
              .disableBackButtonOriginal === 'url') && (
            <div className="relative flex flex-1 mt-4">
              <Input.Adornment
                className="rounded-r-none rounded-l-[32px] border-r-0 px-6 py-4 bg-white"
                error={'replaceBackButtonUrl' in errors}
              >
                <IconsAtoms.Linked
                  width={14}
                  height={14}
                  className="stroke-subtitle"
                />
              </Input.Adornment>
              <Input.Field
                {...register('replaceBackButtonUrl')}
                error={'replaceBackButtonUrl' in errors}
                className="rounded-l-none shadow-none"
                placeholder={tAdvertising('Button.urlPlaceholder')}
                id="path"
                onChange={(e) => {
                  globalActions.cloaker.setCreating()
                  globalActions.createCloaker.set(
                    StepsCreateCloakers.ADVERTISINGPAGE,
                    { options: { replaceBackButtonUrl: e.target.value } }
                  )
                  setValue('replaceBackButtonUrl', e.target.value)
                  clearErrors('replaceBackButtonUrl')
                }}
              />
              {errors?.replaceBackButtonUrl?.message && (
                <div className="absolute top-full lef-0">
                  <ErrorText>
                    {t2(errors.replaceBackButtonUrl?.message)}
                  </ErrorText>
                </div>
              )}
            </div>
          )}
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled
        title={tAdvertising('Project.title')}
        subtitle={tAdvertising('Project.description')}
      >
        <div className="flex flex-col gap-8">
          <div className="w-full flex justify-between items-center gap-6">
            <div>
              <Typography.Body className="text-[#374151]">
                {tAdvertising('Project.pinLink')}
              </Typography.Body>
              <Typography.Body className="text-subtitle">
                {tAdvertising('Project.pinLinkPlaceholder')}
              </Typography.Body>
            </div>
            <Switch
              data-cy="fixed-link-switch"
              enabled={
                createCloaker.step.advertisingPage.options
                  .fixDestinationLinkForRepeatedHits
              }
              onChange={(active) => {
                globalActions.createCloaker.set(
                  StepsCreateCloakers.ADVERTISINGPAGE,
                  { options: { fixDestinationLinkForRepeatedHits: active } }
                )
                cloakerActions.setCreating()
                setValue('fixDestinationLinkForRepeatedHits', active)
                clearErrors('fixDestinationLinkForRepeatedHits')
              }}
            />
          </div>
          <div className="w-full flex justify-between items-center gap-6">
            <div>
              <Typography.Body className="text-[#374151]">
                {tAdvertising('Project.blockAccess')}
              </Typography.Body>
              <Typography.Body className="text-subtitle">
                {tAdvertising('Project.blockAccessPlaceholder')}
              </Typography.Body>
            </div>
            <Switch
              enabled={
                createCloaker.step.advertisingPage.options.blockWithoutUTM
              }
              onChange={(active) => {
                globalActions.createCloaker.set(
                  StepsCreateCloakers.ADVERTISINGPAGE,
                  { options: { blockWithoutUTM: active } }
                )
                cloakerActions.setCreating()
                setValue('blockWithoutUTM', active)
                clearErrors('blockWithoutUTM')
              }}
            />
          </div>
          <div className="w-full justify-between items-center flex gap-6">
            <div>
              <Typography.Body className="text-[#374151]">
                {tAdvertising('Project.disableButton')}
              </Typography.Body>
              <Typography.Body className="text-subtitle">
                {tAdvertising('Project.disableButtonPlaceholder')}
              </Typography.Body>
            </div>
            <Switch
              enabled={
                createCloaker.step.advertisingPage.options.disableRightClick
              }
              onChange={(active) => {
                setValue('disableRightClick', active)
                globalActions.createCloaker.set(
                  StepsCreateCloakers.ADVERTISINGPAGE,
                  { options: { disableRightClick: active } }
                )
                cloakerActions.setCreating()
                clearErrors('disableRightClick')
              }}
            />
          </div>
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled
        title={tFilters('AccessRules.title')}
        subtitle={tFilters('AccessRules.description')}
      >
        <div className="flex flex-col w-full gap-6 max-w-[822px]">
          <div className="w-full max-w-[822px]">
            <SelectTags
              placeholder={tFilters('AccessRules.placeholder')}
              id="blocked-countries"
              label={tFilters('AccessRules.blockedCountries')}
              items={countries}
              selectedTags={selectedBlockedCountries}
              onChange={(e) => {
                setValue('blockedCountries', e)
                globalActions.cloaker.setCreating()
                clearErrors('blockedCountries')
              }}
            />
          </div>

          <div className="w-full flex flex-col">
            <Typography.Body className="text-[#374151]">
              {tFilters('AccessRules.blockedOS')}
            </Typography.Body>
            <Typography.Body className="text-subtitle">
              {tFilters('AccessRules.blockedOSDescription')}
            </Typography.Body>
            <div className="flex flex-col gap-6 mt-4">
              <SwitchGroup
                id="android-switch"
                label="Android"
                enabled={cloakerBlockedOS?.includes('android')}
                onChange={active => toggleSwitch(active, 'android')}
              />
              <SwitchGroup
                label="iOS"
                enabled={cloakerBlockedOS?.includes('iOS')}
                onChange={active => toggleSwitch(active, 'iOS')}
              />
              <SwitchGroup
                label="Linux"
                enabled={cloakerBlockedOS?.includes('linux')}
                onChange={active => toggleSwitch(active, 'linux')}
              />
              <SwitchGroup
                label="MacOS"
                enabled={cloakerBlockedOS?.includes('macOS')}
                onChange={active => toggleSwitch(active, 'macOS')}
              />
              <SwitchGroup
                label="Windows"
                enabled={cloakerBlockedOS?.includes('windows')}
                onChange={active => toggleSwitch(active, 'windows')}
              />
            </div>
          </div>
        </div>
      </SectionBox.Assembled>

      {(access?.features?.cloakers !== 'basic' || access?.legacy) && (
        <SectionBox.Assembled
          title={tFilters('AdvancedOptions.title')}
          subtitle={tFilters('AdvancedOptions.description')}
        >
          <div className="flex flex-col w-full gap-6 max-w-[822px]">
            <IpAddressInput
              placeholder={tFilters('AdvancedOptions.blockedIPsPlaceholder')}
              label={tFilters('AdvancedOptions.blockedIPs')}
              id="blockedIPs"
              selectedTags={selectedBlockedIPs}
              onChangeTag={(e) => {
                setValue('blockedIPs', e)
                globalActions.cloaker.setCreating()
                clearErrors('blockedIPs')
              }}
            />

            <SelectTags
              placeholder={tFilters(
                'AdvancedOptions.blockedUsersAgentsPlaceholder'
              )}
              label={tFilters('AdvancedOptions.blockedUsersAgents')}
              items={browsers}
              id="blockedBrowsers"
              selectedTags={selectedBlockedBrowsers}
              onChange={(e) => {
                setValue('blockedBrowsers', e)
                globalActions.cloaker.setCreating()
                clearErrors('blockedBrowsers')
              }}
            />

            <SelectTags
              placeholder={tFilters(
                'AdvancedOptions.blockedProvidersPlaceholder'
              )}
              label={tFilters('AdvancedOptions.blockedProviders')}
              id="blockedPlatforms"
              items={platforms}
              selectedTags={selectedBlockedPlatforms}
              onChange={(e) => {
                setValue('blockedPlatforms', e)
                globalActions.cloaker.setCreating()
                clearErrors('blockedPlatforms')
              }}
            />
          </div>
        </SectionBox.Assembled>
      )}

      <SectionBox.Assembled title={tCampaign('cloakerStatus')}>
        <div className="w-full justify-between items-center flex gap-6">
          <div>
            <Typography.Body className="text-[#374151] max-w-[45ch] w-full">
              {tCampaign('cloakerStatusLabel')}
            </Typography.Body>
          </div>
          <Switch
            enabled={cloakerStatus ?? true}
            defaultValue={true}
            onChange={(active) => {
              setValue('status', active)
              globalActions.createCloaker.set(StepsCreateCloakers.CAMPAIGN, {
                status: active,
              })
              cloakerActions.setCreating()
            }}
          />
        </div>
      </SectionBox.Assembled>

      <div className="flex justify-between items-center px-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircle />
          <Typography.Body size="sm" className="text-[#4D5258] font-semibold">
            {t('Header.saveDescription')}
          </Typography.Body>
        </div>

        <Button
          type="submit"
          className="btn-primary min-w-[288px] w-full disabled:!cm-btn-disabled"
          disabled={!create.creating || !!Object.keys(errors)?.length}
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'CTA próximo step',
              event_category: 'cloakers',
            })
          }}
        >
          {t('Header.save')}
        </Button>
      </div>

      <div className="flex justify-center">
        <ElevioModal
          category="Cloakers"
          categoryId={ElevioCategories.CLOAKERS}
        />
      </div>
    </form>
  )
}
