import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useBatchUpdateDomainsOnFunnelsMutation } from '@/services/funnels/use-funnel-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'

type ApplyDomainModalProps = {
  domainId: string
  domainName: string
  projectId: string
  projectName: string
}

export const ApplyDomainModal = NiceModal.create(
  ({ domainId, domainName, projectId, projectName }: ApplyDomainModalProps) => {
    const { visible, close } = useSheet()
    const { t: translations } = useTranslation()
    const t = translations('Domains.Apply', {
      returnObjects: true,
    })
    const { mutateAsync: batchUpdateDomainsOnFunnels, isPending } =
      useBatchUpdateDomainsOnFunnelsMutation()

    async function applyDomain() {
      try {
        await batchUpdateDomainsOnFunnels({ domainId, projectId })
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })
        close()
      } catch (_error) {
        appToast.error({
          title: t.Toast.error,
          description: t.Toast.errorDescription,
        })
      }
    }

    return (
      <Modal.Root open={visible} onOpenChange={() => null}>
        <Modal.Portal>
          <Modal.Overlay onClick={() => null} />
          <Modal.Content className="flex max-h-[95vh] w-full max-w-[488px] flex-col items-stretch gap-6 overflow-y-scroll p-10 [-ms-overflow-style:_none] [scrollbar-width:_none] [&::-webkit-scrollbar]:hidden">
            <div className="flex w-full flex-col gap-4">
              <div className="flex flex-col gap-2.5">
                <Modal.Title className="text-left font-bold font-plus-jakarta-sans text-3xl text-[#262626]">
                  {t.title}
                </Modal.Title>
              </div>
            </div>

            <div className="flex h-px w-full bg-[#000]/10" />

            <p className="font-inter font-normal text-[#1F2123] text-base">
              {t.description.replace('{domain}', domainName).replace('{project}', projectName)}
            </p>

            <div className="mt-8 flex justify-end gap-4">
              <Modal.Cancel>
                <Button
                  className="w-full min-w-[160px] max-w-[160px]"
                  variant="outlined"
                  disabled={isPending}
                  onClick={() => {
                    close()
                  }}
                >
                  {t.cancel}
                </Button>
              </Modal.Cancel>
              <Modal.Action>
                <Button
                  data-cy="apply"
                  className={cn('w-full min-w-[160px] max-w-[160px]')}
                  disabled={isPending}
                  isLoading={isPending}
                  onClick={() => void applyDomain()}
                >
                  {t.apply}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
