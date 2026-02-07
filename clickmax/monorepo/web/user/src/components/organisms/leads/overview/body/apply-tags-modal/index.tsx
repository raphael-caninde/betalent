import { Button, Icons, Label, Modal, SelectWithSearch } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useCallback, useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import {
  useApplyMassTagsToLeadsMutation,
  useCreatetagMutation,
} from '@/services/crm/use-crm-mutation'
import { useGetLeadByIdQuery, useListTagsFilterQuery } from '@/services/crm/use-crm-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { appToast } from '@/shared/ui/toast'
import { leadsControllersActions } from '@/store/ducks/leads-controllers'
import { openExceededModal } from '@/store/modals/open-modals'

type TagOption = { id: string; value: string }
type TagSelected = TagOption & { color: string }

function getNewTagsOptions(prev: TagOption[], data: any[]): TagOption[] {
  const newItems = data
    .map((tag) => ({ id: tag.id, value: tag.name }))
    .filter((newTag) => !prev.some((prevTag) => prevTag.id === newTag.id))
  return [...prev, ...newItems]
}

function getSelectedTagsFromLead(tags: any[]): TagSelected[] {
  return tags.map((tag) => ({
    id: tag.id,
    value: tag.name,
    color: tag.color,
  }))
}

export const ApplyTagsModal = NiceModal.create(({ leadIds }: { leadIds: string[] }) => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Leads.ApplyTags', {
    returnObjects: true,
  })

  const [selectedTagsList, setSelectedTagsList] = useState<
    { id: string; value: string; color: string }[]
  >([])

  const [tagsOptions, setTagsOptions] = useState<{ id: string; value: string }[]>([])

  const [page, setPage] = useState(1)
  const [tagName, setTagName] = useState('')
  const [debouncedTagName, setDebouncedTagName] = useState('')

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedTagName(tagName)
    }, 500)

    return () => {
      clearTimeout(handler)
    }
  }, [tagName])

  const { data: tagsData } = useListTagsFilterQuery({
    page,
    perPage: 10,
    name: debouncedTagName,
  })

  useEffect(() => {
    if (tagsData?.data) {
      setTagsOptions((prev) => getNewTagsOptions(prev, tagsData.data))
    }
  }, [tagsData])

  const { data: user } = useUserQuery()

  const { mutateAsync: createTag } = useCreatetagMutation()

  const { mutateAsync: applyMassTagsToLeads } = useApplyMassTagsToLeadsMutation()

  const leadId: string = leadIds.length === 1 && leadIds[0] ? leadIds[0] : ''

  const { data: leadData } = useGetLeadByIdQuery(leadId)

  const handleClose = () => {
    close()
    setSelectedTagsList([])
  }

  const onCreateTag = async (term: string) => {
    const newData = {
      name: term,
      color: '3B82F6',
    }
    await createTag(newData, {
      onSuccess: (response) => {
        const batchApplyTagsToLeadsBody = {
          tagIds: [response.id],
          leadIds: [...leadIds],
        }

        void applyMassTagsToLeads(batchApplyTagsToLeadsBody, {
          onSuccess: () => {
            appToast.success({
              title: t.ToastCreated.title,
              description: t.ToastCreated.description,
            })
            return
          },
        })
      },
    })
  }

  const onApplyTag = async () => {
    const tagsPayload = selectedTagsList?.map((tag) => tag.id) || []

    const batchApplyTagsToLeadsBody = {
      tagIds: tagsPayload,
      leadIds: [...leadIds],
    }

    await applyMassTagsToLeads(batchApplyTagsToLeadsBody, {
      onSuccess: () => {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })

        for (const id of leadIds) {
          leadsControllersActions.remove(id)
        }

        handleClose()
      },
    })
  }

  useEffect(() => {
    if (leadData?.tags && selectedTagsList.length === 0) {
      setSelectedTagsList(getSelectedTagsFromLead(leadData.tags))
    }
  }, [leadData, selectedTagsList.length])

  const handleSelectedItemsChange = useCallback((items: any[]) => {
    setSelectedTagsList(
      (items || []).map((item) => ({
        id: item.id,
        value: item.value,
        color: item.color ?? '3B82F6',
      })),
    )
  }, [])

  const limitReached = user?.access?.features?.tags
    ? (tagsData?.data?.length ?? 0) >= user?.access?.features?.tags
    : false

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="flex w-full max-w-[640px] flex-col items-start sm:max-w-[490px]">
          <div className="flex w-full flex-col">
            <div className="mb-6 flex w-full justify-between">
              <Modal.Title className="font-bold text-[32px]">{t.title}</Modal.Title>
              <button type="button" onClick={handleClose}>
                <Icons.Close width={10} height={10} className="stroke-gray-500" />
              </button>
            </div>
            <div className="h-[1px] w-full bg-[#edefef]" />
          </div>
          <div className="flex w-full flex-col gap-2 pt-6">
            <Label className="font-semibold text-sm">{t.title}</Label>
            <SelectWithSearch.Assembled
              items={tagsOptions}
              noItemsLabel={t.noItemsLabel}
              createLabel={t.createLabel}
              selectedItems={selectedTagsList}
              onChange={handleSelectedItemsChange}
              onInputChange={(name) => {
                setTagName(name)
              }}
              onScrollBottom={() => {
                if (tagsData?.meta?.countPages && page < tagsData.meta.countPages) {
                  setPage((prev) => prev + 1)
                }
              }}
              placeholder={t.selectPlaceholder}
              hasError={false}
              onCreate={(term) => {
                if (limitReached) {
                  void openExceededModal({ type: 'tags' })
                  return
                }
                onCreateTag(term)
              }}
            />

            <div className="flex w-full max-w-[556px] flex-wrap gap-[10px] pt-4">
              {selectedTagsList.map((tag) => (
                <div
                  key={tag.id}
                  className="flex items-center justify-center gap-1 rounded-md bg-gray-100 px-2 py-1 text-[10px] text-black-base uppercase"
                >
                  <span className="flex w-max max-w-[141px] truncate text-ellipsis break-all font-bold text-black-base">
                    {tag.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex w-full items-center justify-between pt-6">
            <Button
              type="button"
              variant="ghost"
              size="small"
              onClick={() => handleClose()}
              className="px-[15.5px] py-2 leading-normal"
            >
              {t.goBack}
            </Button>
            <Button
              type="button"
              size="small"
              onClick={() => onApplyTag()}
              className="px-[15.5px] py-2 leading-normal"
              disabled={selectedTagsList?.length === 0}
            >
              {t.apply}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
