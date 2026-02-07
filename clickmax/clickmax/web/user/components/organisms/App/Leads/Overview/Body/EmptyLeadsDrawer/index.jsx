'use client'

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Drawers } from '@/constants'
import { globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { cn } from '@/utils/classnames'
import { useState } from 'react'
import { Icons } from '@/components/atoms'

export default function EmptyLeadsDrawer () {
  const t = useTranslations('Leads.EmptyDrawer')

  const [selectDrawerAction, setSelectDrawerAction] = useState(null)

  const {
    modal: { id },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
    setSelectDrawerAction(null)
  }

  return (
    <Sheet open={id === Drawers.EMPTY_LEADS} onOpenChange={handleClose}>
      <SheetContent>
        <div className="flex flex-col h-full justify-between">
          <div className="flex flex-col justify-between">
            <SheetHeader className="pb-[65px]">
              <SheetTitle>
                {t('title')}

              </SheetTitle>
            </SheetHeader>
            <div className="flex justify-between gap-3 mb-10">
              <button
                type="button"
                onClick={() => {
                  setSelectDrawerAction('addContact')
                  modalActions.open({ id: Drawers.CREATE_CONTACT })
                }}
                className={cn(
                  'flex flex-col px-3 justify-center items-start w-full h-[101px] max-h-[101px] min-w-[174px] max-w-[50%] gap-10 border rounded-lg border-gray-300',
                  selectDrawerAction === 'addContact' && 'border-[2px] border-primary-700'
                )}
              >
                <Icons.Tags2 width={24} height={24} />
                <p className='text-xs text-black-base leading-[120%] -tracking-[0.06px]'>{t('addContact')}</p>
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectDrawerAction('importContacts')
                  modalActions.open({ id: Drawers.IMPORT_CONTACT })
                }}
                className={cn(
                  'flex flex-col px-3 justify-center items-start w-full h-[101px] max-h-[101px] max-w-[50%] min-w-[174px] gap-10 border rounded-lg border-gray-300',
                  selectDrawerAction === 'importContacts' && 'border-[2px] border-primary-700'
                )}
              >
                <Icons.Plus2 />
                <p className='text-xs text-black-base leading-[120%] -tracking-[0.06px]'>{t('importContacts')}</p>
              </button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}
