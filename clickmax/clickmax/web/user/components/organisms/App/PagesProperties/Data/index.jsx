'use client'

import { SectionBox, Label, TextArea, Icons, Button, Input, Select, Spinner } from '@clickmax/ui'
import pageBlockTypes from '@clickmax/config/pageBlockTypes.js'
import { useParams, useRouter } from 'next/navigation'
import { zodResolver } from '@hookform/resolvers/zod'
import pageTypes from '@clickmax/config/pageTypes.js'
import { useTranslations } from 'next-intl'
import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { useSnapshot } from 'valtio'

import { Typography, Switch, Tooltip, Icons as IconsAtoms, ErrorText } from '@/components/atoms'
import { ElevioCategories, FormKeys, Modals } from '@/constants'
import { ElevioModal, FileDrop } from '@/components/molecules'
import { pageActions, pageStore } from '@/store/ducks/page'
import { useCopyToClipboard, useErrors } from '@/hooks'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { formatPath } from '@/utils/formatters'
import DeletePage from '../DeleteModalPage'
import DeleteImage from '../DeleteModal'
import { cn } from '@/utils/classnames'
import { PageSchema } from '@/schemas'

export default function Data () {
  const router = useRouter()
  const t = useTranslations('PagesProperties')
  const t2 = useTranslations('PageTypes')
  const t3 = useTranslations('SchemaErrors')
  const t4 = useTranslations('PageBlockTypes')

  const { projectSlug, pageSlug } = useParams()
  const [domainName, setDomainName] = useState('')
  const [url, setUrl] = useState('')
  const {
    page: { show },
    filter,
    user,
  } = useSnapshot(globalStore)

  const [publishTemplate, setPublishTemplate] = useState(false)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { edit } = useSnapshot(pageStore)

  const preventCacheId = Date.now()
  const srcWithPreventCache = `${show.data?.favIconUrl}?${preventCacheId}`

  const {
    handleSubmit,
    register,
    setValue,
    clearErrors,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(PageSchema.edit),
    mode: 'all',
  })

  const watchTypeField = watch('type')
  const name = watch('name')

  const handleInputPathChange = (event) => {
    const value = event.target.value
    const inputPathFormatted = formatPath(value)

    setValue('slug', inputPathFormatted)
  }

  const onSubmit = handleSubmit(async (payload) => {
    const { isSuccess, error } = await globalActions.page.edit({
      projectSlug,
      pageSlug,
      body: show.data?.body,
      ...payload,
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      router.push(`/projects/${projectSlug}/pages`)
      return
    }
    if (!isSuccess) {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })
    }
  })

  useEffect(() => {
    if (user.profile?.template) {
      pageTypes.Bloco = 'Bloco'
    }
  }, [user])

  useEffect(() => {
    globalActions.filter.getDomains({ projectSlug })
    globalActions.page.show({
      projectSlug,
      pageSlug,
    })

    return () => globalActions.page.resetShow()
  }, [])

  useEffect(() => {
    if (show.data) {
      const isBlockTemplate = show.data?.type === 'Bloco'

      setValue('initialSlug', show.data?.slug)
      setValue('initialDomainId', show.data?.domainId)
      setValue('name', show.data?.name)
      setValue('description', show.data?.description || '')
      setValue('slug', show.data?.slug)
      setValue('domainId', show.data?.domainId)
      setValue('type', show.data?.type)
      setValue('seoName', show.data?.seoName || show.data?.name)
      setValue(
        'seoDescription',
        show.data?.seoDescription || show.data?.description
      )
      setValue('editorVersion', show.data?.editorVersion || 'v2')
      setDomainName(show.data?.domainName)
      setUrl(show.data?.slug)

      if (show.data?.type === 'Captura') {
        setValue(
          'configs.formRedirectUrl',
          show.data?.configs?.formRedirectUrl
        )
      }

      if (isBlockTemplate) {
        setValue('configs.category', show.data?.configs?.category)
        setValue('publishTemplate', show.data?.configs?.publishBlockTemplate)
        setPublishTemplate(show.data?.configs?.publishBlockTemplate)
      } else {
        setValue('publishTemplate', show.data?.template)
        setPublishTemplate(show.data?.template)
      }
    }
  }, [show.data])

  const [hover, setHover] = useState(false)
  const {
    changeFavicon: { loading },
  } = useSnapshot(pageStore)

  const handleChangeFile = async (files) => {
    const file = files[0]

    const reader = new FileReader()

    reader.onload = async function (event) {
      const image = new Image()
      image.src = event.target.result

      image.onload = async function () {
        if (image.width > 256 || image.height > 256) {
          return globalActions.toast.open({
            title: t('Toast.title2'),
            description: t('Toast.description2'),
            type: 'error',
          })
        }

        if (file.size > 2048 * 1024) {
          return globalActions.toast.open({
            title: t('Toast.title3'),
            description: t('Toast.description3'),
            type: 'error',
          })
        }

        await pageActions.changeFavicon({
          projectSlug,
          pageSlug,
          file,
        })
      }
    }

    reader.readAsDataURL(file)
  }

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  return (
    <form id={FormKeys.EDIT_PAGE} onSubmit={onSubmit} className="flex flex-col gap-8">
      <div className="flex justify-between items-center px-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircle />
          <Typography.Body size="sm" className="text-[#4D5258] font-semibold">
            {t('labelSave')}
          </Typography.Body>
        </div>

        <Button form={FormKeys.EDIT_PAGE} disabled={!edit.edited} type='submit' className='min-w-[288px] w-full'>
          {t('save')}
        </Button>
      </div>

      <SectionBox.Assembled
        title={t('Data.title')}
        subtitle={t('Data.desc')}
      >
        <div className="flex flex-col gap-8">
          <div className="relative flex flex-col gap-4">
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' htmlFor="name" required>
              {t('Data.name')}
            </Label>
            <Input.Field
              {...register('name')}
              error={errors?.name && t3(errors?.name?.message)}
              className="mt-2"
              placeholder={t('Data.namePlaceholder')}
              id="name"
              onChange={(e) => {
                handleInputPathChange(e)
                globalActions.page.setEdited()
              }}
            />
          </div>

          <div className="relative flex flex-col gap-4">
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' htmlFor="description">
              {t('Data.description')}
            </Label>
            <TextArea
              {...register('description')}
              error={errors?.description && t3(errors?.description?.message)}
              className="mt-2"
              placeholder={t('Data.descriptionPlaceholder')}
              id="description"
              onChange={() => {
                globalActions.page.setEdited()
              }}
            />
          </div>

          <div className="relative flex flex-col gap-4">
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' htmlFor="type" required>
              {t('Data.type')}
            </Label>
            <Select.Root
              items={Object.entries(pageTypes).map(([key, value]) => ({
                name: t2(key),
                value,
              }))}
              onSelectedItemChange={({ selectedItem }) => {
                clearErrors('formRedirectUrl')
                setValue('configs.formRedirectUrl', '')
                globalActions.page.setEdited()
                setValue('type', selectedItem.value)
              }}
            >
              <div className='relative menu-scroll flex-1'>
                <Select.Button
                  placeholder={t2(show.data?.type)}
                  hasError={'adPageId' in errors}
                  className='border rounded-full border-[#B7C2D2] py-3.5 px-6 flex items-center gap-4'
                >
                  {({ isOpen, selectedItem }) => {
                    const label = typeof selectedItem === 'string' ? filter?.pages?.find(item => item.value === selectedItem)?.name : selectedItem?.name

                    return (
                      <>
                        <p className='text-sm font-normal'>
                          {selectedItem
                            ? label
                            : t2(show.data?.type)}
                        </p>
                        {
                          <Icons.ArrowDown
                            width={16}
                            height={16}
                            className={cn(
                              'stroke-subtitle',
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
                <Select.List className='bg-white border rounded-lg max-h-[250px] p-0'>
                  {({ highlightedIndex, getItemProps, items }) => (
                    <>
                      {items.map((item, index) => (
                        <li
                          className='cm-select-item h-[56px] truncate p-6 flex items-center gap-4'
                          key={item.id}
                          data-state={
                            highlightedIndex === index
                              ? 'selected'
                              : 'unselected'
                          }
                          {...getItemProps({
                            item: { id: item.id, value: item.value, name: item.name },
                            index,
                          })}
                        >
                          <div className='w-full text-start'>
                            <p className='text-heading text-base font-semibold'>
                              {item?.name}
                            </p>
                          </div>
                        </li>
                      ))}
                    </>
                  )}
                </Select.List>
                {errors?.adPageId?.message && (
                  <div className='absolute top-full lef-0'>
                    <ErrorText>{t2(errors.adPageId?.message)}</ErrorText>
                  </div>
                )}
              </div>
            </Select.Root>
          </div>

          {watchTypeField === 'Captura' && show.data?.editorVersion !== 'v2' && (
            <div className="relative flex flex-col gap-4">
              <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' htmlFor="configs.formRedirectUrl" required>
                {t('Data.pathTitle')}
              </Label>
              <Input.Field
                {...register('configs.formRedirectUrl')}
                placeholder={t('Data.pathTitle')}
                maxLength={undefined}
                error={
                  errors?.configs?.formRedirectUrl &&
                  t3(errors?.configs?.formRedirectUrl?.message)
                }
                className="mt-2"
                id="configs.formRedirectUrl"
                onChange={() => {
                  globalActions.page.setEdited()
                }}
              />
            </div>
          )}
          {user.profile?.template && watchTypeField === 'Bloco' && (
            <div className="relative flex flex-col gap-4">
              <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' htmlFor="configs.category" required>
                {t4('Data.category')}
              </Label>
              <Select.Root
                items={Object.entries(pageBlockTypes).map(([key, value]) => ({
                  name: t4(key),
                  value,
                }))}
                onSelectedItemChange={({ selectedItem }) => {
                  setValue('configs.category', selectedItem.value)
                  globalActions.page.setEdited()
                }}
              >
                <div className='relative menu-scroll flex-1'>
                  <Select.Button
                    placeholder={show.data?.configs?.category
                      ? t4(show.data?.configs?.category)
                      : t4('Data.category')}
                    hasError={'adPageId' in errors}
                    className='border rounded-full border-[#B7C2D2] py-3.5 px-6 flex items-center gap-4'
                  >
                    {({ isOpen, selectedItem }) => {
                      const label = typeof selectedItem === 'string' ? filter?.pages?.find(item => item.value === selectedItem)?.name : selectedItem?.name

                      return (
                        <>
                          <p className='text-sm font-normal'>
                            {selectedItem
                              ? label
                              : t4('Data.category')}
                          </p>
                          {
                            <Icons.ArrowDown
                              width={16}
                              height={16}
                              className={cn(
                                'stroke-subtitle',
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
                  <Select.List className='bg-white border rounded-lg max-h-[250px] p-0'>
                    {({ highlightedIndex, getItemProps, items }) => (
                      <>
                        {items.map((item, index) => (
                          <li
                            className='cm-select-item h-[56px] truncate p-6 flex items-center gap-4'
                            key={item.id}
                            data-state={
                              highlightedIndex === index
                                ? 'selected'
                                : 'unselected'
                            }
                            {...getItemProps({
                              item: { id: item.id, value: item.value, name: item.name },
                              index,
                            })}
                          >
                            <div className='w-full text-start'>
                              <p className='text-heading text-base font-semibold'>
                                {item?.name}
                              </p>
                            </div>
                          </li>
                        ))}
                      </>
                    )}
                  </Select.List>
                  {errors?.adPageId?.message && (
                    <div className='absolute top-full lef-0'>
                      <ErrorText>{t2(errors.adPageId?.message)}</ErrorText>
                    </div>
                  )}
                </div>
              </Select.Root>
            </div>
          )}
          {user.profile?.template && (
            <div className="relative flex items-center justify-between gap-4">
              <Typography.Body className="text-[#374151] max-w-[45ch] w-full">
                {t('Data.template')}
              </Typography.Body>
              <Switch
                enabled={publishTemplate}
                onChange={(active) => {
                  globalActions.page.setEdited()
                  setPublishTemplate(active)
                  setValue('publishTemplate', active)
                }}
              />
            </div>
          )}
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled
        title={t('Data.urlTitle')}
        subtitle={t('Data.urlDescription')}
      >
        <div className="flex flex-col gap-8">
          <div className='flex flex-col gap-4'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]' required>
              {t('Data.domain')}
            </Label>
            <div className="flex gap-2 items-center">
              <Select.Root
                items={filter.domains}
                onSelectedItemChange={({ selectedItem }) => {
                  globalActions.page.setEdited()
                  setValue('domainId', selectedItem.value)
                  const domain = filter.domains.filter(
                    domain => domain.value === selectedItem.value
                  )
                  setDomainName(domain[0].originalName)
                }}
              >
                <div className='relative menu-scroll flex-1'>
                  <Select.Button
                    placeholder={show.data?.domainName}
                    hasError={'adPageId' in errors}
                    className='border rounded-full border-[#B7C2D2] py-3.5 px-6 flex items-center gap-4'
                  >
                    {({ isOpen, selectedItem }) => {
                      const label = typeof selectedItem === 'string' ? filter?.pages?.find(item => item.value === selectedItem)?.name : selectedItem?.name

                      return (
                        <>
                          <p className='text-sm font-normal text-nowrap'>
                            {selectedItem
                              ? label
                              : show.data?.domainName}
                          </p>
                          <Icons.ArrowDown
                            width={16}
                            height={16}
                            className={cn(
                              'stroke-subtitle',
                              !isOpen
                                ? 'rotate-0 transition-transform'
                                : 'rotate-180 transition-transform',
                            )}
                          />
                        </>
                      )
                    }}
                  </Select.Button>
                  <Select.List className='bg-white border rounded-lg max-h-[250px] p-0'>
                    {({ highlightedIndex, getItemProps, items }) => (
                      <>
                        {items.map((item, index) => (
                          <li
                            className='cm-select-item h-[56px] truncate p-6 flex items-center gap-4'
                            key={item.id}
                            data-state={
                              highlightedIndex === index
                                ? 'selected'
                                : 'unselected'
                            }
                            {...getItemProps({
                              item: { id: item.id, value: item.value, name: item.name },
                              index,
                            })}
                          >
                            <div className='w-full text-start'>
                              <p className='text-heading text-base font-semibold'>
                                {item?.name}
                              </p>
                            </div>
                          </li>
                        ))}
                      </>
                    )}
                  </Select.List>
                  {errors?.adPageId?.message && (
                    <div className='absolute top-full lef-0'>
                      <ErrorText>{t2(errors.adPageId?.message)}</ErrorText>
                    </div>
                  )}
                </div>
              </Select.Root>

              <div className="relative flex flex-1">
                <Input.Adornment className="rounded-r-none rounded-l-[32px] border-r-0 px-6 py-4 bg-white" error={'route' in errors}>
                  <IconsAtoms.Bar className="stroke-heading inline" />
                </Input.Adornment>
                <Input.Field
                  {...register('slug')}
                  error={'slug' in errors}
                  className="rounded-l-none shadow-none"
                  placeholder={t('Data.slugPlaceholder')}
                  id="slug"
                  onChange={(e) => {
                    globalActions.page.setEdited()
                    setUrl(e.target.value)
                  }}
                />
                {errors?.slug?.message && (
                  <div className='absolute top-full lef-0'>
                    <ErrorText>{t2(errors.slug?.message)}</ErrorText>
                  </div>
                )}
              </div>
            </div>
            {show.data?.url && (
              <div className="flex justify-between text-primary-max font-medium w-full text-base p-6 bg-details-hover2 rounded-full">
                <p id="linkUrl">
                  {domainName && `https://${domainName}/${url}`}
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
                      handleTooltipCopy(`https://${show?.data?.url}`)
                    }
                  />
                </Tooltip>
              </div>
            )}
          </div>
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled
        title={t('Data.Favicon.title')}
        subtitle={t('Data.Favicon.subtitle')}
      >
        <div className='flex flex-col gap-8'>
          <div className='relative flex flex-col gap-4'>
            <Label className='font-medium text-sm -tracking-[0.07px] leading-[120%]'>
              {t('Data.Favicon.label')}
            </Label>
            <Typography.Body size="sm" className="text-subtitle font-medium">
              {t('Data.Favicon.help')}
            </Typography.Body>
            <div className="w-full max-w-[256px] h-[256px] border border-[#D7DDE6] rounded">
              {show.data?.favIconUrl
                ? (
                  <div
                    onMouseEnter={() => setHover(true)}
                    onMouseLeave={() => setHover(false)}
                    className="w-full h-full flex items-center justify-center overflow-hidden relative rounded"
                  >
                    {loading
                      ? (
                      <Spinner className="fill-primary-max border-dashed border" />
                        )
                      : (
                      <img src={srcWithPreventCache} width={114} height={114} />
                        )}

                    <div
                      className={`w-full h-full flex flex-wrap items-center justify-center absolute bg-[#2c2c2caa] opacity-${
                        hover ? 100 : 0
                      } transition-opacity`}
                    >
                      <div className="w-full flex flex-wrap justify-center items-center gap-4">
                        <FileDrop
                          disabled={!!loading}
                          fileDropConfig={{
                            onDrop: handleChangeFile,
                            accept: { 'image/*': ['.png', '.ico'] },
                          }}
                        >
                          <Button type="button">
                            {t('Data.Image.title')}
                          </Button>
                        </FileDrop>
                        <Button
                          type="button"
                          variant="outlined"
                          onClick={() =>
                            modalActions.open({
                              id: Modals.DELETE_FAVICON,
                              info: { projectSlug, pageSlug },
                            })
                          }
                        >
                          {t('Data.Image.delete')}
                        </Button>
                      </div>
                    </div>
                  </div>
                  )
                : (
                  <FileDrop
                    disabled={!!loading}
                    fileDropConfig={{
                      onDrop: handleChangeFile,
                      accept: { 'image/*': ['.png', '.ico'] },
                    }}
                    className="flex cursor-pointer flex-col h-[256px] gap-4 items-center justify-center border border-dashed border-[#D7DDE6] rounded-lg text-gray-900 shadow-sm p-7 leading-4 focus:ring-inset focus:ring-primary-max text-center"
                  >
                    <IconsAtoms.Upload
                      size={24}
                      width={24}
                      className="stroke-heading inline"
                    />
                    <Typography.Body size="sm" className="text-text-darker font-bold">
                      {t('Data.Image.subtitle1')}
                    </Typography.Body>
                    <Typography.Body
                      size="sm"
                      className="text-primary-max  font-bold pb-4"
                    >
                      {t('Data.Image.subtitle2')}
                    </Typography.Body>
                    <Typography.Subtitle size="sm" className="text-text-lighter">
                      {t('Data.Image.subtitle3')}
                    </Typography.Subtitle>
                  </FileDrop>
                  )}
            </div>
          </div>
        </div>
      </SectionBox.Assembled>

      <DeletePage />
      <DeleteImage />
      <div className="flex justify-between items-center px-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircle />
          <Typography.Body size="sm" className="text-[#4D5258] font-semibold">
            {t('labelSave')}
          </Typography.Body>
        </div>

        <Button form={FormKeys.EDIT_PAGE} disabled={!edit.edited} type='submit' className='min-w-[288px] w-full'>
          {t('save')}
        </Button>
      </div>

      <div className="flex justify-center">
        <ElevioModal category="Páginas" categoryId={ElevioCategories.PAGE}/>
      </div>

      <div className='flex flex-nowrap bg-white justify-between items-center px-6 py-6 mt-16 rounded-2xl'>
        <p className='text-sm text-gray-700 font-semibold leading-[16.8px] -tracking-[0.7px]'>
          {t('Data.deleteDescription')}
        </p>
        <Button
          type='button'
          className='bg-white w-[166px] min-w-[166px] border border-gray-400 h-[40px] max-h-[40px] text-red-800'
          disabled={!name}
          onClick={() =>
            modalActions.open({
              id: Modals.DELETE_PAGE,
              info: {
                projectSlug,
                pageSlug,
                name,
              },
            })
          }
        >
          {t('Data.deleteButton')}
        </Button>
      </div>
    </form>
  )
}
