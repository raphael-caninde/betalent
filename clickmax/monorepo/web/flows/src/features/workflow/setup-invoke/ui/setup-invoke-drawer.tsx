import type { InvokeStep } from '@clickmax/flows-sdk'
import NiceModal from '@ebay/nice-modal-react'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { openAutomationConnectModal } from '@/features/workflow/drawers/lib/open-workflow-drawers'
import { NextStepButton } from '@/features/workflow/next-step-button/ui'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import ActionButton from '@/shared/ui/action-button'
import { Edit, Thunder, X } from '@/shared/ui/icons'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'

export const SetupInvokeDrawer = NiceModal.create(({ stepId }: BaseStepDrawer) => {
  const { close, visible } = useSheet()
  const { getStepById, updateInvokeStep } = useWorkflowStep()
  const step = getStepById<InvokeStep>(stepId)

  const metadata = step && (step.meta?.data as { flowName: string })

  function handleResetData() {
    updateInvokeStep(stepId, {
      input: {
        flowId: '',
        origin: '',
      },
      meta: {
        data: {
          flowName: '',
        },
      },
    })
  }

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle className="flex items-center justify-between text-black-base">
            Conectar uma automação <Edit />
          </SheetTitle>
        </SheetHeader>
        <div className="mt-12 w-full space-y-12">
          {step?.input?.flowId ? (
            <div className="min-w-[215px] rounded-lg bg-[#F9FAFB]">
              <header className="flex h-7 items-center gap-2 overflow-hidden rounded-tl-lg rounded-tr-lg bg-[#F0FCCF] px-2.5 py-3 font-medium text-[#628400] text-[10px]">
                <Thunder className="size-4" />
                Conectar Automação
              </header>
              <div
                onClick={() => {
                  void openAutomationConnectModal({ stepId })
                }}
                onKeyDown={() => {
                  void openAutomationConnectModal({ stepId })
                }}
                className="relative flex h-[76px] cursor-pointer items-center justify-between p-3"
              >
                <p className="font-bold text-black-base text-xs">{metadata?.flowName}</p>

                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation()
                    handleResetData()
                  }}
                  className="absolute right-4 z-[9999]"
                >
                  <X />
                </button>
              </div>
            </div>
          ) : (
            <ActionButton
              icon={<Thunder className="size-6 text-gray-900" />}
              text="Selecione uma automação"
              className="border border-gray-300 bg-white p-0 px-3 py-2 [&>div>p]:text-sm"
              onClick={() => {
                void openAutomationConnectModal({ stepId })
              }}
            />
          )}
        </div>
        <NextStepButton stepId={step?.id || ''} />
      </SheetContent>
    </Sheet>
  )
})
