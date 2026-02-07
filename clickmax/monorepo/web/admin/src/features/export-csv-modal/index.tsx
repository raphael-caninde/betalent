/* eslint-disable boundaries/element-types */

import { Button, Icons, Input, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useRef } from 'react'

import { useModeration } from '@/entities/workflow/moderation-workflow'
import { useSheet } from '@/shared/lib/hooks/use-sheet'

export const ExportCsvModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const sheetContentRef = useRef<HTMLDivElement | null>(null)

  const {
    snapshot: { projectSelectedId },
  } = useModeration()

  useEffect(() => {
    if (sheetContentRef.current) {
      sheetContentRef.current.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [projectSelectedId])

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={() => close()} />
        <Modal.Content className="flex w-[400px] min-w-[400px] items-start gap-8 bg-white px-8 pt-8 pb-8">
          <Modal.Cancel className="absolute top-5 right-5">
            <div className="flex h-4 w-4 items-center justify-center rounded-full leading-none">
              <Icons.Close className="h-4 w-4" />
            </div>
          </Modal.Cancel>
          <div className="flex w-full flex-col gap-2">
            <div className="w-full">
              <p className="font-medium text-black-base text-sm">Integração</p>
            </div>
            <div className="flex w-full flex-col gap-2">
              <Input.Field type="text" placeholder="insira o código da integração" />
            </div>
            <Button className="mt-8 w-full self-center" size="large">
              Concluir
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
