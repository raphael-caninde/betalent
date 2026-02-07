import { Button, Icons, Input, Label, SectionBox, Select } from '@clickmax/ui'
import {
  browsers as browsersConf,
  countries as countriesConf,
  platforms as platformsConf,
  systems as systemsConf,
} from '@clickmax/ui-config'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, useParams } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import ErrorText from '@/components/atoms/error-text'
import IconsAtoms from '@/components/atoms/icons'
import Switch from '@/components/atoms/switch'
import Tooltip from '@/components/atoms/tooltip'
import Typography from '@/components/atoms/typography'
import ElevioModal from '@/components/molecules/elevio-modal'
import IpAddressInput from '@/components/molecules/ip-address-input'
import LayoutContainer from '@/components/molecules/layout-container'
import RadioGroup from '@/components/molecules/radio-group'
import SelectTags from '@/components/molecules/select-tags'
import SwitchGroup from '@/components/molecules/switch-group'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import CloakerSchema from '@/schemas/cloaker'
import type { PlatformType } from '@/services/cloakers/cloakers-contracts'
import { useEditCloakerMutation } from '@/services/cloakers/use-cloaker-mutation'
import { useShowCloakerQuery } from '@/services/cloakers/use-cloaker-query'
import { useFilterDomainsQuery, useFilterPagesQuery } from '@/services/filters/use-filter-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { cloakerFiltersActions } from '@/store/ducks/cloaker-filters'
import {
  parseArrayToNameAndValue,
  parseNameAndValueToString,
  parseStringToNameAndValue,
} from '@/utils/parsers'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export const Route = createFileRoute('/_auth/$org/settings/cloakers/edit/$cloakerId')({
  component: EditCloaker,
})

const countries = parseArrayToNameAndValue(Object.entries(countriesConf))
const browsers = parseStringToNameAndValue(Object.keys(browsersConf))
const platforms = parseStringToNameAndValue(Object.keys(platformsConf))
const systems = parseStringToNameAndValue(Object.keys(systemsConf))

function EditCloaker() {
  const { t: translations } = useTranslation()
  const t = translations('CreateCloaker', { returnObjects: true })
  const tNeutral = translations('CreateCloaker.NeutralPage', {
    returnObjects: true,
  })
  const tAdvertising = translations('CreateCloaker.AdvertisingPage', {
    returnObjects: true,
  })
  const tCampaign = translations('CreateCloaker.Campaign', {
    returnObjects: true,
  })
  const tFilters = translations('CreateCloaker.Filters', {
    returnObjects: true,
  })
  const t2 = translations('SchemaErrors', { returnObjects: true })

  const [accessType, setAccessType] = useState<string | number | null>(null)
  const [accessTypeAdvertising, setAccessTypeAdvertising] = useState<string | number>('')
  const [domainName, setDomainName] = useState<string>('')
  const [url, setUrl] = useState(false)

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const { projectSlug } = useRouterHook()
  const params = useParams({ strict: false })
  const cloakerRoute = params?.cloakerId

  const { mutate: editCloaker } = useEditCloakerMutation()
  const { data: domains } = useFilterDomainsQuery({ projectSlug })
  const { data: pages } = useFilterPagesQuery({ projectSlug })
  const { data: cloaker } = useShowCloakerQuery({ projectSlug, cloakerRoute })
  const { data } = useUserQuery()
  const access = data?.access

  const {
    formState: { errors },
    handleSubmit,
    setValue,
    register,
    clearErrors,
    watch,
  } = useForm({
    mode: 'all',
    resolver: zodResolver(CloakerSchema.update),
  })

  const onSubmit = handleSubmit((payload) => {
    const blockedCountries = parseNameAndValueToString(payload.blockedCountries)
    const blockedBrowsers = parseNameAndValueToString(payload.blockedBrowsers)
    const blockedIPs = parseNameAndValueToString(payload.blockedIPs)
    const blockedPlatforms = parseNameAndValueToString(payload.blockedPlatforms)

    const newFilters = {
      blockedOS: payload.blockedOS,
      blockedBrowsers,
      blockedCountries,
      blockedIPs,
      blockedPlatforms,
    }

    const newData = {
      name: payload?.name,
      domainId: payload?.domainId,
      route: payload?.route,
      neutralPageType: payload?.neutralPageType,
      neutralPageId: payload?.neutralPageId,
      neutralPageUrl: payload?.neutralPageUrl,
      clicks: payload?.clicks,
      adPageType: payload?.adPageType,
      adPageId: payload?.adPageId,
      adPageUrl: payload?.adPageUrl,
      options: {
        clicksToForceNeutralPageUpTo: payload?.clicksToForceNeutralPageUpTo,
        blockWithoutUTM: payload?.blockWithoutUTM,
        disableBackButton:
          payload?.disableBackButton === 'url' ? false : payload?.disableBackButton,
        disableBackButtonOriginal: payload?.disableBackButtonOriginal,
        disableRightClick: payload?.disableRightClick,
        fixDestinationLinkForRepeatedHits: payload?.fixDestinationLinkForRepeatedHits,
        replaceBackButtonUrl: payload?.replaceBackButtonUrl,
      },
      filters: newFilters,
      active: payload?.status ?? true,
    }

    editCloaker(
      {
        projectSlug,
        cloakerRoute,
        payload: {
          ...newData,
        },
      },
      {
        onSuccess: () => {
          appToast.success({
            title: tFilters.Toast.title,
            description: tFilters.Toast.description,
          })
        },
      },
    )
  })

  useEffect(() => {
    if (cloaker) {
      const cloakerData = cloaker

      setValue('name', cloakerData.name)
      setValue('route', cloakerData.route)
      setValue('domainId', cloakerData.domainId)
      setValue('routeOriginal', cloakerData.route)
      setValue('domainIdOriginal', cloakerData.domainId)

      setValue('neutralPageId', cloakerData.neutralPageId)
      setValue('neutralPageType', cloakerData.neutralPageType)
      setValue('neutralPageUrl', cloakerData.neutralPageUrl)
      setAccessType(cloakerData.neutralPageType !== 'page' ? 'url' : 'page')

      const clicksToForceNeutralPageUpTo = cloakerData.options?.clicksToForceNeutralPageUpTo || 50
      setValue('clicksToForceNeutralPageUpTo', clicksToForceNeutralPageUpTo)
      setValue('clicks', !!clicksToForceNeutralPageUpTo)
      if (cloakerData.options?.clicksToForceNeutralPageUpTo > 0) {
        cloakerFiltersActions.setCloakerPages({ clicks: true })
      }

      if (cloakerData?.options?.replaceBackButtonUrl === '') {
        cloakerFiltersActions.setCloakerOptions({
          ...cloakerData.options,
          replaceBackButtonUrl: null,
        })
        setValue('replaceBackButtonUrl', null)
      } else {
        setValue('replaceBackButtonUrl', cloakerData?.options?.replaceBackButtonUrl)
      }

      cloakerFiltersActions.setCloakerOptions({
        ...cloakerData.options,
        disableBackButton: cloakerData?.options?.replaceBackButtonUrl
          ? 'url'
          : cloakerData?.options?.disableBackButton,
      })

      setValue('adPageId', cloakerData.adPageId)
      setValue('adPageType', cloakerData.adPageType)
      setValue('adPageUrl', cloakerData.adPageUrl)
      setAccessTypeAdvertising(cloakerData.adPageType !== 'page' ? 'url' : 'page')

      setValue('disableRightClick', cloakerData?.options?.disableRightClick)
      setValue('blockWithoutUTM', cloakerData?.options?.blockWithoutUTM)
      setValue(
        'fixDestinationLinkForRepeatedHits',
        cloakerData?.options?.fixDestinationLinkForRepeatedHits,
      )

      setValue(
        'disableBackButton',
        cloakerData?.options?.replaceBackButtonUrl?.length
          ? 'url'
          : cloakerData?.options?.disableBackButton,
      )
      if (cloakerData?.options?.replaceBackButtonUrl) {
        setUrl(true)
      }

      setValue('status', cloakerData.active)

      const filters = cloakerData.filters

      for (const { value } of systems) {
        if (filters?.blockedOS?.includes(value)) {
          cloakerFiltersActions.setCloakerFilters('blockedOS', value)
        }
      }

      setValue('blockedOS', filters?.blockedOS)

      setValue('blockedCountries', parseStringToNameAndValue(filters?.blockedCountries))
      setValue('blockedBrowsers', parseStringToNameAndValue(filters?.blockedBrowsers))
      setValue('blockedIPs', parseStringToNameAndValue(filters?.blockedIPs))
      setValue('blockedPlatforms', parseStringToNameAndValue(filters?.blockedPlatforms))

      cloakerFiltersActions.setCloakerSetting({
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
  }, [cloaker])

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
  const fixDestinationLinkForRepeatedHits = watch('fixDestinationLinkForRepeatedHits')
  const blockWithoutUTM = watch('blockWithoutUTM')
  const disableRightClick = watch('disableRightClick')

  function toggleSwitch(_: boolean, platform: PlatformType) {
    const newCloakerBlockedOS = cloakerBlockedOS ?? []
    const index = newCloakerBlockedOS?.indexOf(platform)

    if (index === -1) {
      newCloakerBlockedOS.push(platform)
    } else {
      newCloakerBlockedOS.splice(index, 1)
    }

    setValue('blockedOS', newCloakerBlockedOS)
  }

  const selectedBlockedCountries = parseStringToNameAndValue(cloaker?.filters?.blockedCountries)
  const selectedBlockedBrowsers = parseStringToNameAndValue(cloaker?.filters?.blockedBrowsers)
  const selectedBlockedIPs = parseStringToNameAndValue(cloaker?.filters?.blockedIPs)
  const selectedBlockedPlatforms = parseStringToNameAndValue(cloaker?.filters?.blockedPlatforms)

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
      title: tAdvertising.Button.enableButton,
    },
    {
      id: true,
      title: tAdvertising.Button.disableButton,
    },
    {
      id: 'url',
      title: tAdvertising.Button.replaceUrl,
    },
  ]

  const { orgSlug } = useRouterHook()

  const breadcrumb = [
    {
      icon: <IconsAtoms.FolderV2 />,
      label: 'Profile',
      link: `/${orgSlug}/settings/profile`,
    },
    {
      icon: <IconsAtoms.FolderV2 />,
      label: 'Cloakers',
      link: `/${orgSlug}/settings/cloakers`,
    },
    {
      icon: <IconsAtoms.FolderV2 />,
      label: cloaker?.name,
      link: `/${orgSlug}/settings//cloakers`,
    },
  ]

  return (
    <LayoutContainer title={cloaker?.name} breadcrumb={breadcrumb}>
      <form className="flex flex-col gap-8" onSubmit={onSubmit}>
        <SectionBox.Assembled title={tCampaign.title}>
          <div className="flex flex-col gap-8">
            <div className="relative flex flex-col gap-2">
              <Label
                htmlFor="name"
                className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
                required
              >
                {tCampaign.cloakerName}
              </Label>
              <Input.Field
                id="name"
                {...register('name', {
                  onChange: (e) => {
                    cloakerFiltersActions.setCloakerSetting({
                      name: e.target.value,
                      route: e.target.value?.replaceAll(' ', '-')?.toLowerCase(),
                    })
                    setValue('name', e.target.value)
                    clearErrors('name')
                    clearErrors('route')
                    setValue('route', e.target.value?.replaceAll(' ', '-')?.toLowerCase())
                  },
                })}
                version="simple"
                error={'name' in errors}
                placeholder={tCampaign.cloakerNamePlaceholder}
              />
              {errors?.name?.message && (
                <div className="lef-0 absolute top-full">
                  <ErrorText>{t2[errors.name?.message as keyof typeof t2]}</ErrorText>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]" required>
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
                    setValue('domainId', selectedItem?.id)
                    setDomainName(selectedItem?.value || '')
                    cloakerFiltersActions.setCloakerSetting({
                      domainId: selectedItem?.id as string,
                    })
                    clearErrors('domainId')
                  }}
                  selectedItem={domainId}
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
                      {({ isOpen, selectedItem }) => {
                        const label =
                          typeof selectedItem === 'string'
                            ? domains?.find((item) => item.id === selectedItem)?.name
                            : selectedItem?.value

                        return (
                          <>
                            <p className="max-w-[200px] truncate font-normal text-sm">
                              {selectedItem ? label : tCampaign.domainPlaceholder}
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
                        <ErrorText>{t2[errors.domainId?.message as keyof typeof t2]}</ErrorText>
                      </div>
                    )}
                  </div>
                </Select.Root>

                <div className="relative flex flex-1">
                  <Input.Adornment
                    className="rounded-r-none rounded-l-[32px] border-r-0 bg-white px-6 py-4"
                    error={'route' in errors}
                  >
                    <svg
                      width="6"
                      height="16"
                      viewBox="0 0 6 16"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path d="M3.528 2.92H5.005L2.317 13H0.84L3.528 2.92Z" fill="#7A8696" />
                    </svg>
                  </Input.Adornment>
                  <Input.Field
                    {...register('route')}
                    error={'route' in errors}
                    className="rounded-l-none shadow-none"
                    placeholder={tCampaign.urlPlaceholder}
                    version="simple"
                    id="route"
                    onChange={(e) => {
                      cloakerFiltersActions.setCloakerSetting({
                        route: e.target.value?.replace(/ /g, '-')?.toLowerCase(),
                      })
                      setValue('route', e.target.value?.replace(/ /g, '-')?.toLowerCase())
                      e.target.value = e.target.value?.replace(/ /g, '-')?.toLowerCase()
                      clearErrors('route')
                    }}
                  />
                  {errors?.route?.message && (
                    <div className="lef-0 absolute top-full">
                      <ErrorText>{t2[errors.route?.message as keyof typeof t2]}</ErrorText>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {domainName && cloakerPath && (
              <div className="flex w-full justify-between rounded-xl bg-details-hover2 p-6 font-medium text-[#03A0F0] text-base">
                <p id="linkUrl">
                  https://{domainName}/{cloakerPath}
                </p>
                <Tooltip message="Copiado" side="bottom" open={openTooltip[0]}>
                  <Icons.Copy
                    width={24}
                    height={24}
                    className="cursor-pointer stroke-[#03A0F0]"
                    onClick={() => handleTooltipCopy(`https://${domainName}/${cloakerPath}`)}
                  />
                </Tooltip>
              </div>
            )}
          </div>
        </SectionBox.Assembled>

        <SectionBox.Assembled
          title={tNeutral.neutralPage}
          subtitle={tNeutral.neutralPageDescription}
        >
          <div className="flex flex-col gap-6 rounded-xl p-6 shadow-box-shadow">
            <div className="flex w-full justify-between rounded-full bg-[#EFEFF0] p-1">
              <button
                type="button"
                onClick={() => {
                  setValue('neutralPageType', 'page')
                  cloakerFiltersActions.setCloakerSetting({
                    neutralPageType: 'page',
                  })
                  setValue('neutralPageUrl', undefined)
                  clearErrors('neutralPageUrl')
                  setAccessType('page')
                }}
                className={cn(
                  'flex w-full items-center justify-center rounded-full py-2 font-medium text-sm',
                  accessType === accessTypeList[0]?.id
                    ? 'bg-[#313335] text-white'
                    : 'text-gray-500',
                )}
              >
                {accessTypeList[0]?.title || ''}
              </button>
              <button
                type="button"
                onClick={() => {
                  setValue('neutralPageType', 'embed')
                  cloakerFiltersActions.setCloakerSetting({
                    neutralPageType: 'embed',
                  })
                  setValue('neutralPageId', undefined)
                  clearErrors('neutralPageId')
                  setAccessType('url')
                }}
                className={cn(
                  'flex w-full items-center justify-center rounded-full py-2 font-medium text-sm',
                  accessType === accessTypeList[1]?.id
                    ? 'bg-[#313335] text-white'
                    : 'text-gray-500',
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
                    setValue('neutralPageId', selectedItem?.id)
                    cloakerFiltersActions.setCloakerSetting({
                      neutralPageId: selectedItem?.id as string,
                    })
                    clearErrors('neutralPageId')
                  }}
                  selectedItem={selectedNeutralPageId}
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
                        const label =
                          typeof selectedItem === 'string'
                            ? pages?.find((item) => item.id === selectedItem)?.name
                            : selectedItem?.value

                        return (
                          <>
                            <p className="font-normal text-sm">
                              {selectedItem ? label : tNeutral.pageUrl}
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
                          {t2[errors.neutralPageId?.message as keyof typeof t2]}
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
                    error={'neutralPageUrl' in errors}
                    className="rounded-l-none shadow-none"
                    placeholder={tNeutral.urlExternalPlaceholder}
                    version="simple"
                    id="neutralPageUrl"
                    onChange={(e) => {
                      cloakerFiltersActions.setCloakerSetting({
                        neutralPageUrl: e.target.value,
                      })
                      setValue('neutralPageUrl', e.target.value)
                      clearErrors('neutralPageUrl')
                    }}
                  />
                  {errors?.neutralPageUrl?.message && (
                    <div className="lef-0 absolute top-full">
                      <ErrorText>{t2[errors.neutralPageUrl?.message as keyof typeof t2]}</ErrorText>
                    </div>
                  )}
                </div>
                <Typography.Body className="my-8 text-heading">
                  {tNeutral.actionDescription}
                </Typography.Body>
                <RadioGroup
                  itens={actionsTypeList}
                  value={neutralPageType}
                  onChange={(value) => {
                    cloakerFiltersActions.setCloakerSetting({
                      neutralPageType: value as string,
                    })
                    setValue('neutralPageType', value)
                    clearErrors('neutralPageType')
                  }}
                  className="w-full"
                />
              </div>
            )}
            {(access?.features?.cloakers === 'advanced' || access?.legacy) && (
              <>
                <div className="h-[1px] w-full bg-details-line" />
                <div className="flex flex-col gap-3 rounded-xl p-5 shadow-box-shadow">
                  <div className="flex gap-3">
                    <div className="flex flex-col">
                      <Typography.Body className="text-heading">
                        {tNeutral.flowOption1}
                      </Typography.Body>
                      <Typography.Body className="text-[#989EA4]">
                        {tNeutral.flowDescription1}
                      </Typography.Body>
                    </div>
                    <Switch
                      enabled={clicks}
                      onChange={(e) => {
                        cloakerFiltersActions.setCloakerSetting({ clicks: e })
                        setValue('clicks', e)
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
                          setValue('clicksToForceNeutralPageUpTo', e.target.value)
                          cloakerFiltersActions.setCloakerSetting({
                            options: {
                              clicksToForceNeutralPageUpTo: Number(e.target.value),
                            },
                          })
                          clearErrors('clicksToForceNeutralPageUpTo')
                        }}
                        className="h-2 w-full appearance-none rounded-lg bg-gray-200 accent-green-500 outline-none"
                        style={{
                          background: `linear-gradient(to right, #7FFF00 0%, #7FFF00 ${
                            watch('clicksToForceNeutralPageUpTo') / 5
                          }%, #E5E7EB ${watch('clicksToForceNeutralPageUpTo') / 5}%, #E5E7EB 100%)`,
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
              </>
            )}
          </div>
        </SectionBox.Assembled>

        <SectionBox.Assembled
          title={tAdvertising.advertisingPage}
          subtitle={tAdvertising.advertisingPageDescription}
        >
          <div className="flex flex-col gap-6">
            <div className="flex w-full justify-between rounded-full bg-[#EFEFF0] p-1">
              <button
                type="button"
                onClick={() => {
                  setValue('adPageType', 'page')
                  cloakerFiltersActions.setCloakerPages({
                    adPageType: 'page',
                  })
                  setValue('adPageUrl', undefined)
                  clearErrors('adPageUrl')
                  setAccessTypeAdvertising('page')
                }}
                className={cn(
                  'flex w-full items-center justify-center rounded-full py-2 font-medium text-sm',
                  accessTypeAdvertising === 'page' ? 'bg-[#313335] text-white' : 'text-gray-500',
                )}
              >
                Page
              </button>
              <button
                type="button"
                onClick={() => {
                  setValue('adPageType', 'embed')
                  cloakerFiltersActions.setCloakerSetting({
                    adPageType: 'embed',
                  })
                  setValue('adPageId', undefined)
                  clearErrors('adPageId')
                  setAccessTypeAdvertising('embed')
                }}
                className={cn(
                  'flex w-full items-center justify-center rounded-full py-2 font-medium text-sm',
                  accessTypeAdvertising === 'embed' ? 'bg-[#313335] text-white' : 'text-gray-500',
                )}
              >
                URL
              </button>
            </div>

            {accessTypeAdvertising === 'page' && (
              <div className="mt-4 w-full max-w-[822px]">
                <Select.Root
                  items={
                    pages?.map((item) => ({
                      ...item,
                      value: item.name,
                    })) || []
                  }
                  onSelectedItemChange={({ selectedItem }) => {
                    setValue('adPageId', selectedItem?.id)
                    cloakerFiltersActions.setCloakerPages({
                      adPageId: selectedItem?.id,
                    })
                    clearErrors('adPageId')
                  }}
                  selectedItem={selectedAdPageId}
                >
                  <div className="menu-scroll relative flex-1">
                    <input ref={register('adPageId').ref} className="absolute h-0 w-0" />
                    <Select.Button
                      placeholder={tAdvertising.pageUrl}
                      hasError={'adPageId' in errors}
                      className={cn(
                        'flex items-center gap-4 rounded-xl px-6 py-3.5 shadow-box-shadow',
                        errors.adPageId ? 'border border-red-500' : 'border-none',
                      )}
                    >
                      {({ isOpen, selectedItem }) => {
                        const label =
                          typeof selectedItem === 'string'
                            ? pages?.find((item) => item.id === selectedItem)?.name
                            : selectedItem?.value

                        return (
                          <>
                            <p className="font-normal text-sm">
                              {selectedItem ? label : tAdvertising.pageUrl}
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
                    {errors?.adPageId?.message && (
                      <div className="lef-0 absolute top-full">
                        <ErrorText>{t2[errors.adPageId?.message as keyof typeof t2]}</ErrorText>
                      </div>
                    )}
                  </div>
                </Select.Root>
              </div>
            )}
            {accessTypeAdvertising === 'embed' && (
              <>
                <div className="relative flex flex-1 rounded-xl border-none shadow-box-shadow">
                  <Input.Adornment
                    className="rounded-r-none rounded-l-[32px] border-r-0 bg-white px-6 py-4"
                    error={'adPageUrl' in errors}
                  >
                    <IconsAtoms.Linked width={14} height={14} className="stroke-[#989EA4]" />
                  </Input.Adornment>
                  <Input.Field
                    {...register('adPageUrl')}
                    defaultValue={adPageUrl}
                    error={'adPageUrl' in errors}
                    className="rounded-l-none shadow-none"
                    version="simple"
                    placeholder={tAdvertising.urlExternalPlaceholder}
                    id="adPageUrl"
                    onChange={(e) => {
                      setValue('adPageUrl', e.target.value)
                      cloakerFiltersActions.setCloakerPages({
                        adPageUrl: e.target.value,
                      })
                      clearErrors('adPageUrl')
                    }}
                  />
                  {errors?.adPageUrl?.message && (
                    <div className="lef-0 absolute top-full">
                      <ErrorText>{t2[errors.adPageUrl?.message as keyof typeof t2]}</ErrorText>
                    </div>
                  )}
                </div>
                <div className="mt-6 flex flex-col gap-6 rounded-xl p-6 shadow-box-shadow">
                  <Typography.Body className="my-8 text-heading">{tNeutral.label}</Typography.Body>
                  <RadioGroup
                    itens={actionsTypeList}
                    value={adPageType}
                    onChange={(value) => {
                      cloakerFiltersActions.setCloakerSetting({
                        adPageType: value as string,
                      })
                      setValue('adPageType', value)
                      clearErrors('adPageType')
                    }}
                    className="w-full"
                  />
                </div>
              </>
            )}
          </div>
        </SectionBox.Assembled>

        <SectionBox.Assembled
          title={tAdvertising.Button.title}
          subtitle={tAdvertising.Button.description}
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
              setValue('replaceBackButtonUrl', null)
              cloakerFiltersActions.setCloakerSetting({
                options: {
                  replaceBackButtonUrl: undefined,
                  disableBackButtonOriginal: selected,
                },
              })
              setUrl(false)
            }}
          >
            {url && (
              <div className="relative flex flex-1">
                <Input.Adornment className="rounded-r-none rounded-l-[32px] border-r-0 bg-white px-6 py-4">
                  <IconsAtoms.Linked width={14} height={14} className="stroke-[#989EA4]" />
                </Input.Adornment>
                <Input.Field
                  {...register('replaceBackButtonUrl')}
                  className="rounded-l-none shadow-none"
                  placeholder={tAdvertising.Button.urlPlaceholder}
                  id="path"
                  version="simple"
                  onChange={(e) => {
                    cloakerFiltersActions.setCloakerSetting({
                      options: { replaceBackButtonUrl: e.target.value },
                    })
                    setValue('replaceBackButtonUrl', e.target.value)
                    clearErrors('replaceBackButtonUrl')
                  }}
                />
              </div>
            )}
          </RadioGroup>
        </SectionBox.Assembled>

        <SectionBox.Assembled
          title={tAdvertising.Project.title}
          subtitle={tAdvertising.Project.description}
        >
          <div className="flex flex-col gap-8">
            <div className="flex w-full items-center justify-between gap-6">
              <div>
                <Typography.Body className="text-[#374151]">
                  {tAdvertising.Project.pinLink}
                </Typography.Body>
                <Typography.Body className="text-[#989EA4]">
                  {tAdvertising.Project.pinLinkPlaceholder}
                </Typography.Body>
              </div>
              <Switch
                data-cy="fixed-link-switch"
                enabled={fixDestinationLinkForRepeatedHits}
                onChange={(active) => {
                  cloakerFiltersActions.setCloakerSetting({
                    options: { fixDestinationLinkForRepeatedHits: active },
                  })
                  setValue('fixDestinationLinkForRepeatedHits', active)
                  clearErrors('fixDestinationLinkForRepeatedHits')
                }}
              />
            </div>
            <div className="flex w-full items-center justify-between gap-6">
              <div>
                <Typography.Body className="text-[#374151]">
                  {tAdvertising.Project.blockAccess}
                </Typography.Body>
                <Typography.Body className="text-[#989EA4]">
                  {tAdvertising.Project.blockAccessPlaceholder}
                </Typography.Body>
              </div>
              <Switch
                enabled={blockWithoutUTM}
                onChange={(active) => {
                  cloakerFiltersActions.setCloakerSetting({
                    options: { blockWithoutUTM: active },
                  })
                  setValue('blockWithoutUTM', active)
                  clearErrors('blockWithoutUTM')
                }}
              />
            </div>
            <div className="flex w-full items-center justify-between gap-6">
              <div>
                <Typography.Body className="text-[#374151]">
                  {tAdvertising.Project.disableButton}
                </Typography.Body>
                <Typography.Body className="text-[#989EA4]">
                  {tAdvertising.Project.disableButtonPlaceholder}
                </Typography.Body>
              </div>
              <Switch
                enabled={disableRightClick}
                onChange={(active) => {
                  setValue('disableRightClick', active)
                  cloakerFiltersActions.setCloakerSetting({
                    options: { disableRightClick: active },
                  })
                  clearErrors('disableRightClick')
                }}
              />
            </div>
          </div>
        </SectionBox.Assembled>

        <SectionBox.Assembled
          title={tFilters.AccessRules.title}
          subtitle={tFilters.AccessRules.description}
        >
          <div className="flex w-full max-w-[822px] flex-col gap-6">
            <div className="w-full max-w-[822px]">
              <SelectTags
                placeholder={tFilters.AccessRules.placeholder}
                label={tFilters.AccessRules.blockedCountries}
                items={countries.map((item) => ({
                  ...item,
                  id: item.value,
                }))}
                selectedTags={selectedBlockedCountries}
                onChange={(e) => {
                  setValue('blockedCountries', e)
                  clearErrors('blockedCountries')
                }}
              />
            </div>

            <div className="flex w-full flex-col">
              <Typography.Body className="text-[#374151]">
                {tFilters.AccessRules?.blockedOS}
              </Typography.Body>
              <Typography.Body className="text-[#989EA4]">
                {tFilters.AccessRules?.blockedOSDescription}
              </Typography.Body>
              <div className="mt-4 flex flex-col gap-6">
                <SwitchGroup
                  id="android-switch"
                  label="Android"
                  enabled={cloakerBlockedOS?.includes('android')}
                  onChange={(active) => toggleSwitch(active, 'android')}
                />
                <SwitchGroup
                  label="iOS"
                  enabled={cloakerBlockedOS?.includes('iOS')}
                  onChange={(active) => toggleSwitch(active, 'iOS')}
                />
                <SwitchGroup
                  label="Linux"
                  enabled={cloakerBlockedOS?.includes('linux')}
                  onChange={(active) => toggleSwitch(active, 'linux')}
                />
                <SwitchGroup
                  label="MacOS"
                  enabled={cloakerBlockedOS?.includes('macOS')}
                  onChange={(active) => toggleSwitch(active, 'macOS')}
                />
                <SwitchGroup
                  label="Windows"
                  enabled={cloakerBlockedOS?.includes('windows')}
                  onChange={(active) => toggleSwitch(active, 'windows')}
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
                onChangeTag={(e) => {
                  setValue('blockedIPs', e)
                  clearErrors('blockedIPs')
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
                onChange={(e) => {
                  setValue('blockedBrowsers', e)
                  clearErrors('blockedBrowsers')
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
                onChange={(e) => {
                  setValue('blockedPlatforms', e)
                  clearErrors('blockedPlatforms')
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
              enabled={cloakerStatus}
              onChange={(active) => {
                setValue('status', active)
                cloakerFiltersActions.setCloakerSetting({ status: active })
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
            disabled={!!Object.keys(errors)?.length}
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
    </LayoutContainer>
  )
}
