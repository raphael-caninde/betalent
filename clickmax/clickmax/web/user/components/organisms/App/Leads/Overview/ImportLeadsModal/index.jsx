'use client'

import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { useTranslations } from 'next-intl'
import { Button } from '@clickmax/ui'
import { useImportLeads } from '@/hooks/useImportLeads'
import { ImportLeads } from '@/components/molecules/ImportLeads'

export default function ImportLeadsModal () {
  const t = useTranslations('Leads.ImportLeads')
  const tValidations = useTranslations('Leads.ImportLeads.validationErros')
  const { modal } = useSnapshot(globalStore)

  const {
    importData,
    disableSubmit,
    onSubmit,
    close,
    resetFile,
    ...importLeads
  } = useImportLeads({ onClose: modalActions.close })

  const { validationErrors = [], metrics } = importData.response

  return (
    <Modal open={modal.id === Modals.IMPORT_LEADS} onOpenChange={close}>
      <Modal.Body className="sm:pt-[48px] sm:px-6 sm:pb-7">
        <Modal.Content>
          <Modal.Title className='pb-6 text-2xl font-semibold text-black-base'>{t('title')}</Modal.Title>

          <ImportLeads {...importLeads} importData={importData} />

          {!metrics
            ? (
              <div className='w-full flex justify-center mt-4 min-w-[288px]'>
                <Button
                  type='button'
                  isLoading={importData.isLoading}
                  disabled={disableSubmit}
                  onClick={onSubmit}
                  className='btn flex justify-center min-w-[288px] text-sm py-3.5'
                >
                  {t('save')}
                </Button>
              </div>
              )
            : (
              <div className='w-full flex justify-center mt-4 min-w-[288px]'>
                <Button
                  onClick={resetFile}
                  type='button'
                  className='btn flex justify-center min-w-[288px] text-sm py-3.5'
                >
                  {tValidations(!validationErrors.length ? 'reupload' : 'reload')}
                </Button>
              </div>
              )}
        </Modal.Content>
      </Modal.Body>
    </Modal>
  )
}
