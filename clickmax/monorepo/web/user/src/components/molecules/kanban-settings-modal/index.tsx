import type { ListTags2xxItem } from '@clickmax/crm-sdk'
import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { useCreateKanbanSettingsMutation } from '@/services/crm/use-crm-mutation'
import { useListTagsQuery } from '@/services/crm/use-crm-query'
import DualListSelector from '../dual-list-selector'

interface KanbanSettingsModalProps {
  onSuccess: () => void
}

export const KanbanSettingsModal = NiceModal.create(({ onSuccess }: KanbanSettingsModalProps) => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('Leads.OrganizeColumns.kanbanSettings', {
    returnObjects: true,
  })

  const [selectedTags, setSelectedTags] = useState<ListTags2xxItem[]>([])
  const [avaliableTags, setAvaliableTags] = useState<ListTags2xxItem[]>([])
  const tags = selectedTags?.map((tag) => tag.id)

  const { data: listAllTags } = useListTagsQuery()
  const { mutateAsync: createKanbanSettings } = useCreateKanbanSettingsMutation()

  const handleClose = () => {
    if (listAllTags) {
      setAvaliableTags(listAllTags)
      setSelectedTags([])
      close()
    }
  }

  useEffect(() => {
    if (listAllTags) {
      setAvaliableTags(listAllTags)
    }
  }, [listAllTags])

  interface TagItem extends ListTags2xxItem {
    index?: number
  }

  const handleSelect = (item: ListTags2xxItem) => {
    const index = avaliableTags.findIndex((i) => i.id === item.id)
    if (index !== -1) {
      setSelectedTags((prev) => [...prev, { ...item, index }])
      setAvaliableTags((prev) => prev.filter((tag) => tag.id !== item.id))
    }
  }

  const handleRemove = (item: TagItem) => {
    setSelectedTags((prev) => prev.filter((tag) => tag.id !== item.id))
    if (item.index !== undefined) {
      setAvaliableTags((prev) => [...prev.slice(0, item.index), item, ...prev.slice(item.index)])
    } else {
      setAvaliableTags((prev) => [...prev, item])
    }
  }

  const handleSave = async () => {
    await createKanbanSettings(
      {
        name: 'default',
        tags,
      },
      {
        onSuccess: () => {
          onSuccess()
          handleClose()
          return
        },
      },
    )
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="w-full max-w-[902px]">
          <button
            type="button"
            onClick={handleClose}
            className="absolute top-[-40px] right-0 flex h-[25px] w-[25px] items-center justify-center rounded-full bg-[#F9FAFB]"
          >
            <Icons.Close2 width={12} height={12} stroke="#363940" />
          </button>
          <div className="flex w-full justify-start">
            <Modal.Title>{t.title}</Modal.Title>
          </div>
          <div className="mt-8 flex w-full flex-col gap-4">
            <DualListSelector
              className="h-[226px] w-[395px]"
              avaliableTags={avaliableTags}
              selectedTags={selectedTags}
              onSelect={handleSelect}
              onRemove={handleRemove}
            />
            <div className="flex w-full items-center justify-end gap-4">
              <button
                type="button"
                className="border-none font-semibold text-[#1D0092] text-[13px]"
                onClick={handleClose}
              >
                {t.cancel}
              </button>
              <Button
                className="flex min-w-[224px] items-center justify-center"
                onClick={handleSave}
                disabled={!selectedTags.length}
              >
                {t.save}
              </Button>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
