'use client'

import { useState, useEffect } from 'react'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalStore, globalActions } from '@/store'
import { Modal, Button } from '@clickmax/ui'
import { Icons, Spinner } from '@/components/atoms'
import DualListSelector from '../DualListSelector'
import { useTranslations } from 'next-intl'
import { leadsActions } from '@/store/ducks/leads'
import { useErrors } from '@/hooks'

export default function KanbanSettingsModal () {
  const t = useTranslations('Leads.OrganizeColumns.kanbanSettings')
  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    modal: { id, info },
    leads: { showFirstKanbanSettings, refetch },
    tags: { listAll: listAllTags },
  } = useSnapshot(globalStore)

  const [selectedTags, setSelectedTags] = useState([])
  const [avaliableTags, setAvaliableTags] = useState(listAllTags?.data || [])
  const tags = selectedTags?.map(tag => tag.id)

  const { onSuccess } = info || {}

  const handleClose = () => {
    setAvaliableTags(listAllTags?.data)
    setSelectedTags([])
    modalActions.close()
  }

  useEffect(() => {
    leadsActions.getFirstKanbanSettings()
  }, [refetch])

  useEffect(() => {
    setAvaliableTags(listAllTags?.data || [])
  }, [listAllTags?.data])

  const handleSelect = (item) => {
    const index = avaliableTags.findIndex(i => i.id === item.id)
    if (index !== -1) {
      setSelectedTags(prev => [...prev, { ...item, index }])
      setAvaliableTags(prev => prev.filter(tag => tag.id !== item.id))
    }
  }

  const handleRemove = (item) => {
    setSelectedTags(prev => prev.filter(tag => tag.id !== item.id))
    if (item.index !== undefined) {
      setAvaliableTags(prev => [
        ...prev.slice(0, item.index),
        item,
        ...prev.slice(item.index)
      ])
    } else {
      setAvaliableTags(prev => [...prev, item])
    }
  }

  const handleSave = async () => {
    const { isSuccess, error } = await leadsActions.createKanbanSettings({
      name: 'default',
      tags
    })
    if (isSuccess) {
      onSuccess()
      handleClose()
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  }

  return (
    <Modal.Root open={id === Modals.KANBAN_SETTINGS} onClose={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='w-full max-w-[902px]'>
        <button
         onClick={handleClose}
         className='bg-[#F9FAFB] w-[25px] h-[25px] rounded-full flex justify-center items-center absolute top-[-40px] right-0'>
         <Icons.Close2 width={12} height={12} stroke='#363940'/>
        </button>
         <div className='w-full flex justify-start'>
             <Modal.Title>{t('title')}</Modal.Title>
         </div>
         <div className='w-full mt-8 flex flex-col gap-4'>
            <DualListSelector className='w-[395px] h-[226px]' avaliableTags={avaliableTags} selectedTags={selectedTags} onSelect={handleSelect} onRemove={handleRemove}/>
            <div className='w-full flex justify-end items-center gap-4'>
                <button className='border-none text-[#1D0092] text-[13px] font-semibold' onClick={handleClose}>{t('cancel')}</button>
                <Button
                className='min-w-[224px] flex items-center justify-center'
                onClick={handleSave}
                disabled={!selectedTags.length}
                >
                {showFirstKanbanSettings.isLoading ? <Spinner className='w-4 h-4'/> : t('save')}
                </Button>
            </div>
         </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
