'use client'

import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { Drawers } from '@/constants'
import { globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import { useImportLeads } from '../../../../../../../hooks/useImportLeads'
import { ImportLeads } from '@/components/molecules/ImportLeads'

export default function ImportContactsDrawer () {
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

  const { validationErrors = [] } = importData.response

  return (
    <Sheet open={modal.id === Drawers.IMPORT_CONTACT} onOpenChange={close}>
      <SheetContent>
        <div className="flex flex-col h-full justify-between">
          <div className="flex flex-col h-full gap-5">
            <SheetHeader>
              <SheetTitle>
                {t('titleDrawer')}
              </SheetTitle>
            </SheetHeader>

            <ImportLeads {...importLeads} importData={importData} />
          </div>

          <SheetFooter className="sm:flex-col sm:items-center sm:justify-center gap-4 mt-4" >
            {!validationErrors.length
              ? (
              <>
                <Button
                  onClick={onSubmit}
                  isLoading={importData.isLoading}
                  disabled={disableSubmit}
                  className="min-w-[286px] py-4 px-6"
                >
                  {t('save')}
                </Button>
                <Button
                  variant='outlined'
                  onClick={close}
                  className="min-w-[286px] ring-0 text-primary-800"
                >
                  {t('cancel')}
                </Button>
              </>
                )
              : (
              <Button
                onClick={resetFile}
                type='button'
                className='btn flex justify-center min-w-[288px] text-sm py-3.5'
              >
                {tValidations('reload')}
              </Button>
                )}
          </SheetFooter>
        </div>
      </SheetContent>
    </Sheet>
  )
}
