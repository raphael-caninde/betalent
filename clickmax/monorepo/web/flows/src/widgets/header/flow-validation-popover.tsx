import { PopoverClose } from '@radix-ui/react-popover'
import type { ReactNode } from 'react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  FlowValidationState,
  type WorkflowStepErrorType,
} from '@/entities/workflow/lib/validation/validation-helpers'
import { isFlowInteractive } from '@/entities/workflow/lib/validation/validators/utils/whatsapp'
import { useBuilder } from '@/entities/workflow/model/builder-store'
import { useWorkflowValidation } from '@/entities/workflow/model/local-workflow'
import { ValidationAction } from '@/features/workflow/validation/ui'
import { Clock, Condition, Mail, Telegram, Thunder, Warning, Whatsapp, X } from '@/shared/ui/icons'
import { Popover, PopoverContent, PopoverTrigger } from '@/shared/ui/popover'

const ErrorIconByType: Record<WorkflowStepErrorType, ReactNode> = {
  email: <Mail className="size-6" />,
  delay: <Clock className="size-6 stroke-primary-600" stroke="unset" />,
  trigger: <Thunder className="size-6 stroke-primary-600" />,
  conditional: <Condition className="size-6" />,
  action: <Thunder className="size-6 stroke-primary-600" />,
  telegram: <Telegram className="size-6" />,
  whatsapp: <Whatsapp className="size-6" />,
  connection: <Warning className="size-6 fill-primary-600" />,
  collect: null,
  debug: null,
  invoke: null,
  timeout: null,
}

export function FlowValidationPopover() {
  const { t } = useTranslation(undefined, { keyPrefix: 'validation' })
  const { actions: builderActions } = useBuilder()
  const { snapshot, actions } = useWorkflowValidation()
  const { errors } = snapshot

  const [openPopover, setOpenPopover] = useState(false)

  useEffect(() => {
    if (
      snapshot.state === FlowValidationState.Invalid ||
      (snapshot.context &&
        !isFlowInteractive(snapshot.context) &&
        snapshot.state === FlowValidationState.Update)
    )
      setOpenPopover(true)
  }, [snapshot.state, errors, snapshot.context])

  if (!errors.length) return null

  return (
    <Popover open={openPopover}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="flex items-center justify-center rounded-full bg-gray-100 p-[6px]"
          onClick={() => setOpenPopover((o) => !o)}
        >
          <Warning fill="#000" viewBox="0 -900 960 960" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="center"
        sideOffset={40}
        className="mr-10 w-[unset] min-w-[263px] max-w-[400px] p-0 drop-shadow-md"
      >
        <div className="flex flex-col overflow-hidden rounded-2xl">
          <header className="flex items-center justify-between border-gray-300 border-b py-3 ps-4 pe-3 font-semibold">
            {t('popover.title')}
            <PopoverClose asChild onClick={() => setOpenPopover(false)}>
              <X className="size-8 cursor-pointer text-gray-900" />
            </PopoverClose>
          </header>
          <div
            className="grid max-h-80 overflow-auto"
            onMouseLeave={() => builderActions.setHighlightNodes([])}
          >
            {errors.map(({ stepId, stepErrors }) =>
              stepErrors.map(({ code, type, action }) => (
                <button
                  type="button"
                  key={`${stepId}-${code}`}
                  className="flex items-center gap-3 py-3 ps-4 pe-3 text-start font-medium text-primary-600 text-xs hover:bg-gray-50"
                  onMouseEnter={() => {
                    builderActions.setHighlightNodes([stepId])
                    actions.setValidationState(FlowValidationState.Update)
                  }}
                  onClick={() => builderActions.setPanToNode(stepId)}
                >
                  <div className="w-7">{type && ErrorIconByType[type]}</div>
                  <span>{t(`messages.${code}`)}</span>

                  {action ? <ValidationAction validationAction={action} /> : null}
                </button>
              )),
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
