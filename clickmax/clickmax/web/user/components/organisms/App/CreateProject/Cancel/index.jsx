import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useTranslations } from 'next-intl'
import { Button } from '@/components/atoms'
import Link from 'next/link'
import { globalStore } from '@/store'
import { useSnapshot } from 'valtio'

export default function Cancel () {
  const t = useTranslations('ProjectCreate.Cancel')

  const { modal: { id } } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  return (
    <Modal open={id === Modals.CANCEL_NEW_PROJECT} onOpenChange={handleClose}>
      <Modal.Body className="sm:max-w-[440px]">
        <Modal.Title>{t('title')}</Modal.Title>
        <Modal.Subtitle>{t('subtitle')}</Modal.Subtitle>
        <Modal.Footer>
          <Link href={'/projects'} >
            <Button className='btn btn-primary' >{t('close')}</Button>
          </Link>
          <Button className="btn btn-outlined" onClick={handleClose}>{t('cancel')}</Button>
        </Modal.Footer>
      </Modal.Body>
    </Modal>
  )
}
