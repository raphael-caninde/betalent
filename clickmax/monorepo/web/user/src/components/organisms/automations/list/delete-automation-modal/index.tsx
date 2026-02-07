import { Button, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { flowsRepository } from '@/repository/flows-repository'
import { queryClient } from '@/shared/api/query-client'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { removeWhitespaces } from '@/utils/format-remove-whites-spaces'

export const DeleteAutomationModal = NiceModal.create(
  ({ flowId, name }: { flowId: string; name: string }) => {
    const { visible, close } = useSheet()
    const handleClose = () => close()

    const { t: translations } = useTranslation()
    const t = translations('Automations.Delete', { returnObjects: true })

    const { useDeleteFlow } = flowsRepository
    const { mutateAsync, isPending } = useDeleteFlow()
    const [confirmName, setName] = useState('')

    const handleArchive = async () => {
      try {
        await mutateAsync({ flowId: flowId })
        queryClient.invalidateQueries({ queryKey: ['get-list-flows'] })
        appToast.success({
          title: t.Toast.Success.title,
          description: t.Toast.Success.description,
        })
        close()
      } catch (_error) {
        appToast.error({
          title: t.Toast.Error.title,
          description: t.Toast.Error.description,
        })
      }
    }

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="gap-8">
            <Icons.Delete width={26} height={26} stroke={'#C5004C'} />
            <Modal.Title>{t.title}</Modal.Title>
            <Modal.Description>
              <div
                className={cn(
                  'mt-5 flex w-full max-w-[1020px] flex-row items-center gap-2 rounded-lg border border-[#C5004C] p-3',
                )}
              >
                <Icons.Warning width={32} height={32} stroke="#C5004C" />
                <h4 className="font-manrope font-medium text-[#C5004C] text-xs leading-[18px]">
                  {t.subtitle}
                </h4>
              </div>
            </Modal.Description>
            <div className="mt-8 w-full">
              <Modal.Description asChild>
                <Label htmlFor="name">
                  {t.enter1} <span className="font-bold text-sm leading-5">'{name}'</span>{' '}
                  {t.enter2}
                </Label>
              </Modal.Description>
              <Input.Field
                id="name"
                className="mt-4"
                placeholder={t.inputPlaceholder}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="mt-8 flex justify-between gap-4">
              <Modal.Cancel>
                <Button
                  onClick={handleClose}
                  className="w-full min-w-[160px] max-w-[160px]"
                  size="large"
                  variant="outlined"
                >
                  {t.cancel}
                </Button>
              </Modal.Cancel>
              <Modal.Action>
                <Button
                  size="large"
                  className={cn('w-full min-w-[160px] max-w-[160px]', {
                    'hover:bg-gray-100':
                      removeWhitespaces(confirmName) !== removeWhitespaces(name) || isPending,
                  })}
                  colorScheme="red"
                  disabled={removeWhitespaces(confirmName) !== removeWhitespaces(name) || isPending}
                  isLoading={isPending}
                  onClick={handleArchive}
                >
                  {t.delete}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
