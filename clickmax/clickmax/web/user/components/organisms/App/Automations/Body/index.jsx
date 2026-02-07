'use client'

import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import DuplicateModal from '../DuplicateModal'
import TemplateModal from '../TemplateModal'
import DeleteModal from '../DeleteModal'
import ShareModal from '../ShareModal'
import Table from '../Table'
import PauseModal from '../PauseModal'
import ArchiveModal from '../ArchiveModal'
import { useAutomationRows } from '@/components/atoms/AutomationRows'
import ModalSettings from '../../WhatsAppSending/ModalSettings'

export default function Body () {
  const {
    workflow: { listAll },
  } = useSnapshot(globalStore)

  const rows = useAutomationRows({ automation: listAll.data })

  return (
    <>
      <Table rows={rows} />
      <DeleteModal />
      <DuplicateModal />
      <ShareModal />
      <TemplateModal />
      <PauseModal />
      <ArchiveModal />
      <ModalSettings />
    </>
  )
}
