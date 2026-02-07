import { useState, useEffect } from 'react'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalStore, globalActions } from '@/store'
import { Drawers } from '@/constants'
import { Checkbox } from '@/components/atoms'
import { leadsFiltersActions } from '@/store/ducks/leadsFilters'
import DualListSelector from '@/components/molecules/DualListSelector'
import { Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { leadsActions } from '@/store/ducks/leads'
import { useErrors } from '@/hooks'

export default function OrganizeColumnsDrawer () {
  const {
    modal: { id, info },
    leadsFilters: { filters: { columns, kanbanColumns } },
    leads: { showFirstKanbanSettings, refetch },
    tags: { listAll: listAllTags },
  } = useSnapshot(globalStore)

  const t = useTranslations('Leads.OrganizeColumns')
  const errorMessages = useTranslations('Error')

  const kanbanBaseColumns = ['name', 'email', 'telephone', 'createdAt']

  const { getMessage } = useErrors(errorMessages)
  const [visibilityChanges, setVisibilityChanges] = useState()
  const [selectedTags, setSelectedTags] = useState([])
  const [avaliableTags, setAvaliableTags] = useState(listAllTags?.data || [])
  const haveSettings = showFirstKanbanSettings?.data
  const kanbanSettingsTags = showFirstKanbanSettings?.data?.tags || []
  const tags = selectedTags?.map(tag => tag.id)
  const isKanban = info?.isKanban

  const handleCheckedChange = (id, isChecked) => {
    setVisibilityChanges(prev => ({ ...prev, [id]: isChecked }))
  }

  const filterAvailableTags = (allTags, selectedTags) => {
    return allTags?.filter(tag => !selectedTags?.some(selected => selected.id === tag.id))
  }

  const handleClose = () => {
    setSelectedTags(kanbanSettingsTags)
    setAvaliableTags(filterAvailableTags(listAllTags?.data, kanbanSettingsTags))
    modalActions.close()
  }

  useEffect(() => {
    if (!id) {
      setSelectedTags(kanbanSettingsTags)
      setAvaliableTags(filterAvailableTags(listAllTags?.data, kanbanSettingsTags))
    }
  }, [id])

  useEffect(() => {
    leadsActions.getFirstKanbanSettings()
  }, [refetch])

  useEffect(() => {
    if (haveSettings && kanbanSettingsTags.length > 0) {
      setSelectedTags(kanbanSettingsTags)
      setAvaliableTags(filterAvailableTags(listAllTags?.data, kanbanSettingsTags))
    }
  }, [haveSettings, listAllTags?.data, kanbanSettingsTags])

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

  const handleApplyChanges = async () => {
    if (visibilityChanges) {
      Object.entries(visibilityChanges).forEach(([id, visibility]) => {
        leadsFiltersActions.toggleColumnVisibility(id, visibility)
      })
      handleClose()
    }

    if (isKanban) {
      if (tags.length === 0) {
        handleClose()
        return
      }
      const { isSuccess, error } = await leadsActions.setTagsOnKanbanSettings({
        id: showFirstKanbanSettings?.data?.id,
        tags
      })

      if (isSuccess) {
        handleClose()
        return
      }

      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })
    }
  }

  return (
    <Sheet open={id === Drawers.ORGANIZE_COLUMNS} onOpenChange={handleClose}>
      <SheetContent className='flex flex-col h-full'>
        <SheetHeader>
          <SheetTitle>{t('title')}</SheetTitle>
        </SheetHeader>
        <div>
        <h3 className='font-semibold mt-10 mb-6'>
           {t('show')}
        </h3>
        {isKanban
          ? <div className='grid grid-cols-2 gap-4'>
              {kanbanBaseColumns?.map(option => (
                <div key={option}>
                  <Checkbox
                  label={t(option)}
                  checked={kanbanColumns.includes(option)}
                  labelClass="text-sm text-black-base font-medium"
                  checkboxClass='w-5 h-5'
                  onCheckedChange={(isChecked) => {
                    if (isChecked) {
                      leadsFiltersActions.set('kanbanColumns', option)
                      return
                    }

                    if (kanbanColumns.length === 1 && option === 'name') return

                    if (kanbanColumns.length === 1) {
                      leadsFiltersActions.set('kanbanColumns', 'name')
                    }

                    leadsFiltersActions.remove('kanbanColumns', option)
                  }}
                  />
                </div>
              ))}
            </div>
          : <div className='grid grid-cols-2 gap-4'>
              {columns?.filter(column => !column.ignore).map(option => (
                  <div key={option.id}>
                    <Checkbox
                      label={option.label}
                      checked={visibilityChanges?.[option.id] !== undefined ? visibilityChanges[option.id] : option.visible}
                      labelClass="text-sm text-black-base font-medium"
                      checkboxClass='w-5 h-5'
                      onCheckedChange={isChecked => handleCheckedChange(option.id, isChecked)}
                      />
                  </div>
              ))}
            </div>
        }
        </div>
       {isKanban &&
       <div className='mt-10 border-t border-[#D7DDE6] pt-5'>
          <h3 className='font-semibold mb-6 font-manrope'>
            {t('showKanbans')}
          </h3>
         <DualListSelector
          selectedTags={selectedTags}
          avaliableTags={avaliableTags}
          onSelect={handleSelect}
          onRemove={handleRemove}
         />
        </div>}
        <div className='flex justify-center mt-auto'>
          <Button
          variant='solid'
          className='max-w-[286px]'
          onClick={handleApplyChanges}
          >
            {t('apply')}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
