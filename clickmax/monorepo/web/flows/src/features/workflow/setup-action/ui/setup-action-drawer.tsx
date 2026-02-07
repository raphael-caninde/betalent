import NiceModal from '@ebay/nice-modal-react'
import type { PossibleActions } from '@/entities/workflow/lib/step-helpers/action'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import ActionButton from '@/shared/ui/action-button'
import { DelNote, Edit, Note } from '@/shared/ui/icons'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import {
  openAddTagActionDrawer,
  openRemoveTagActionDrawer,
} from '../../drawers/lib/open-workflow-drawers'

export const SetupActionDrawer = NiceModal.create<BaseStepDrawer>(({ stepId }) => {
  const { visible, close } = useSheet()
  const { updateActionStep } = useWorkflowStep()

  function handleSelectAction(action: PossibleActions) {
    updateActionStep(stepId, { action })
    switch (action) {
      case 'addTag':
        return void openAddTagActionDrawer({ stepId })
      case 'removeTag':
        return void openRemoveTagActionDrawer({ stepId })
      default:
        return
    }
  }

  const { t } = useLocalTranslation('workflowFeatures.setupAction.actionTypeDrawer')

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent side="left" className="space-y-12">
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between text-black-base">
            {t('title')} <Edit />
          </SheetTitle>
        </SheetHeader>
        <div className="grid grid-cols-2 gap-4">
          {/* <ActionButton
              icon={<AddUser className='text-gray-900' />}
              onClick={() => {
                void openAddContactActionDrawer({ stepId })
              }}
              text='Adicionar um contato a uma lista'
            />
            <ActionButton
              icon={<DelUser className='text-gray-900' />}
              onClick={() => {
                void openRemoveContactActionDrawer({ stepId })
              }}
              text='Remover um contato de uma lista'
            /> */}

          <ActionButton
            icon={<Note className="text-gray-900" />}
            onClick={() => handleSelectAction('addTag')}
            text={t('addTag')}
          />
          <ActionButton
            icon={<DelNote className="text-gray-900" />}
            onClick={() => handleSelectAction('removeTag')}
            text={t('removeTag')}
          />
        </div>
      </SheetContent>
    </Sheet>
  )
})
