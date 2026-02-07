import { Button, Icons, Input, Label, Modal, Select, TextArea } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Spinner from '@/components/atoms/spinner'
import Switch from '@/components/atoms/switch'
import Tooltip from '@/components/atoms/tooltip'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import FunnelSchema from '@/schemas/funnel'
import { useDomainListQuery } from '@/services/domains/use-domain-querys'
import type { Funnel } from '@/services/funnels/funnels-contract'
import { useEditFunnelMutation } from '@/services/funnels/use-funnel-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { formatPath } from '@/utils/formatters'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export type EditFunnelModalProps = {
  funnel: Funnel
}

export const EditFunnelModal = NiceModal.create(({ funnel }: EditFunnelModalProps) => {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Create', { returnObjects: true })
  const { close, visible } = useSheet()
  const { projectId, projectSlug } = useRouterHook()
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const { mutate: editFunnel, isPending } = useEditFunnelMutation()
  const { data: allDomains } = useDomainListQuery({
    projectId,
  })
  const [selectedDomainItem, setSelectedDomainItem] = useState<{
    id: string | number
    value: string
  } | null>(null)

  const {
    handleSubmit,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(FunnelSchema.edit),
    mode: 'all',
  })

  useEffect(() => {
    if (funnel) {
      setValue('name', funnel.name)
      setValue('description', funnel.description)
      setValue('initialDomainId', funnel.domainId)
      setValue('initialSlug', funnel.path)
      setValue('domainId', funnel.domainId)
      setValue('slug', funnel.path)
      setValue('active', funnel.active)

      const domain = allDomains?.data?.find((item) => item.id === funnel.domainId)

      setSelectedDomainItem({
        id: domain?.id || '',
        value: domain?.name || '',
      })
    }
  }, [funnel, setValue, allDomains])

  const domainName =
    watch('domainId') && allDomains?.data?.find((item) => item.id === watch('domainId'))?.name
  const url = watch('slug')
  const active = watch('active')

  const handleClose = () => {
    close()
  }

  const onSubmit = handleSubmit(async (data) => {
    editFunnel(
      {
        data: {
          ...funnel,
          active: data.active,
          description: data.description,
          domainId: data.domainId,
          name: data.name,
          path: data.slug,
          showVideos: true,
          publishTemplate: false,
          steps: 0,
        },
        funnelSlug: funnel.path,
        projectSlug,
      },
      {
        onSuccess: () => {
          triggerGTagEvent('click', {
            event_label: 'CTA edit',
            event_category: 'funnels',
          })
          appToast.success({
            title: t.Toast.Success.title,
            description: t.Toast.Success.description,
          })
          close()

          return
        },
      },
    )
  })

  const handleInputPathChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value
    const inputPathFormatted = formatPath(value)
    setValue('slug', inputPathFormatted)
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="max-h-[95vh] w-full max-w-[1000px] overflow-y-scroll p-0 [-ms-overflow-style:_none] [scrollbar-width:_none] [&::-webkit-scrollbar]:hidden">
          <div className="flex w-full flex-col gap-4 p-8">
            <button type="button" onClick={handleClose} className="self-end">
              <Icons.Close />
            </button>
            <Modal.Title className="text-left font-bold font-plus-jakarta-sans text-3xl text-[#262626]">
              {t.edit}
            </Modal.Title>

            <div className="mt-2 h-px w-full bg-[#000]/10" />
          </div>
          <div className="flex w-full flex-col gap-6 p-8 pt-0">
            <span className="text-left font-bold font-plus-jakarta-sans text-[#1F2123] text-xl">
              {t.basicData}
            </span>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                void onSubmit(e)
              }}
              className="flex w-full flex-col gap-6"
            >
              <div className="flex w-full flex-col gap-6">
                <div className="flex flex-col gap-2">
                  <Label htmlFor="name" className="font-inter font-semibold text-[#565C61] text-sm">
                    {t.Form.Name.label}
                  </Label>

                  <Input.Field
                    type="text"
                    id="name"
                    placeholder={t.Form.Name.placeholder}
                    {...register('name', {
                      onChange: (e) => {
                        handleInputPathChange(e)
                      },
                    })}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <Label
                    htmlFor="description"
                    className="flex items-center gap-2 font-inter font-semibold text-[#565C61] text-sm"
                  >
                    {t.Form.Description.label}
                    <span className="font-medium text-[#989EA4]">
                      {t.Form.Description.optional}
                    </span>
                  </Label>

                  <TextArea
                    id="description"
                    placeholder={t.Form.Description.placeholder}
                    {...register('description')}
                  />
                </div>
                <div className="flex flex-col gap-6 lg:flex-row">
                  <div className="flex flex-1 flex-col gap-2">
                    <Label
                      htmlFor="domainId"
                      className="flex items-center gap-2 font-inter font-semibold text-[#565C61] text-sm"
                    >
                      {t.Form.Domain.label}
                    </Label>

                    <Select.Root
                      items={
                        allDomains?.data?.map((domain) => ({
                          ...domain,
                          id: domain.id,
                          value: domain.name,
                        })) || []
                      }
                      onSelectedItemChange={({ selectedItem }) => {
                        if (!selectedItem) return

                        setValue('domainId', selectedItem.id)
                        setSelectedDomainItem(selectedItem)
                      }}
                      selectedItem={selectedDomainItem}
                    >
                      <div className="menu-scroll relative w-full">
                        <Select.Button
                          placeholder={t.Form.Domain.placeholder}
                          hasError={'domainId' in errors}
                          className={cn('cm-input-medium cm-input-solid-primary items-center')}
                        >
                          {({ isOpen, selectedItem, placeholder }) => {
                            return (
                              <>
                                <p className="text-left font-medium text-sm">
                                  {selectedItem ? selectedItem?.value : placeholder}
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
                        <Select.List className="max-h-[250px] rounded-3xl border bg-white p-0">
                          {({ highlightedIndex, getItemProps, items }) =>
                            items.map((item, index) => (
                              <li
                                className="cm-select-item flex h-[56px] items-center gap-4 truncate p-6"
                                key={item.value}
                                data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                                {...getItemProps({
                                  item: { id: item.value, value: item.value },
                                  index,
                                })}
                              >
                                <div className="w-full text-start">
                                  <p className="font-semibold text-heading text-sm">{item.value}</p>
                                </div>

                                {/* {item.active && (
                                  <Icons.CheckCircle
                                    width={16}
                                    height={16}
                                    className='fill-primary-500'
                                  />
                                )} */}
                              </li>
                            ))
                          }
                        </Select.List>
                      </div>
                    </Select.Root>
                  </div>

                  <div className="flex flex-1 flex-col gap-2">
                    <Label
                      htmlFor="slug"
                      className="flex items-center gap-2 font-inter font-semibold text-[#565C61] text-sm"
                    >
                      {t.Form.Slug.label}
                    </Label>
                    <div className="relative flex flex-1 rounded-xl shadow-box-shadow">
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
                        id="slug"
                        placeholder={t.Form.Slug.placeholder}
                        {...register('slug')}
                        className="rounded-l-none shadow-none"
                      />
                    </div>
                  </div>
                </div>

                {domainName && url && (
                  <div className="w-full">
                    <div className="relative flex w-full items-center justify-between rounded-full bg-gray-100 p-6 shadow-none">
                      <div className="flex w-full justify-between gap-1 font-medium text-[#03a0f0] text-sm tracking-tighter">
                        <p id="linkUrl" className="truncate">
                          https://{domainName}/{url}
                        </p>

                        <Tooltip message="Copiado" side="bottom" open={openTooltip[0]}>
                          <Icons.Copy
                            width={24}
                            height={24}
                            className="cursor-pointer stroke-[#03a0f0]"
                            onClick={() => handleTooltipCopy(`https://${domainName}/${url}`)}
                          />
                        </Tooltip>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex items-center justify-between gap-4 rounded-lg p-4 outline outline-1 outline-[#000000]/5 outline-offset-[-1px]">
                  <Label
                    htmlFor="active"
                    className="flex items-center gap-2 font-inter font-semibold text-[#565C61] text-sm"
                  >
                    {t.Form.Status.label}
                  </Label>

                  <Switch
                    id="active"
                    enabled={active}
                    onChange={(isActive) => setValue('active', isActive)}
                  />
                </div>
              </div>

              <div className="flex w-full justify-end gap-4 border-[#000]/10 border-t pt-6">
                <Modal.Cancel>
                  <Button
                    onClick={handleClose}
                    className="w-full min-w-[160px] max-w-[160px]"
                    variant="outlined"
                  >
                    {t.Actions.cancel}
                  </Button>
                </Modal.Cancel>
                <Button
                  className={cn('w-full min-w-[160px] max-w-[160px]', {
                    'hover:bg-gray-100': isPending,
                  })}
                  disabled={isPending}
                >
                  {isPending ? <Spinner className="mx-auto h-5 w-5" /> : t.Actions.update}
                </Button>
              </div>
            </form>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
