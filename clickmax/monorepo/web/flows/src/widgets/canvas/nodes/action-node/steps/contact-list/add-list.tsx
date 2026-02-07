import type { Step } from '@clickmax/flows-sdk'
import { ActionBox, ActionDetail, ActionTitle } from '@/entities/workflow/ui/list-action'
import { useStepContactList } from '@/features/workflow/step-base/model/step-data/use-step-contact-list'

interface AddListProps {
  step: Step
}

export function AddList({ step }: AddListProps) {
  const { data } = useStepContactList()

  const stepListId =
    step?.type === 'action' && step.action === 'addContactToList' ? step.input.listId : ''

  const listName = data.find((list) => list.id === stepListId)?.name

  return (
    <ActionBox>
      <ActionDetail>Adicionar um contato a uma lista ou segmento</ActionDetail>
      <ActionTitle>{listName}</ActionTitle>
    </ActionBox>
  )
}
