import { Icons, Modal, Spinner } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Switch from '@/components/atoms/switch'
import Tooltip from '@/components/atoms/tooltip'
import useCopyToClipboard from '@/hook/use-copy-clipboard'
import { useSheet } from '@/hook/use-sheet'
import { useEnableFlowSharingMutation } from '@/services/flows/use-flow-mutation'
import { useFlowByIdQuery } from '@/services/flows/use-flow-query'
import { cn } from '@/shared/lib/classnames'

export const ShareFlowModal = NiceModal.create(({ id }: { id: string }) => {
  const { t: translations } = useTranslation()
  const t = translations('Automations.Share', { returnObjects: true })

  const { visible, close } = useSheet()

  const [type, setType] = useState('link')
  const [shareSingle, setShareSingle] = useState(false)

  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  const { mutateAsync: enableShare, isPending } = useEnableFlowSharingMutation()
  const { data: flow } = useFlowByIdQuery(id)

  async function handleEnableShare() {
    await enableShare({ flowId: id, enableFlowSharingBody: { shareSingle: false } })
  }

  useEffect(() => {
    if (id) {
      if (!flow?.shareId) {
        handleEnableShare()
      }

      if (flow?.shareSingle) {
        setShareSingle(flow?.shareSingle)
      }
    }
  }, [flow])

  const handleClose = () => {
    close()
  }

  const link =
    typeof window === 'undefined'
      ? ''
      : `${window.location.protocol}//${window.location.host}/import/automation/${flow?.shareId}`

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="min-w-[845px] max-w-[845px] flex-row items-start justify-between gap-6 px-6 py-8">
          {isPending && (
            <div className="absolute inset-0 z-50 flex flex-col items-center justify-center rounded-2xl bg-gray-100">
              <Spinner />
            </div>
          )}
          <Modal.Cancel className="-top-10 absolute right-0">
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-[#f9fafb] leading-none">
              <Icons.Close width={15} height={15} className="h-3 w-3 stroke-black-charcoal" />
            </div>
          </Modal.Cancel>

          <Modal.Title className="w-auto text-start font-manrope font-semibold text-[22px] text-heading leading-tight">
            {t.title}
          </Modal.Title>

          <div className="flex w-full max-w-[489px] flex-col gap-8">
            <div className="hidden justify-between gap-3 rounded-[32px] bg-details-hover2 p-2">
              <button
                type="button"
                className={cn('w-full rounded-[32px] bg-details-hover2 px-6 py-3', {
                  'bg-white shadow': type === 'link',
                })}
                onClick={() => setType('link')}
              >
                <span
                  className={cn(
                    'text-center font-manrope font-semibold text-[#6b7280] text-sm leading-none',
                    {
                      'text-heading': type === 'link',
                    },
                  )}
                >
                  {t.Type.link}
                </span>
              </button>
              <button
                type="button"
                className={cn('w-full rounded-[32px] bg-details-hover2 px-6 py-3', {
                  'bg-white shadow': type === 'email',
                })}
                onClick={() => setType('email')}
              >
                <span
                  className={cn(
                    'text-center font-manrope font-semibold text-[#6b7280] text-sm leading-none',
                    {
                      'text-heading': type === 'email',
                    },
                  )}
                >
                  {t.Type.email}
                </span>
              </button>
            </div>
            {type === 'link' ? (
              <div className="flex flex-col">
                <div className="flex w-full items-center justify-between gap-6 rounded-[100px] bg-[#eff2f7] p-6">
                  <p
                    data-cy="link-url"
                    className="shrink grow basis-0 truncate font-manrope font-medium text-[#03a0f0] text-sm leading-tight"
                  >
                    {link}
                  </p>

                  <Tooltip
                    message={t[openTooltip[0] ? 'linkInfo' : 'linkCopy']}
                    open={openTooltip[0] || undefined}
                  >
                    <Icons.Copy
                      className="h-6 w-6 cursor-pointer stroke-[#03a0f0]"
                      onClick={() => handleTooltipCopy(link)}
                    />
                  </Tooltip>
                </div>
                <div className="my-8 h-px w-full bg-details-line" />
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-col">
                    <span className="font-manrope font-medium text-[#2d2d2d] text-sm leading-tight">
                      {t.labelInactivateLink}
                    </span>
                  </div>
                  <Switch
                    enabled={shareSingle}
                    onChange={async (e) => {
                      setShareSingle(e)
                      await enableShare({ flowId: id, enableFlowSharingBody: { shareSingle: e } })
                    }}
                  />
                </div>
              </div>
            ) : (
              <div className="flex flex-col" />
            )}
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
