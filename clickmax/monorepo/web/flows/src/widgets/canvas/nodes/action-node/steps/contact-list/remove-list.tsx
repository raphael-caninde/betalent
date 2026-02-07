import type { Step } from '@clickmax/flows-sdk'
import { ActionBox, ActionDetail, ActionTitle } from '@/entities/workflow/ui/list-action'
import { useStepContactList } from '@/features/workflow/step-base/model/step-data/use-step-contact-list'

interface RemoveListProps {
  step: Step
}

export function RemoveList({ step }: RemoveListProps) {
  const { data } = useStepContactList()

  const stepListId =
    step?.type === 'action' && step.action === 'removeContactFromList' ? step.input.listId : ''

  const listName = data?.find((list) => list.id === stepListId)?.name

  if (!stepListId) return null

  return (
    <ActionBox>
      <ActionTitle>Remover um contato de uma lista ou segmento</ActionTitle>
      <ActionDetail>{listName}</ActionDetail>
    </ActionBox>
  )
}
