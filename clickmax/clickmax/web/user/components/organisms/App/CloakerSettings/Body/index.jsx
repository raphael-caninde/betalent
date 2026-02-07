'use client'

import { SectionBox, Input, Label, Select, Icons, Button } from '@clickmax/ui'
import { zodResolver } from '@hookform/resolvers/zod'
import { useParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { useForm } from 'react-hook-form'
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
import { ElevioCategories } from '@/constants'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { useCopyToClipboard, useErrors } from '@/hooks'
import { globalActions, globalStore } from '@/store'
import { CloakerSchema } from '@/schemas'
import { cn } from '@/utils/classnames'
import { useSnapshot } from 'valtio'
import {
  parseArrayToNameAndValue,
  parseNameAndValueToString,
  parseStringToNameAndValue,
} from '@/utils/parsers'

const countries = parseArrayToNameAndValue(Object.entries(countriesConf))
const browsers = parseStringToNameAndValue(Object.keys(browsersConf))
const platforms = parseStringToNameAndValue(Object.keys(platformsConf))
const systems = parseStringToNameAndValue(Object.keys(systemsConf))

export default function Body () {
  const [accessType, setAccessType] = useState(null)
  const [accessTypeAdvertising, setAccessTypeAdvertising] = useState(null)
  const [domainName, setDomainName] = useState()
  const [url, setUrl] = useState(false)

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const {
    cloaker,
    filter,
    user: { access },
  } = useSnapshot(globalStore)
  const { projectSlug, cloakerRoute } = useParams()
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
  } = useForm({
    mode: 'all',
    resolver: zodResolver(CloakerSchema.create),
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

  const onSubmit = handleSubmit(async (data) => {
    const blockedCountries = parseNameAndValueToString(data.blockedCountries)
    const blockedBrowsers = parseNameAndValueToString(data.blockedBrowsers)
    const blockedIPs = parseNameAndValueToString(data.blockedIPs)
    const blockedPlatforms = parseNameAndValueToString(data.blockedPlatforms)

    const newFilters = {
      blockedOS: data.blockedOS,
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
        disableBackButton:
          data?.disableBackButton === 'url' ? false : data?.disableBackButton,
        disableBackButtonOriginal: data?.disableBackButtonOriginal,
        disableRightClick: data?.disableRightClick,
        fixDestinationLinkForRepeatedHits:
          data?.fixDestinationLinkForRepeatedHits,
        replaceBackButtonUrl: data?.replaceBackButtonUrl,
      },
      filters: newFilters,
      active: data?.status ?? true,
    }

    const { isSuccess, error } = await globalActions.cloaker.edit({
      projectSlug,
      cloakerRoute,
      ...newData,
    })

    if (!isSuccess) {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })

      return
    }

    globalActions.toast.open({
      title: tFilters('Toast.title'),
      description: tFilters('Toast.description'),
      type: 'success',
    })
  })

  useEffect(() => {
    globalActions.filter.getDomains({ projectSlug })
  }, [])

  useEffect(() => {
    if (cloaker.show.data) {
      const cloakerData = cloaker.show.data

      setValue('name', cloakerData.name)
      setValue('route', cloakerData.route)
      setValue('domainId', cloakerData.domainId)
      setValue('routeOriginal', cloakerData.route)
      setValue('domainIdOriginal', cloakerData.domainId)

      setValue('neutralPageId', cloakerData.neutralPageId)
      setValue('neutralPageType', cloakerData.neutralPageType)
      setValue('neutralPageUrl', cloakerData.neutralPageUrl)
      setAccessType(cloakerData.neutralPageType !== 'page' ? 'url' : 'page')

      const clicksToForceNeutralPageUpTo =
        cloakerData.options?.clicksToForceNeutralPageUpTo || 50
      setValue('clicksToForceNeutralPageUpTo', clicksToForceNeutralPageUpTo)
      setValue('clicks', !!clicksToForceNeutralPageUpTo)
      if (cloakerData.options?.clicksToForceNeutralPageUpTo > 0) {
        globalActions.cloakerPages.set({ clicks: true })
      }

      if (cloakerData.options.replaceBackButtonUrl === '') {
        globalActions.cloakerOptions.set({
          ...cloakerData.options,
          replaceBackButtonUrl: null,
        })
        setValue('replaceBackButtonUrl', null)
      } else {
        setValue(
          'replaceBackButtonUrl',
          cloakerData.options.replaceBackButtonUrl
        )
      }

      globalActions.cloakerOptions.set({
        ...cloakerData.options,
        disableBackButton: cloakerData.options.replaceBackButtonUrl
          ? 'url'
          : cloakerData.options.disableBackButton,
      })

      setValue('adPageId', cloakerData.adPageId)
      setValue('adPageType', cloakerData.adPageType)
      setValue('adPageUrl', cloakerData.adPageUrl)
      setAccessTypeAdvertising(
        cloakerData.adPageType !== 'page' ? 'url' : 'page'
      )

      setValue('disableRightClick', cloakerData.options.disableRightClick)
      setValue('blockWithoutUTM', cloakerData.options.blockWithoutUTM)
      setValue(
        'fixDestinationLinkForRepeatedHits',
        cloakerData.options.fixDestinationLinkForRepeatedHits
      )

      setValue(
        'disableBackButton',
        cloakerData.options.replaceBackButtonUrl?.lenght
          ? 'url'
          : cloakerData.options.disableBackButton
      )
      if (cloakerData.options.replaceBackButtonUrl) {
        setUrl(true)
      }

      setValue('status', cloakerData.active)

      const filters = cloakerData.filters

      systems.forEach(({ value }) => {
        if (filters.blockedOS.includes(value)) {
          globalActions.cloakerFilters.set('blockedOS', value)
        }
      })

      setValue('blockedOS', filters.blockedOS)

      setValue(
        'blockedCountries',
        parseStringToNameAndValue(filters.blockedCountries)
      )
      setValue(
        'blockedBrowsers',
        parseStringToNameAndValue(filters.blockedBrowsers)
      )
      setValue('blockedIPs', parseStringToNameAndValue(filters.blockedIPs))
      setValue(
        'blockedPlatforms',
        parseStringToNameAndValue(filters.blockedPlatforms)
      )

      globalActions.cloakerSettings.set({
        domainId: cloakerData.domainId,
        name: cloakerData.name,
        route: cloakerData.route,
        neutralPageType: cloakerData.neutralPageType,
        neutralPageUrl: cloakerData.neutralPageUrl,
        neutralPageId: cloakerData.neutralPageId,
        numberClicks: cloakerData.options?.clicksToForceNeutralPageUpTo,
        adPageType: cloakerData.adPageType,
        adPageUrl: cloakerData.adPageUrl,
        adPageId: cloakerData.adPageId,
      })
    }
  }, [cloaker.show.data])

  const domainId = watch('domainId')
  const cloakerPath = watch('route')
  const cloakerBlockedOS = watch('blockedOS')
  const cloakerStatus = watch('status')
  const adPageType = watch('adPageType')
  const adPageUrl = watch('adPageUrl')
  const selectedAdPageId = watch('adPageId')
  const neutralPageType = watch('neutralPageType')
  const selectedNeutralPageId = watch('neutralPageId')
  const disableBackButton = watch('disableBackButton')
  const clicks = watch('clicks')
  const clicksToForceNeutralPageUpTo = watch('clicksToForceNeutralPageUpTo')
  const fixDestinationLinkForRepeatedHits = watch(
    'fixDestinationLinkForRepeatedHits'
  )
  const blockWithoutUTM = watch('blockWithoutUTM')
  const disableRightClick = watch('disableRightClick')

  function toggleSwitch (_, platform) {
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

  return (
    <form className="flex flex-col gap-8" onSubmit={onSubmit}>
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
          disabled={!!Object.keys(errors)?.length}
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
                  globalActions.cloakerSettings.set({
                    name: e.target.value,
                    route: e.target.value?.replaceAll(' ', '-')?.toLowerCase(),
                  })
                  setValue('name', e.target.value)
                  clearErrors('name')
                  clearErrors('route')
                  setValue(
                    'route',
                    e.target.value?.replaceAll(' ', '-')?.toLowerCase()
                  )
                },
              })}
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
            <div className="flex gap-2 items-center">
              <Select.Root
                {...register('domainId')}
                items={filter.domains}
                onSelectedItemChange={({ selectedItem }) => {
                  setValue('domainId', selectedItem?.value)
                  setDomainName(selectedItem.originalName)
                  globalActions.cloakerSettings.set({
                    domainId: selectedItem?.value,
                  })
                  clearErrors('domainId')
                }}
                selectedItem={domainId}
              >
                <div className="relative menu-scroll flex-1">
                  <Select.Button
                    {...register('domainId')}
                    placeholder={tCampaign('domainPlaceholder')}
                    hasError={'domainId' in errors}
                    className={cn(
                      'border rounded-full border-[#B7C2D2] py-3.5 px-6 flex items-center gap-4'
                    )}
                  >
                    {({ isOpen, selectedItem }) => {
                      const label =
                        typeof selectedItem === 'string'
                          ? filter.domains?.find(
                            item => item.value === selectedItem
                          )?.name
                          : selectedItem?.name

                      return (
                        <>
                          <p className="text-sm font-normal">
                            {selectedItem
                              ? label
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
                  {errors?.domainId?.message && (
                    <div className="absolute top-full lef-0">
                      <ErrorText>{t2(errors.domainId?.message)}</ErrorText>
                    </div>
                  )}
                </div>
              </Select.Root>

              <div className="relative flex flex-1">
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
                globalActions.cloakerSettings.set({
                  neutralPageType: accessTypeProps,
                })
                setValue('neutralPageUrl', undefined)
                clearErrors('neutralPageUrl')
              } else {
                setValue('neutralPageType', 'embed')
                globalActions.cloakerSettings.set({
                  neutralPageType: 'embed',
                })
                setValue('neutralPageId', undefined)
                clearErrors('neutralPageId')
              }

              setAccessType(accessTypeProps)
            }}
            className="w-full"
          />
          <div className="flex flex-col gap-8">
            {accessType === 'page' && (
              <div className="mt-4 relative">
                <Select.Root
                  items={filter?.pages}
                  onSelectedItemChange={({ selectedItem }) => {
                    setValue('neutralPageId', selectedItem?.value)
                    globalActions.cloakerSettings.set({
                      neutralPageId: selectedItem?.value,
                    })
                    clearErrors('neutralPageId')
                  }}
                  selectedItem={selectedNeutralPageId}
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
                        const label =
                          typeof selectedItem === 'string'
                            ? filter?.pages?.find(
                              item => item.value === selectedItem
                            )?.name
                            : selectedItem?.name

                        return (
                          <>
                            <p className="text-sm font-normal">
                              {selectedItem ? label : tNeutral('pageUrl')}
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
                    error={'neutralPageUrl' in errors}
                    className="rounded-l-none shadow-none"
                    placeholder={tNeutral('urlExternalPlaceholder')}
                    id="neutralPageUrl"
                    onChange={(e) => {
                      globalActions.cloakerSettings.set({
                        neutralPageUrl: e.target.value,
                      })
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
                  value={neutralPageType}
                  onChange={(value) => {
                    globalActions.cloakerSettings.set({
                      neutralPageType: value,
                    })
                    setValue('neutralPageType', value)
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
                      globalActions.cloakerSettings.set({ clicks: e })
                      setValue('clicks', e)
                      clearErrors('clicks')
                    }}
                  />
                </div>
                {clicks && (
                  <div className="w-full mt-12">
                    <Slider
                      className="w-full ml-0"
                      maxValue={500}
                      defaultValue={[clicksToForceNeutralPageUpTo]}
                      value={clicksToForceNeutralPageUpTo}
                      handleValueChange={(e) => {
                        setValue('clicksToForceNeutralPageUpTo', e[0])
                        globalActions.cloakerSettings.set({
                          options: { clicksToForceNeutralPageUpTo: e[0] },
                        })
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
        <div className="flex flex-col gap-6">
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
                globalActions.cloakerSettings.set({ adPageType: 'embed' })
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
                    globalActions.cloakerSettings.set({
                      adPageId: selectedItem.value,
                    })
                    clearErrors('adPageId')
                  }}
                  selectedItem={selectedAdPageId}
                >
                  <div className="relative menu-scroll flex-1">
                    <Select.Button
                      placeholder={tAdvertising('pageUrl')}
                      hasError={'adPageId' in errors}
                      className={cn(
                        'border rounded-full border-[#B7C2D2] py-3.5 px-6 flex items-center gap-4'
                      )}
                    >
                      {({ isOpen, selectedItem }) => {
                        const label =
                          typeof selectedItem === 'string'
                            ? filter?.pages?.find(
                              item => item.value === selectedItem
                            )?.name
                            : selectedItem?.name

                        return (
                          <>
                            <p className="text-sm font-normal">
                              {selectedItem ? label : tAdvertising('pageUrl')}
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
                    defaultValue={adPageUrl}
                    error={'adPageUrl' in errors}
                    className="rounded-l-none shadow-none"
                    placeholder={tAdvertising('urlExternalPlaceholder')}
                    id="adPageUrl"
                    onChange={(e) => {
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
                  value={adPageType}
                  onChange={(value) => {
                    globalActions.cloakerSettings.set({ adPageType: value })
                    setValue('adPageType', value)
                    clearErrors('adPageType')
                  }}
                  className="w-full"
                />
              </>
            )}
          </div>
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled
        title={tAdvertising('Button.title')}
        subtitle={tAdvertising('Button.description')}
      >
        <RadioGroup
          itens={optionsButton}
          value={disableBackButton}
          onChange={(selected) => {
            if (selected === 'url') {
              setValue('disableBackButton', 'url')
              setUrl(true)

              return
            }

            setValue('disableBackButton', selected)
            clearErrors('replaceBackButtonUrl')
            setValue('replaceBackButtonUrl', undefined)
            globalActions.cloakerSettings.set({
              options: {
                replaceBackButtonUrl: undefined,
                disableBackButtonOriginal: selected,
              },
            })
            setUrl(false)
          }}
        />
        <div className="flex flex-col gap-2">
          {url && (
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
                  globalActions.cloakerSettings.set({
                    options: { replaceBackButtonUrl: e.target.value },
                  })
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
              enabled={fixDestinationLinkForRepeatedHits}
              onChange={(active) => {
                globalActions.cloakerSettings.set({
                  options: { fixDestinationLinkForRepeatedHits: active },
                })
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
              enabled={blockWithoutUTM}
              onChange={(active) => {
                globalActions.cloakerSettings.set({
                  options: { blockWithoutUTM: active },
                })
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
              enabled={disableRightClick}
              onChange={(active) => {
                setValue('disableRightClick', active)
                globalActions.cloakerSettings.set({
                  options: { disableRightClick: active },
                })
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
            enabled={cloakerStatus}
            onChange={(active) => {
              setValue('status', active)
              globalActions.cloakerSettings.set({ status: active })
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
          disabled={!!Object.keys(errors)?.length}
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
