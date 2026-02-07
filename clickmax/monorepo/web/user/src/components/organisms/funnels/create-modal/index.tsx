import { Button, Icons, Input, Label, Modal, Select } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from '@tanstack/react-router'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import Spinner from '@/components/atoms/spinner'
import Tooltip from '@/components/atoms/tooltip'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import FunnelSchema from '@/schemas/funnel'
import { useDomainListQuery } from '@/services/domains/use-domain-querys'
import {
  useCreateFunnelMutation,
  useCreateFunnelWithTemplateMutation,
} from '@/services/funnels/use-funnel-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { formatPath } from '@/utils/formatters'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export type CreateFunnelModalProps = {
  templateId?: string
}

export const CreateFunnelModal = NiceModal.create(({ templateId = '' }: CreateFunnelModalProps) => {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Create', { returnObjects: true })
  const { close, visible } = useSheet()
  const { projectId, projectSlug, orgSlug } = useRouterHook()
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()
  const { mutate: createFunnel, isPending: isPendingCreateFunnel } = useCreateFunnelMutation()
  const { mutate: createFunnelWithTemplate, isPending: isPendingCreateFunnelWithTemplate } =
    useCreateFunnelWithTemplateMutation()
  const { data: allDomains } = useDomainListQuery({
    projectId,
  })
  const [selectedDomainItem, setSelectedDomainItem] = useState<{
    id: string | number
    value: string
  } | null>(null)
  const navigate = useNavigate()

  const {
    handleSubmit,
    register,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(FunnelSchema.create),
    mode: 'all',
  })

  const domainName =
    watch('domainId') && allDomains?.data?.find((item) => item.id === watch('domainId'))?.name
  const url = watch('slug')

  const handleClose = () => {
    close()
  }

  const onSubmit = handleSubmit(async (data) => {
    if (templateId) {
      createFunnelWithTemplate(
        {
          data: {
            active: data.active,
            category: data.category,
            description: data.description,
            domainId: data.domainId,
            name: data.name,
            path: data.slug,
            publishTemplate: false,
            showVideos: true,
            steps: 0,
            templateId,
          },
          projectSlug,
        },
        {
          onSuccess: (res) => {
            triggerGTagEvent('click', {
              event_label: 'CTA create',
              event_category: 'funnel',
            })
            appToast.success({
              title: t.Toast.Success.title,
              description: t.Toast.Success.description,
            })

            close()
            void navigate({
              to: `/${orgSlug}/creator/funnels/${projectSlug}/${res.path}/editor`,
            })

            return
          },
        },
      )
    } else {
      createFunnel(
        {
          data: {
            active: data.active,
            category: data.category,
            description: data.description,
            domainId: data.domainId,
            name: data.name,
            path: data.slug,
            publishTemplate: false,
            showVideos: true,
            steps: 0,
          },
          projectSlug,
        },
        {
          onSuccess: (res) => {
            triggerGTagEvent('click', {
              event_label: 'CTA create',
              event_category: 'funnel',
            })
            appToast.success({
              title: t.Toast.Success.title,
              description: t.Toast.Success.description,
            })

            close()
            void navigate({
              to: `/${orgSlug}/creator/funnels/${projectSlug}/${res.path}/editor`,
            })

            return
          },
        },
      )
    }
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
        <Modal.Content className="max-h-[95vh] min-h-[12vh] w-full max-w-[1000px] overflow-y-scroll p-0 [-ms-overflow-style:_none] [scrollbar-width:_none] [&::-webkit-scrollbar]:hidden">
          <div className="flex w-full flex-col gap-4 border-[#000]/10 border-b p-8">
            <button type="button" onClick={handleClose} className="self-end">
              <Icons.Close />
            </button>
            <Modal.Title className="text-left font-bold font-plus-jakarta-sans text-3xl text-[#262626]">
              {t.title}
            </Modal.Title>
          </div>
          <div className="flex w-full flex-col gap-6 p-8">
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
                    className="min-h-11 rounded-2 border border-[#E5E7EB] bg-white px-4 shadow-none"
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
                          className={cn(
                            'cm-input-medium cm-input-solid-primary !min-h-11 items-center rounded-2 border border-input-border bg-white px-4 shadow-none',
                          )}
                        >
                          {({ isOpen, selectedItem, placeholder }) => {
                            return (
                              <>
                                <p
                                  className={cn(
                                    'text-left font-medium text-sm',
                                    selectedItem ? 'text-black' : 'text-[#989EA4]',
                                  )}
                                >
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
                        <Select.List className="absolute top-full z-10 mt-1 max-h-[250px] w-full rounded-3xl border bg-white p-0">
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
                                  <p className="font-semibold text-[#262626] text-sm">
                                    {item.value}
                                  </p>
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
                    <div className="relative flex flex-1 rounded-xl">
                      <Input.Adornment
                        className="!min-h-11 !max-h-11 rounded-r-none rounded-l-2 border border-[#E5E7EB] border-r-0 border-solid bg-[#FAFAFA] px-[18px] py-4"
                        error={'route' in errors}
                      >
                        <svg
                          width="6"
                          height="15"
                          viewBox="0 0 6 15"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            d="M5.34091 0.318181L1.59091 14.25H0.363636L4.11364 0.318181H5.34091Z"
                            fill="#989EA4"
                          />
                        </svg>
                      </Input.Adornment>
                      <Input.Field
                        id="slug"
                        placeholder={t.Form.Slug.placeholder}
                        {...register('slug')}
                        className="!min-h-11 !max-h-11 rounded-r-2 rounded-l-none border border-[#E5E7EB] bg-white px-4 shadow-none"
                      />
                    </div>
                  </div>
                </div>

                {domainName && url && (
                  <div className="w-full">
                    <div className="relative flex w-full items-center justify-between rounded-full bg-[#f5f5f5] p-6 shadow-none">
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
              </div>

              <div className="flex w-full justify-end gap-4">
                <Modal.Cancel className="!border-none !border-0 !shadow-none">
                  <Button
                    onClick={handleClose}
                    className="!ring-none !ring-0 w-full min-w-[160px] max-w-[160px] bg-[#f8f4f4] hover:bg-[#f1efef]"
                    variant="outlined"
                  >
                    {t.Actions.cancel}
                  </Button>
                </Modal.Cancel>
                <Button
                  className={cn('w-full min-w-[160px] max-w-[160px]', {
                    'hover:bg-gray-100': isPendingCreateFunnel || isPendingCreateFunnelWithTemplate,
                  })}
                  disabled={isPendingCreateFunnel || isPendingCreateFunnelWithTemplate}
                >
                  {isPendingCreateFunnel || isPendingCreateFunnelWithTemplate ? (
                    <Spinner className="h-5 w-5" />
                  ) : (
                    t.Actions.create
                  )}
                </Button>
              </div>
            </form>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
