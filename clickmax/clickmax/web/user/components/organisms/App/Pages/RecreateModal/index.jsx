'use client'

import { useSnapshot } from 'valtio'
import { Modal } from '@/components/molecules'
import { globalActions, globalStore } from '@/store'
import NewPageTemplates from './Templates'
import { cn } from '@/utils/classnames'
import { Modals } from '@/constants'
import ConfirmModal from './Confirm'

export default function RecreateModal () {
  const {
    modal,
  } = useSnapshot(globalStore)

  const handleClose = () => {
    globalActions.modal.close()
  }

  const open = modal.id === Modals.RECREATE_PAGE

  return (
    <>
      <Modal open={open} onOpenChange={e => e}>
        <Modal.Body
          className={
            cn('sm:w-[90%] sm:max-w-[1198px] max-h-[717px] !p-0 relative h-[80vh]')
          }
        >
          <NewPageTemplates handleClose={handleClose} />
        </Modal.Body>
      </Modal>

      <ConfirmModal />
    </>
  )
}
