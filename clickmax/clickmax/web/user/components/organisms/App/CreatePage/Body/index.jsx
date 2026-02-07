'use client'

import { Icons, Typography, Switch, Tooltip } from '@/components/atoms'
import {
  SectionBox,
  Label,
  Input,
  Button,
  Select,
  ErrorField,
  Icons as NewIcons,
} from '@clickmax/ui'
import { ElevioCategories, FormKeys, Modals } from '@/constants'
import pageTypes from '@clickmax/config/pageTypes.js'
import { PageSchema } from '@/schemas'
import { globalActions, globalStore } from '@/store'
import { zodResolver } from '@hookform/resolvers/zod'
import { pageStore } from '@/store/ducks/page'
import { cn } from '@/utils/classnames'

import { useTranslations } from 'next-intl'
import { useParams, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'
import { formatPath } from '@/utils/formatters'
import { useCopyToClipboard, useErrors } from '@/hooks'
import ExceededModal from '../../ExceededModal'
import { ElevioModal, PageCard } from '@/components/molecules'
import pageBlockTypes from '@clickmax/config/pageBlockTypes'
import Link from 'next/link'

export default function Body () {
  const router = useRouter()
  const t = useTranslations('CreatePage')
  const t2 = useTranslations('PageTypes')
  const t3 = useTranslations('SchemaErrors')
  const t4 = useTranslations('PageBlockTypes')

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const { projectSlug } = useParams()

  const { funnelEditor, filter, user } = useSnapshot(globalStore)

  const { create } = useSnapshot(pageStore)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const [publishTemplate, setPublishTemplate] = useState(false)

  const selectedTemplate = funnelEditor.createPage.selectedTemplate || {}
  const isBlankPage = selectedTemplate.id === 'blank'
  const [domainName, setDomainName] = useState('')
  const [url, setUrl] = useState('')

  const {
    handleSubmit,
    register,
    setValue,
    clearErrors,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(PageSchema.create),
    mode: 'all',
  })

  const watchTypeField = watch('type')

  const handleInputPathChange = (event) => {
    const value = event.target.value
    const inputPathFormatted = formatPath(value)
    setValue('slug', inputPathFormatted)
    setUrl(inputPathFormatted)
  }

  const onSubmit = handleSubmit(async (data) => {
    const queryParams = new URLSearchParams(
      typeof window === 'undefined' ? null : window.location.search
    )

    const templateId = queryParams.get('id')

    const {
      isSuccess: pageSuccessfullyCreated,
      error,
      response,
    } = await globalActions.page.create({ projectSlug, templateId, ...data })

    if (pageSuccessfullyCreated) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push(`/projects/${projectSlug}/pages/${response?.slug}/editor`)

      return
    }

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Pages', ...error },
      })
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  })

  const [selectedDomainItem, setSelectedDomainItem] = useState()

  useEffect(() => {
    if (user.profile?.template) {
      pageTypes.Bloco = 'Bloco'
    }
  }, [user])

  useEffect(() => {
    (async () => {
      const { response } = await globalActions.filter.getDomains({
        projectSlug,
      })

      if (response.length === 1) {
        setValue('domainId', response[0].value)
        setSelectedDomainItem(response[0])
      }
    })()

    setValue('editorVersion', selectedTemplate.editorVersion || 'v2')
  }, [])

  useEffect(() => {
    if (selectedTemplate.id && selectedTemplate.id !== 'blank') {
      setValue('templateId', selectedTemplate.id)
      setValue('type', selectedTemplate.type)
    }
  }, [selectedTemplate])

  return (
    <>
      <div className="flex justify-between pb-6 px-6">
        <div className="flex gap-2 items-center">
          <Icons.CheckCircleFilled2 />

          <p className="leading-8 text-cap font-semibold text-gray-800">
            {t('Data.descSaveText')}
          </p>
        </div>

        <Button
          form={FormKeys.CREATE_PAGE}
          type="submit"
          disabled={!create.creating}
          className="h-12 min-w-[288px] text-sm font-semibold"
        >
          {t('create')}
        </Button>
      </div>

      <div className="pb-6 flex gap-32">
        <form
          id={FormKeys.CREATE_PAGE}
          onSubmit={onSubmit}
          className="flex flex-col gap-8 rounded-2xl w-full"
        >
          <SectionBox.Assembled
            title={t('Data.title')}
            subtitle={t('Data.desc')}
            rootClassName="rounded-2xl py-8"
          >
            <div className="flex flex-row gap-8">
              <div className="flex w-full flex-col gap-6">
                <div className="w-full">
                  <Label
                    htmlFor="name"
                    required
                    className="text-sm font-medium"
                  >
                    {t('Data.name')}
                  </Label>
                  <Input.Field
                    {...register('name')}
                    error={'name' in errors}
                    className="mt-4"
                    placeholder={t('Data.namePlaceholder')}
                    id="name"
                    onChange={(e) => {
                      handleInputPathChange(e)
                      globalActions.page.setCreating()
                    }}
                  />
                </div>

                <div className="w-full">
                  <Label htmlFor="description" className="text-sm font-medium">
                    {t('Data.description')}
                  </Label>
                  <Input.Field
                    placeholder={t('Data.descriptionPlaceholder')}
                    className="mt-4"
                    id="description"
                    defaultValue=""
                    onValueChange={(value) => {
                      setValue('description', value)
                      globalActions.page.setCreating()
                    }}
                    rows={1}
                  />
                </div>

                <div className="w-full">
                  <Label
                    htmlFor="type"
                    className="text-sm font-medium"
                    required
                  >
                    {t('Data.type')}
                  </Label>
                  <Select.Root
                    items={Object.entries(pageTypes).map(([key, value]) => ({
                      name: t2(key),
                      value,
                    }))}
                    onSelectedItemChange={({ selectedItem }) => {
                      setValue('type', selectedItem.value)
                      clearErrors('configs.formRedirectUrl')
                      setValue('configs.formRedirectUrl', '')
                      globalActions.page.setCreating()
                    }}
                    initialSelectedItem={
                      selectedTemplate.type
                        ? Object.entries(pageTypes)
                          .map(([key, value]) => ({
                            name: t2(key),
                            value,
                          }))
                          .find(
                            item => item.value === selectedTemplate.type
                          )
                        : null
                    }
                  >
                    <div className="relative menu-scroll w-full">
                      <Select.Button
                        placeholder={t('Data.pageTypePlaceholder')}
                        hasError={'type' in errors}
                        className={cn(
                          'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4'
                        )}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className="text-sm font-medium">
                                {selectedItem
                                  ? selectedItem?.name
                                  : placeholder}
                              </p>
                              {
                                <NewIcons.ArrowDown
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
                      <Select.List className="bg-white border rounded-3xl max-h-[250px] mt-2 p-0">
                        {({ highlightedIndex, getItemProps, items }) => (
                          <>
                            {items.map((item, index) => (
                              <li
                                className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                                key={item.value}
                                data-state={
                                  highlightedIndex === index
                                    ? 'selected'
                                    : 'unselected'
                                }
                                {...getItemProps({
                                  item: { id: item.name, value: item.value },
                                  index,
                                })}
                              >
                                <div className="w-full text-start">
                                  <p className="text-heading text-sm font-semibold">
                                    {item.name}
                                  </p>
                                </div>
                                {item.active && (
                                  <NewIcons.CheckCircle
                                    width={16}
                                    height={16}
                                    className="fill-primary-500"
                                  />
                                )}
                              </li>
                            ))}
                          </>
                        )}
                      </Select.List>
                    </div>
                  </Select.Root>
                </div>

                {watchTypeField === 'Captura' &&
                  selectedTemplate.editorVersion !== 'v2' &&
                  !isBlankPage && (
                    <div className="w-full">
                      <Label
                        htmlFor="configs.formRedirectUrl"
                        className="text-sm font-medium"
                        required
                      >
                        {t('Data.path')}
                      </Label>
                      <Input.Field
                        {...register('configs.formRedirectUrl')}
                        placeholder={t('Data.path')}
                        maxLength={undefined}
                        error={
                          errors?.configs?.formRedirectUrl ||
                          t3(errors?.configs?.formRedirectUrl?.message)
                        }
                        className="mt-4"
                        id="configs.formRedirectUrl"
                        onChange={() => {
                          globalActions.page.setCreating()
                        }}
                      />
                    </div>
                )}

                {user.profile?.template && watchTypeField === 'Bloco' && (
                  <div className="w-full">
                    <Label
                      htmlFor="type"
                      className="text-sm font-medium"
                      required
                    >
                      {t4('Data.category')}
                    </Label>
                    <Select.Root
                      items={Object.entries(pageBlockTypes).map(
                        ([key, value]) => ({
                          name: t4(key),
                          value,
                        })
                      )}
                      onSelectedItemChange={({ selectedItem }) => {
                        setValue('configs.category', selectedItem.value)
                        clearErrors('configs.category')
                        globalActions.page.setCreating()
                      }}
                    >
                      <div className="relative menu-scroll w-full">
                        <Select.Button
                          placeholder={t4('Data.category')}
                          hasError={'type' in errors}
                          className={cn(
                            'border rounded-full border-[#B7C2D2] h-[48px] p-6 text-sm flex items-center gap-4 mt-4'
                          )}
                        >
                          {({ isOpen, selectedItem, placeholder }) => {
                            return (
                              <>
                                <p className="text-sm font-medium">
                                  {selectedItem
                                    ? selectedItem?.name
                                    : placeholder}
                                </p>
                                {
                                  <NewIcons.ArrowDown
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
                        <Select.List className="bg-white border rounded-3xl max-h-[250px] mt-2 p-0">
                          {({ highlightedIndex, getItemProps, items }) => (
                            <>
                              {items.map((item, index) => (
                                <li
                                  className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                                  key={item.value}
                                  data-state={
                                    highlightedIndex === index
                                      ? 'selected'
                                      : 'unselected'
                                  }
                                  {...getItemProps({
                                    item: { id: item.name, value: item.value },
                                    index,
                                  })}
                                >
                                  <div className="w-full text-start">
                                    <p className="text-heading text-sm font-semibold">
                                      {item.name}
                                    </p>
                                  </div>
                                  {item.active && (
                                    <NewIcons.CheckCircle
                                      width={16}
                                      height={16}
                                      className="fill-primary-500"
                                    />
                                  )}
                                </li>
                              ))}
                            </>
                          )}
                        </Select.List>
                      </div>
                    </Select.Root>
                  </div>
                )}
              </div>

              <div className="w-full max-w-[288px]">
                <PageCard
                  {...selectedTemplate}
                  onSelect={() => null}
                  isPreview
                />
              </div>
            </div>
          </SectionBox.Assembled>

          <SectionBox.Assembled
            title={t('Data.urlTitle')}
            subtitle={t('Data.urlDesc')}
            rootClassName="rounded-2xl py-8"
          >
            <div className="flex flex-col gap-4">
              <div className="flex flex-row gap-2">
                <div className="w-full flex flex-col gap-4">
                  <Label
                    htmlFor="domain"
                    required
                    className="text-sm font-medium"
                  >
                    {t('Data.domain')}
                  </Label>

                  <Select.Root
                    items={filter.domains}
                    onSelectedItemChange={({ selectedItem }) => {
                      if (!selectedItem) return

                      setValue('domainId', selectedItem.value)
                      const domain = filter.domains.filter(
                        domain => domain.value === selectedItem.value
                      )
                      setDomainName(domain[0].originalName)
                      globalActions.page.setCreating()
                      setSelectedDomainItem(selectedItem)
                    }}
                    selectedItem={selectedDomainItem}
                  >
                    <div className="relative menu-scroll w-full">
                      <Select.Button
                        placeholder={t('Data.domainPlaceholder')}
                        hasError={'domainId' in errors}
                        className={cn(
                          'border rounded-full border-[#B7C2D2] h-[48px] mb-[6px] text-sm p-6 flex items-center gap-4'
                        )}
                      >
                        {({ isOpen, selectedItem, placeholder }) => {
                          return (
                            <>
                              <p className="text-sm font-medium">
                                {selectedItem
                                  ? selectedItem?.name
                                  : placeholder}
                              </p>
                              {
                                <NewIcons.ArrowDown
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
                      <Select.List className="bg-white border rounded-3xl max-h-[250px] p-0">
                        {({ highlightedIndex, getItemProps, items }) => (
                          <>
                            {items.map((item, index) => (
                              <li
                                className="cm-select-item h-[56px] truncate p-6 flex items-center gap-4"
                                key={item.value}
                                data-state={
                                  highlightedIndex === index
                                    ? 'selected'
                                    : 'unselected'
                                }
                                {...getItemProps({
                                  item: { id: item.name, value: item.value },
                                  index,
                                })}
                              >
                                <div className="w-full text-start">
                                  <p className="text-heading text-sm font-semibold">
                                    {item.name}
                                  </p>
                                </div>
                                {item.active && (
                                  <NewIcons.CheckCircle
                                    width={16}
                                    height={16}
                                    className="fill-primary-500"
                                  />
                                )}
                              </li>
                            ))}
                          </>
                        )}
                      </Select.List>
                    </div>
                  </Select.Root>

                  {filter.domains?.length === 0 && (
                    <span className="flex gap-1 pt-1">
                      <Icons.ExclamationCircle
                        width={16}
                        height={16}
                        className="transition-colors stroke-[#7A8696]"
                      />
                      <Typography.Body size="xs" className="font-semibold">
                        {t('Data.domainInfo')}
                      </Typography.Body>
                    </span>
                  )}
                </div>
                <div className="w-full flex flex-col gap-4 relative">
                  <Label htmlFor="url" required className="text-sm font-medium">
                    {t('Data.url')}
                  </Label>
                  <div className="flex shadow-sm">
                    <Input.Adornment className="rounded-r-none rounded-l-[32px] border-r-0 px-6 py-4 bg-white">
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
                      {...register('slug')}
                      error={'slug' in errors}
                      className="rounded-l-none shadow-none"
                      placeholder={t('Data.urlPlaceholder')}
                      id="url"
                      onChange={(e) => {
                        globalActions.page.setCreating()
                        setUrl(e.target.value)
                      }}
                    />
                  </div>
                  {errors.slug?.message && (
                    <ErrorField className="mt-0">
                      {t3(errors.slug?.message)}
                    </ErrorField>
                  )}
                </div>
              </div>

              {domainName && url && (
                <div className="w-full">
                  <div className="relative flex items-center justify-between w-full p-6 shadow-none bg-main-500/10 rounded-2xl">
                    <div className="flex justify-between text-primary-max text-base font-semibold tracking-tighter w-full">
                      <p id="linkUrl">
                        https://{domainName}/{url}
                      </p>
                      <Tooltip
                        message="Copiado"
                        side="bottom"
                        open={openTooltip[0]}
                      >
                        <Icons.Copy
                          width={24}
                          height={24}
                          className="stroke-primary-max cursor-pointer"
                          onClick={() =>
                            handleTooltipCopy(`https://${domainName}/${url}`)
                          }
                        />
                      </Tooltip>
                    </div>
                  </div>
                </div>
              )}

              {user.profile?.template && (
                <div className="w-full flex gap-2 items-center">
                  <Label>{t('Data.publicTemplate')}</Label>
                  <Switch
                    enabled={publishTemplate}
                    onChange={(active) => {
                      globalActions.page.setCreating()
                      setPublishTemplate(active)
                      setValue('publishTemplate', active)
                    }}
                  />
                </div>
              )}
            </div>
          </SectionBox.Assembled>
        </form>
      </div>
      <div className="flex justify-between pb-6 px-6">
        <div className="flex gap-2 items-center">
          <Icons.CheckCircleFilled2 />

          <p className="leading-8 text-cap font-semibold text-gray-800">
            {t('Data.descSaveText')}
          </p>
        </div>
        <div className='flex items-center gap-8'>
          <Button asChild variant='outlined' size='large' className="min-w-[166px] ring-0 text-primary-800">
            <Link href={`/projects/${projectSlug}/pages`}>
              {t('cancel')}
            </Link>
          </Button>

          <Button
            form={FormKeys.CREATE_PAGE}
            type="submit"
            disabled={!create.creating || create.isLoading}
            isLoading={create.isLoading}
            className="h-12 min-w-[288px] text-sm font-semibold"
            >
            {t('create')}
          </Button>
          </div>
      </div>

      <ElevioModal
        category={t('Help.name')}
        categoryId={ElevioCategories.PAGE}
      />

      <ExceededModal />
    </>
  )
}
