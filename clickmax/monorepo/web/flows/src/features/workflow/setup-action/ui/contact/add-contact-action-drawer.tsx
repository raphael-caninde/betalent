import type { ActionStep } from '@clickmax/flows-sdk'
import { Spinner } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useEffect, useState } from 'react'
import { useGetContactListQuery } from '@/entities/lead/model/use-get-contact-list-query'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { NextStepButton } from '@/features/workflow/next-step-button/ui'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { ChevronLeft } from '@/shared/ui/icons'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetLabel, SheetTitle } from '@/shared/ui/sheet'

export const AddContactActionDrawer = NiceModal.create<BaseStepDrawer>(({ stepId }) => {
  const [selectedListId, setSelectedListId] = useState<string>('')

  const { visible, close, closeAllDialogs } = useSheet()
  const { updateActionStep, getStepById } = useWorkflowStep()
  const { data: contactList, isFetched, isPending } = useGetContactListQuery()

  const step = getStepById<ActionStep>(stepId)

  const handleAddContact = (newListId: string) => {
    setSelectedListId(newListId)
    updateActionStep(stepId, {
      action: 'addContactToList',
      input: {
        listId: newListId,
      },
    })
  }

  useEffect(() => {
    if (step) {
      if (step?.type === 'action' && step.action === 'addContactToList') {
        step?.input?.listId && setSelectedListId(step.input.listId)
      } else {
        setSelectedListId('')
      }
    }
  }, [step, stepId])

  return (
    <Sheet open={visible} onOpenChange={closeAllDialogs}>
      <SheetContent side="left" className="space-y-12">
        <SheetHeader>
          <button
            type="button"
            onClick={close}
            className="flex items-center gap-2 font-manrope font-semibold text-[9px] text-gray-500 leading-[120%]"
          >
            <ChevronLeft className="text-gray-500" /> VOLTAR
          </button>
          <SheetTitle className="flex items-center justify-between text-black-base">
            Adicionar um contato a uma lista
          </SheetTitle>
        </SheetHeader>
        <form>
          <SheetLabel>Selecione a lista ou segmento</SheetLabel>
          <Select
            onValueChange={(value) => {
              handleAddContact(value)
            }}
            defaultValue={selectedListId}
            value={selectedListId}
          >
            <SelectTrigger>
              <div className="flex w-full items-center justify-between">
                <SelectValue placeholder="Selecionar" />
                {isPending && <Spinner />}
              </div>
            </SelectTrigger>

            <SelectContent>
              {contactList &&
                isFetched &&
                contactList?.data?.map((list) => (
                  <SelectItem key={list.id} value={list.id}>
                    {list.name}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </form>
        <NextStepButton stepId={step?.id || ''} />
      </SheetContent>
    </Sheet>
  )
})
