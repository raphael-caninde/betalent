import { Button, Icons, Label, Modal, SelectWithSearch } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import { LIMIT_LEADS_TO_ADD_TO_LIST } from '@/constants/lists'
import { useSheet } from '@/hook/use-sheet'
import {
  useBatchAddLeadsToListsMutation,
  useEditListMutation,
  useGetListAutocompletesMutation,
  useGetListsMutation,
} from '@/services/crm/use-crm-mutation'
import { useGetLeadByIdQuery, useListLeadsQuery } from '@/services/crm/use-crm-query'
import { Warning } from '@/shared/ui/icons'
import { appToast } from '@/shared/ui/toast'
import { leadsControllersActions, leadsControllersStore } from '@/store/ducks/leads-controllers'
import { leadsDrawerFiltersActions } from '@/store/ducks/leads-drawer-filters'

type ListItem = { id: string; value: string }

export const AddToListModal = NiceModal.create(({ leadIds }: { leadIds: string[] }) => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('Leads.ApplyLists', {
    returnObjects: true,
  })

  const [selectedLists, setSelectedLists] = useState<ListItem[]>([])

  const { data: leadsList } = useListLeadsQuery({
    page: 1,
    perPage: 10,
    emptyEmail: true,
    emptyTelephone: true,
  })

  const { mutateAsync: getListAutocompletes } = useGetListAutocompletesMutation()

  const { selectedBatchAllLeads, allowBatchSelectAllLeads } = useSnapshot(leadsControllersStore)

  const isBatch = allowBatchSelectAllLeads && selectedBatchAllLeads
  const isTooManyLeadsToAddToList = isBatch
    ? (leadsList?.meta?.countItens || 0) > LIMIT_LEADS_TO_ADD_TO_LIST
    : leadIds.length > LIMIT_LEADS_TO_ADD_TO_LIST

  const leadId = leadIds.length === 1 ? `${leadIds[0]}` : ''
  const { data: leadData } = useGetLeadByIdQuery(leadId)
  const { mutateAsync: getLists, data: listsData } = useGetListsMutation()
  const { mutateAsync: editList, isPending: isEditingList } = useEditListMutation()
  const { mutateAsync: batchAddLeadsToLists, isPending: isBatchAddingLeadsToLists } =
    useBatchAddLeadsToListsMutation()

  const handleClose = () => {
    close()
    setSelectedLists([])
    leadsControllersActions.reset()
  }

  const onApplyBatchList = async () => {
    if (!allowBatchSelectAllLeads || !selectedBatchAllLeads) return

    if (!listsData || selectedLists.length === 0) return

    try {
      await batchAddLeadsToLists({
        listIds: selectedLists.map((list) => list.id),
        filter: undefined,
      })

      leadsControllersActions.reset()
      handleClose()
    } catch (_error) {
      appToast.error({
        title: t.Toast.errorDescription,
        description: `${t.Toast.errorDescription}`,
      })
    }
  }

  const onApplyList = async () => {
    if (allowBatchSelectAllLeads && selectedBatchAllLeads) {
      return onApplyBatchList()
    }

    if (!listsData || selectedLists.length === 0) return

    const updatedLists = selectedLists
      .map((selected) => listsData.data.find((list) => list.id === selected.id))
      .filter((list): list is NonNullable<typeof list> => !!list)

    const mutationPromises = updatedLists.map((list) => {
      const existingIncludes = list.filter?.includes || []
      const includesLeads = leadIds.filter((id) => !existingIncludes.includes(id))
      const includes = [...new Set([...existingIncludes, ...includesLeads])]

      const editListBody = {
        name: list.name,
        description: list.description || '',
        favorite: list.favorite || false,
        filter: {
          ...list.filter,
          includes,
        },
      }

      return editList(
        {
          listId: list.id,
          editListBody,
        },
        {
          onSuccess: () => {
            appToast.success({
              title: t.Toast.title,
              description: t.Toast.description,
            })

            for (const id of leadIds) {
              leadsControllersActions.remove(id)
            }
          },
          onError: () => {
            appToast.error({
              title: t.Toast.errorDescription,
              description: `${t.Toast.errorDescription} ${list.name}.`,
            })
          },
        },
      )
    })

    await Promise.allSettled(mutationPromises)

    handleClose()
  }

  const handleSelectedItemsChange = (selectedItems: ListItem[]) => {
    if (selectedItems) {
      setSelectedLists(selectedItems)
    }
  }

  useEffect(() => {
    void getListAutocompletes({})
    void getLists({})
    leadsDrawerFiltersActions.reset()
  }, [])

  useEffect(() => {
    if (leadData?.lists && leadData.lists.length > 0) {
      setSelectedLists(
        leadData.lists.map((list) => ({
          id: list.id,
          value: list.name,
        })),
      )
    }
  }, [leadData])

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
          <h6 className="py-6 font-medium text-lg">{t.description}</h6>
          <div className="flex w-full flex-col gap-2">
            <Label className="font-semibold text-sm">{t.title}</Label>
            <SelectWithSearch.Assembled
              items={
                listsData?.data.map((list) => ({
                  id: list.id,
                  value: list.name,
                })) ?? []
              }
              noItemsLabel={t.noItemsLabel}
              selectedItems={selectedLists}
              onChange={handleSelectedItemsChange}
              placeholder={t.selectPlaceholder}
              hasError={false}
            />
          </div>
          {isTooManyLeadsToAddToList && (
            <div className="mt-6 flex w-full items-center rounded-md bg-red-50 p-3 text-red-500 text-sm">
              <Warning className="h-4 w-4 fill-red-500" />
              {t.batchLeadsToLists.tooManyLeads}
            </div>
          )}

          {isBatch && !isTooManyLeadsToAddToList && (
            <div className="mt-6 flex w-full items-center rounded-md bg-red-50 p-3 text-red-500 text-sm">
              <Warning className="h-4 w-4 fill-red-500" />
              {t.batchLeadsToLists.description}
            </div>
          )}

          <div className="flex w-full items-center justify-between pt-6">
            <Button
              type="button"
              variant="ghost"
              size="small"
              onClick={handleClose}
              className="px-[15.5px] py-2 leading-normal"
            >
              {t.goBack}
            </Button>
            <Button
              type="button"
              size="small"
              onClick={onApplyList}
              isLoading={isBatchAddingLeadsToLists || isEditingList}
              className="px-[15.5px] py-2 leading-normal"
              disabled={selectedLists.length === 0 || isTooManyLeadsToAddToList}
            >
              {t.apply}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
