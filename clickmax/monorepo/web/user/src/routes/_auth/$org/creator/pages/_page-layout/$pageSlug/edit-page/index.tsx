import { Button, Icons, Input, Label, SectionBox, Select, TextArea } from '@clickmax/ui'
import { pageBlockTypes, pageTypes } from '@clickmax/ui-config'
import { zodResolver } from '@hookform/resolvers/zod'
import { createFileRoute, useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import ErrorText from '@/components/atoms/error-text'
import { default as IconsAtoms } from '@/components/atoms/icons'
import Spinner from '@/components/atoms/spinner'
import Switch from '@/components/atoms/switch'
import Tooltip from '@/components/atoms/tooltip'
import Typography from '@/components/atoms/typography'
import FileDrop from '@/components/molecules/file-drop'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import PageSchema from '@/schemas/page'
import { useFilterDomainsQuery, useFilterPagesQuery } from '@/services/filters/use-filter-query'
import {
  useChangeFaviconSignedUrlMutation,
  useEditPageMutation,
} from '@/services/pages/use-pages-mutation'
import { useShowPageQuery } from '@/services/pages/use-pages-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { openDeleteFaviconModal, openDeletePageModal } from '@/store/modals/open-modals'
import { formatPath } from '@/utils/formatters'

export const Route = createFileRoute('/_auth/$org/creator/pages/_page-layout/$pageSlug/edit-page/')(
  {
    component: EditPage,
  },
)

function EditPage() {
  const { t: translations } = useTranslation()
  const t = translations('PagesProperties', { returnObjects: true })
  const t2 = translations('PageTypes', { returnObjects: true })
  const t4 = translations('PageBlockTypes', { returnObjects: true })

  const navigate = useNavigate()

  const { orgSlug, projectSlug, pageSlug } = useRouterHook()

  const { data: user } = useUserQuery()

  const { data: showPage } = useShowPageQuery({
    projectSlug,
    pageSlug,
  })

  const { data: domainsData } = useFilterDomainsQuery({ projectSlug })
  const { data: pagesData } = useFilterPagesQuery({ projectSlug })

  const { mutateAsync: editPage, isPending: isPendingEditPage } = useEditPageMutation()

  const { mutateAsync: changeFavicon, isPending: isPendingChangeFavicon } =
    useChangeFaviconSignedUrlMutation()

  const [domainName, setDomainName] = useState('')
  const [url, setUrl] = useState('')

  const [publishTemplate, setPublishTemplate] = useState(false)

  const preventCacheId = Date.now()
  const srcWithPreventCache = `${showPage?.favIconUrl}?${preventCacheId}`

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

  interface InputPathChangeEvent extends React.ChangeEvent<HTMLInputElement> {}

  const handleInputPathChange = (event: InputPathChangeEvent): void => {
    const value = event.target.value
    const inputPathFormatted = formatPath(value)

    setValue('slug', inputPathFormatted)
  }

  const onSubmit = handleSubmit(async (payload) => {
    await editPage(
      {
        projectSlug,
        pageSlug,
        ...payload,
      },
      {
        onSuccess: () => {
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })

          void navigate({ to: `/${orgSlug}/creator/pages` })
          return
        },
      },
    )
  })

  useEffect(() => {
    if (user?.profile.template) {
      pageTypes.Bloco = 'Bloco'
    }
  }, [user])

  useEffect(() => {
    if (showPage) {
      const isBlockTemplate = showPage?.type === 'Bloco'

      setValue('initialSlug', showPage?.slug)
      setValue('initialDomainId', showPage?.domainId)
      setValue('name', showPage?.name)
      setValue('description', showPage?.description || '')
      setValue('slug', showPage?.slug)
      setValue('domainId', showPage?.domainId)
      setValue('type', showPage?.type)
      setValue('seoName', showPage?.seoName || showPage?.name)
      setValue('seoDescription', showPage?.seoDescription || showPage?.description)
      setValue('editorVersion', showPage?.editorVersion || 'v2')
      setDomainName(showPage?.domainName)
      setUrl(showPage?.slug)

      if (showPage?.type === 'Captura') {
        setValue('configs.formRedirectUrl', showPage?.configs?.formRedirectUrl)
      }

      if (isBlockTemplate) {
        setValue('configs.category', showPage?.configs?.category)
        setValue('publishTemplate', showPage?.configs?.publishBlockTemplate)
        setPublishTemplate(showPage?.configs?.publishBlockTemplate)
      } else {
        setValue('publishTemplate', showPage?.template)
        setPublishTemplate(showPage?.template)
      }
    }
  }, [showPage])

  const [hover, setHover] = useState(false)

  const handleChangeFile = (files: File[]) => {
    const file = files[0]

    if (!file) return

    const reader = new FileReader()

    reader.onload = (event) => {
      const image = new Image()
      if (event.target && typeof event.target.result === 'string') {
        image.src = event.target.result
      }

      image.onload = async () => {
        if (image.width > 256 || image.height > 256) {
          return appToast.error({
            title: t.Toast.title2,
            description: t.Toast.description2,
          })
        }

        if (file.size > 2048 * 1024) {
          return appToast.error({
            title: t.Toast.title3,
            description: t.Toast.description3,
          })
        }

        await changeFavicon({
          projectSlug,
          pageSlug,
          file,
          mimetype: file.type,
        })
        return
      }
    }

    reader.readAsDataURL(file)
  }

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        void onSubmit(e)
      }}
      className="flex flex-col gap-8 rounded-lg p-4 [background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]"
    >
      <div className="flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <Icons.CheckCircle />
          <p className="font-semibold text-[#4D5258]">{t.labelSave}</p>
        </div>

        <Button disabled={isPendingEditPage} type="submit" className="w-full min-w-[288px]">
          {t.save}
        </Button>
      </div>

      <SectionBox.Assembled title={t.Data.title} subtitle={t.Data.desc}>
        <div className="flex flex-col gap-8">
          <div className="relative flex flex-col gap-4">
            <Label
              className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
              htmlFor="name"
              required
            >
              {t.Data.name}
            </Label>
            <Input.Field
              {...register('name')}
              className="mt-2"
              placeholder={t.Data.namePlaceholder}
              id="name"
              onChange={(e) => {
                handleInputPathChange(e)
              }}
            />
          </div>

          <div className="relative flex flex-col gap-4">
            <Label
              className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
              htmlFor="description"
            >
              {t.Data.description}
            </Label>
            <TextArea
              {...register('description')}
              className="mt-2"
              placeholder={t.Data.descriptionPlaceholder}
              id="description"
              onChange={() => {}}
            />
          </div>

          <div className="relative flex flex-col gap-4">
            <Label
              className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
              htmlFor="type"
              required
            >
              {t.Data.type}
            </Label>
            <Select.Root
              items={Object.entries(pageTypes).map(([key, value]) => ({
                id: key,
                value: t2[value as keyof typeof t2],
              }))}
              onSelectedItemChange={({ selectedItem }) => {
                clearErrors('formRedirectUrl')
                setValue('configs.formRedirectUrl', '')
                if (selectedItem) {
                  setValue('type', selectedItem.value)
                }
              }}
            >
              <div className="menu-scroll relative flex-1">
                <Select.Button
                  placeholder={t2[showPage?.type as keyof typeof t2]}
                  hasError={'adPageId' in errors}
                  className="flex items-center gap-4 rounded-lg px-6 py-3.5 shadow-box-shadow"
                >
                  {({ isOpen, selectedItem }) => {
                    return (
                      <>
                        <p className="font-normal text-sm">
                          {selectedItem ? selectedItem.id : t2[showPage?.type as keyof typeof t2]}
                        </p>
                        {
                          <Icons.ArrowDown
                            width={16}
                            height={16}
                            className={cn(
                              'stroke-[#565C61]',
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
                <Select.List className="max-h-[250px] rounded-lg border bg-white p-0">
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

          {watchTypeField === 'Captura' && showPage?.editorVersion !== 'v2' && (
            <div className="relative flex flex-col gap-4">
              <Label
                className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
                htmlFor="configs.formRedirectUrl"
                required
              >
                {t.Data.pathTitle}
              </Label>
              <Input.Field
                {...register('configs.formRedirectUrl')}
                placeholder={t.Data.pathTitle}
                maxLength={undefined}
                className="mt-2"
                id="configs.formRedirectUrl"
                onChange={() => {}}
              />
            </div>
          )}
          {user?.profile.template && watchTypeField === 'Bloco' && (
            <div className="relative flex flex-col gap-4">
              <Label
                className="-tracking-[0.07px] font-medium text-sm leading-[120%]"
                htmlFor="configs.category"
                required
              >
                {t4.Data.category}
              </Label>
              <Select.Root
                items={
                  Object.entries(pageBlockTypes).map(([key, value]) => ({
                    id: key,
                    value: t4[value as keyof typeof t4] as string,
                  })) || []
                }
                onSelectedItemChange={({ selectedItem }) => {
                  if (selectedItem) {
                    setValue('configs.category', selectedItem.value)
                  }
                }}
              >
                <div className="menu-scroll relative flex-1">
                  <Select.Button
                    placeholder={
                      (t4[showPage?.configs?.category as keyof typeof t4] as string) ||
                      t4.Data.category
                    }
                    hasError={'adPageId' in errors}
                    className="flex items-center gap-4 rounded-lg px-6 py-3.5 shadow-box-shadow"
                  >
                    {({ isOpen, selectedItem }) => {
                      const label =
                        pagesData?.find((item) => item.name === selectedItem?.value)?.name ||
                        selectedItem?.value

                      return (
                        <>
                          <p className="font-normal text-sm">
                            {selectedItem ? label : t4.Data.category}
                          </p>
                          {
                            <Icons.ArrowDown
                              width={16}
                              height={16}
                              className={cn(
                                'stroke-[#565C61]',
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
                  <Select.List className="max-h-[250px] rounded-lg border bg-white p-0">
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
          {user?.profile.template && (
            <div className="relative flex items-center justify-between gap-4">
              <Typography.Body className="w-full max-w-[45ch] text-[#374151]">
                {t.Data.template}
              </Typography.Body>
              <Switch
                enabled={publishTemplate}
                onChange={(active) => {
                  setPublishTemplate(active)
                  setValue('publishTemplate', active)
                }}
              />
            </div>
          )}
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled title={t.Data.urlTitle} subtitle={t.Data.urlDescription}>
        <div className="flex flex-col gap-8">
          <div className="flex flex-col gap-4">
            <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]" required>
              {t.Data.domain}
            </Label>
            <div className="flex items-center gap-2">
              <Select.Root
                items={
                  domainsData?.map((domain) => ({
                    value: domain.id,
                    ...domain,
                  })) || []
                }
                onSelectedItemChange={({ selectedItem }) => {
                  if (selectedItem) {
                    setValue('domainId', selectedItem.value)
                    const domain = domainsData?.filter(
                      (domains) => domains.id === selectedItem.value,
                    )
                    if (domain && domain.length > 0) {
                      setDomainName(domain[0]?.name || '')
                    }
                  }
                }}
              >
                <div className="menu-scroll relative flex-1">
                  <Select.Button
                    placeholder={showPage?.domainName}
                    hasError={'adPageId' in errors}
                    className="flex items-center gap-4 rounded-lg px-6 py-3.5 shadow-box-shadow"
                  >
                    {({ isOpen, selectedItem }) => {
                      const itemSelected = selectedItem as {
                        id: string
                        value: string
                        name?: string
                      }
                      const label =
                        pagesData?.find((item) => item.name === selectedItem?.value)?.name ||
                        itemSelected?.name

                      return (
                        <>
                          <p className="text-nowrap font-normal text-sm">
                            {selectedItem ? label : showPage?.domainName}
                          </p>
                          <Icons.ArrowDown
                            width={16}
                            height={16}
                            className={cn(
                              'stroke-[#565C61]',
                              !isOpen
                                ? 'rotate-0 transition-transform'
                                : 'rotate-180 transition-transform',
                            )}
                          />
                        </>
                      )
                    }}
                  </Select.Button>
                  <Select.List className="max-h-[250px] rounded-lg p-0 shadow-box-shadow">
                    {({ highlightedIndex, getItemProps, items }) =>
                      items.map((item, index) => {
                        const itemSelected = item as { id: string; value: string; name: string }
                        return (
                          <li
                            className="cm-select-item flex h-[56px items-center gap-4 truncate bg-white p-6"
                            key={item.id}
                            data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                            {...getItemProps({
                              item: {
                                id: item.id,
                                value: item.value,
                              },
                              index,
                            })}
                          >
                            <div className="w-full text-start">
                              <p className="font-semibold text-base text-heading">
                                {itemSelected?.name}
                              </p>
                            </div>
                          </li>
                        )
                      })
                    }
                  </Select.List>
                  {errors?.adPageId?.message && (
                    <div className="lef-0 absolute top-full">
                      <ErrorText>{t2[errors.adPageId?.message as keyof typeof t2]}</ErrorText>
                    </div>
                  )}
                </div>
              </Select.Root>

              <div className="relative flex flex-1 rounded-lg shadow-box-shadow">
                <Input.Adornment
                  className="rounded-r-none rounded-l-[32px] border-r-0 bg-white px-6 py-4"
                  error={'route' in errors}
                >
                  <IconsAtoms.Bar className="inline stroke-heading" />
                </Input.Adornment>
                <Input.Field
                  {...register('slug')}
                  error={'slug' in errors}
                  className="rounded-l-none shadow-none"
                  placeholder={t.Data.slugPlaceholder}
                  id="slug"
                  onChange={(e) => {
                    setUrl(e.target.value)
                  }}
                />
                {errors?.slug?.message && (
                  <div className="lef-0 absolute top-full">
                    <ErrorText>{t2[errors.slug?.message as keyof typeof t2]}</ErrorText>
                  </div>
                )}
              </div>
            </div>
            {showPage?.url && (
              <div className="flex w-full justify-between rounded-lg bg-details-hover2 p-4 font-medium text-[#49B9FF] text-base">
                <p id="linkUrl">{domainName && `https://${domainName}/${url}`}</p>
                <Tooltip message="Copiado" side="bottom" open={openTooltip[0]}>
                  <Icons.Copy
                    width={24}
                    height={24}
                    className="cursor-pointer stroke-[#49B9FF]"
                    onClick={() => handleTooltipCopy(`https://${showPage?.url}`)}
                  />
                </Tooltip>
              </div>
            )}
          </div>
        </div>
      </SectionBox.Assembled>

      <SectionBox.Assembled title={t.Data.Favicon.title} subtitle={t.Data.Favicon.subtitle}>
        <div className="flex flex-col gap-8">
          <div className="relative flex flex-col gap-4">
            <Label className="-tracking-[0.07px] font-medium text-sm leading-[120%]">
              {t.Data.Favicon.label}
            </Label>
            <Typography.Body size="sm" className="font-medium text-subtitle">
              {t.Data.Favicon.help}
            </Typography.Body>
            <div className="h-[256px] w-full max-w-[256px] rounded border border-[#D7DDE6]">
              {showPage?.favIconUrl ? (
                <div
                  onMouseEnter={() => setHover(true)}
                  onMouseLeave={() => setHover(false)}
                  className="relative flex h-full w-full items-center justify-center overflow-hidden rounded"
                >
                  {isPendingChangeFavicon ? (
                    <Spinner className="border border-dashed fill-[#49B9FF]" />
                  ) : (
                    <img
                      loading="lazy"
                      key={Date.now()}
                      src={srcWithPreventCache}
                      width={114}
                      height={114}
                      alt="favicon"
                    />
                  )}

                  <div
                    className={`absolute flex h-full w-full flex-wrap items-center justify-center bg-[#2c2c2caa] opacity-${
                      hover ? 100 : 0
                    } transition-opacity`}
                  >
                    <div className="flex w-full flex-wrap items-center justify-center gap-4">
                      <FileDrop
                        disabled={isPendingChangeFavicon}
                        fileDropConfig={{
                          onDrop: (files) => void handleChangeFile(files),
                          accept: { 'image/*': ['.png', '.ico'] },
                        }}
                      >
                        <Button type="button">{t.Data.Image.title}</Button>
                      </FileDrop>
                      <Button
                        type="button"
                        variant="outlined"
                        onClick={() =>
                          void openDeleteFaviconModal({
                            projectSlug,
                            pageSlug,
                          })
                        }
                      >
                        {t.Data.Image.delete}
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <FileDrop
                  disabled={isPendingChangeFavicon}
                  fileDropConfig={{
                    onDrop: (files) => void handleChangeFile(files),
                    accept: { 'image/*': ['.png', '.ico'] },
                  }}
                  className="flex h-[256px] cursor-pointer flex-col items-center justify-center gap-4 rounded-lg border border-[#D7DDE6] border-dashed p-7 text-center text-gray-900 leading-4 shadow-sm focus:ring-primary-max focus:ring-inset"
                >
                  <IconsAtoms.Upload size={24} width={24} className="inline stroke-heading" />
                  <Typography.Body size="sm" className="font-bold text-text-darker">
                    {t.Data.Image.subtitle1}
                  </Typography.Body>
                  <Typography.Body size="sm" className="pb-4 font-bold text-primary-max">
                    {t.Data.Image.subtitle2}
                  </Typography.Body>
                  <Typography.Subtitle size="sm" className="text-text-lighter">
                    {t.Data.Image.subtitle3}
                  </Typography.Subtitle>
                </FileDrop>
              )}
            </div>
          </div>
        </div>
      </SectionBox.Assembled>
      <div className="flex items-center justify-between px-6">
        <Button
          type="button"
          variant="outlined"
          className="h-[40px] max-h-[40px] w-[166px] min-w-[166px] text-red-800"
          disabled={!name}
          onClick={() => {
            void openDeletePageModal({
              pageSlug: showPage?.slug || '',
              projectSlug: showPage?.projectSlug || '',
            })
          }}
        >
          {t.Data.deleteButton}
        </Button>

        <Button disabled={isPendingEditPage} type="submit" className="w-full min-w-[288px]">
          {t.save}
        </Button>
      </div>
    </form>
  )
}
