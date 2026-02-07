import { Modal } from '@/components/molecules'
import { FunnelDefinitions } from '../..'
import { Button } from '@/components/atoms'
import { FormKeys, Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { useTranslations } from 'next-intl'

export default function Settings () {
  const t = useTranslations('FunnelEditor.Setting')

  const { funnel: { edit }, modal: { id } } = useSnapshot(globalStore)

  function handleClose () {
    globalActions.modal.close()
  }

  return (
  <Modal open={Modals.FUNNEL_SETTINGS === id} onOpenChange={handleClose}>
    <Modal.Body className="sm:max-w-[1104px] max-h-[70vh] overflow-y-auto">
      <Modal.Title>{t('title')}</Modal.Title>

      <FunnelDefinitions.Body insideModal/>

      <Modal.Footer>
        <Button form={FormKeys.EDIT_FUNNEL} type='submit' className="btn-primary" disabled={!edit.edited}>{t('save')}</Button>
        <Button className="btn-outlined" onClick={handleClose}>{t('cancel')}</Button>
      </Modal.Footer>
    </Modal.Body>
  </Modal>
  )
}
