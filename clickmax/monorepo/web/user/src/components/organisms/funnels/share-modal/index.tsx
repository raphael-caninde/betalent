import { Button, Icons, Input, Label, Modal, Skeleton } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Checkbox from '@/components/atoms/checkbox'
import IconsAtoms from '@/components/atoms/icons'
import Tooltip from '@/components/atoms/tooltip'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import type { Funnel } from '@/services/funnels/funnels-contract'
import {
  useEditFunnelMutation,
  useShareFunnelMutation,
} from '@/services/funnels/use-funnel-mutation'
import { useShowFunnelQuery } from '@/services/funnels/use-funnel-querys'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export const ShareFunnelModal = NiceModal.create(({ funnelSlug }: { funnelSlug: string }) => {
  const { t: translations } = useTranslation()
  const t = translations('Funnels.Share', { returnObjects: true })

  const { close, visible } = useSheet()

  const { projectSlug } = useRouterHook()

  const { data: funnel, isPending } = useShowFunnelQuery({
    projectSlug,
    funnelSlug,
  })

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const [checked, setChecked] = useState<boolean>(false)
  const [isDisableEditName, setIsDisabledEditName] = useState(false)
  const [sharedName, setSharedName] = useState(funnel?.sharedName ?? funnel?.name)

  const refInputName = useRef<HTMLInputElement>(null)

  const { mutate: shareFunnel } = useShareFunnelMutation()
  const { mutate: editFunnel, isPending: isPendingEdit } = useEditFunnelMutation()

  useEffect(() => {
    if (funnel && !funnel.token) {
      setSharedName(funnel.sharedName ?? funnel.name)
      shareFunnel({
        projectSlug,
        funnelSlug: funnel.path,
      })
    }
  }, [funnel])

  const handleClose = () => {
    close()
  }

  const handleUpdateFunnel = (funnelData: Partial<Funnel>) => {
    if (funnel) {
      editFunnel(
        {
          data: {
            ...funnel,
            ...funnelData,
            publishTemplate: !!funnel?.template,
          },
          funnelSlug: funnel?.path,
          projectSlug,
        },
        {
          onSuccess: () => {
            triggerGTagEvent('click', {
              event_label: 'CTA edit name share',
              event_category: 'funnels',
            })
            appToast.success({
              title: t.Toast.Updated.title,
              description: t.Toast.Updated.description,
            })
            setIsDisabledEditName(!isDisableEditName)
            return
          },
        },
      )
    }
  }

  const handleUpdateName = () => {
    handleUpdateFunnel({
      sharedName,
    })
  }

  const handleUpdateUniqueShared = (uniqueShare: boolean) => {
    handleUpdateFunnel({
      uniqueShare,
    })
  }

  useEffect(() => {
    if (funnel) {
      setChecked(funnel.uniqueShare)
    }
  }, [funnel])

  useEffect(() => {
    if (funnel) {
      handleUpdateUniqueShared(checked)
    }
  }, [checked])

  const enableInputName = () => {
    setIsDisabledEditName((prevState) => !prevState)
    refInputName.current?.focus()
  }

  const link =
    typeof window === 'undefined'
      ? ''
      : `${window.location.protocol}//${window.location.host}/import-funnel/${funnel?.token || ''}`

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="max-h-[95vh] w-full max-w-[640px] overflow-y-scroll p-0 [-ms-overflow-style:_none] [scrollbar-width:_none] [&::-webkit-scrollbar]:hidden">
          {isPending ? (
            <Skeleton />
          ) : (
            <>
              <div className="flex w-full flex-col gap-4 p-8">
                <button type="button" onClick={handleClose} className="self-end">
                  <Icons.Close />
                </button>
                <Modal.Title className="text-left font-bold font-plus-jakarta-sans text-3xl text-[#262626]">
                  {t.title}
                </Modal.Title>
                <div className="mt-2 h-px w-full bg-[#000]/10" />
              </div>

              <div className="flex w-full flex-col gap-6 p-8 pt-0">
                <span className="text-left font-inter font-medium text-[#a1a1aa] text-sm">
                  {t.subtitle}
                </span>

                <div className="flex flex-col gap-6">
                  <div className="flex flex-col gap-2">
                    <Label
                      htmlFor="name"
                      className="font-inter font-semibold text-[#565C61] text-sm"
                    >
                      {t.Form.Name.label}
                    </Label>

                    <div className="relative">
                      <Input.Field
                        disabled={!isDisableEditName}
                        type="text"
                        id="name"
                        placeholder={t.Form.Name.placeholder}
                        value={sharedName}
                        onChange={(e) => {
                          setSharedName(e.currentTarget.value)
                        }}
                        ref={refInputName}
                      />

                      <Button
                        onClick={() =>
                          !isDisableEditName ? enableInputName() : handleUpdateName()
                        }
                        className="-translate-y-1/2 absolute top-1/2 right-3 py-1"
                        variant={!isDisableEditName ? 'outlined' : 'solid'}
                        size="small"
                        disabled={isPendingEdit}
                      >
                        {!isDisableEditName ? t.edit : t.save}
                      </Button>
                    </div>
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label
                      htmlFor="name"
                      className="font-inter font-semibold text-[#565C61] text-sm"
                    >
                      {t.Form.Link.label}
                    </Label>

                    <div
                      className={cn(
                        'flex items-center gap-2 rounded-full bg-[#000000]/[4%] py-2 pr-2 pl-6',
                        {
                          'cursor-not-allowed blur-md': !funnel?.token,
                        },
                      )}
                    >
                      <span
                        className={cn(
                          'flex flex-1 items-center font-inter font-normal text-[#262626] text-sm',
                        )}
                      >
                        {link}
                      </span>
                      <Tooltip message={t.Form.Link.tooltip} open={openTooltip[0] || undefined}>
                        <button
                          type="button"
                          onClick={() => handleTooltipCopy(link)}
                          disabled={!funnel?.token}
                          className="disabled:cursor-not-allowed"
                        >
                          <div className="flex size-10 min-w-10 items-center justify-center rounded-full bg-[#ffffff]">
                            <IconsAtoms.Copy className="h-5 w-5 stroke-[#a1a1aa] transition-colors" />
                          </div>
                        </button>
                      </Tooltip>
                    </div>
                  </div>

                  <div className="flex items-center justify-start gap-2">
                    <Checkbox
                      id="inactive"
                      checked={checked}
                      onCheckedChange={(value) => setChecked(value === true)}
                    />

                    <Label
                      htmlFor="active"
                      className="flex items-center gap-2 font-inter font-normal text-[#262626] text-sm"
                    >
                      {t.Form.Inactive.label}
                    </Label>
                  </div>

                  {/* <div className="flex flex-col gap-6">
                <div className="h-px w-full bg-[#000]/10" />
                <div className="flex flex-col gap-2">
                  <Label htmlFor="name" className="font-inter font-semibold text-[#565C61] text-sm">
                    {t.Form.Name.label}
                  </Label>

                  <span className="text-left font-inter font-medium text-[#a1a1aa] text-sm">
                    {t.Form.Emails.help}
                  </span>

                  <div className="mt-2 flex items-center gap-4">
                    <Input.Field
                      type="text"
                      id="emails"
                      placeholder={t.Form.Emails.placeholder}
                      value={emails}
                      onChange={(e) => {
                        setEmails(e.currentTarget.value)
                      }}
                      className="flex-1"
                    />

                    <button type="button" onClick={handleSendEmails} disabled={isPendingSendEmails}>
                      <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                        <div className="flex size-10 min-w-10 items-center justify-center rounded-full bg-[#1C2024]">
                          <IconsAtoms.Send className="h-5 w-5 stroke-[#D4FF00] transition-colors" />
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div> */}
                </div>

                <div className="flex w-full justify-end gap-4 border-[#000]/10 border-t pt-6">
                  <Modal.Cancel>
                    <Button
                      onClick={handleClose}
                      className="w-full min-w-[160px] max-w-[160px]"
                      variant="outlined"
                    >
                      {t.close}
                    </Button>
                  </Modal.Cancel>
                </div>
              </div>
            </>
          )}
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
