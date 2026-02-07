import type { CollectStep } from '@clickmax/flows-sdk'
import { useEffect, useRef, useState } from 'react'
import type { SequenceSendMessageStep } from '@/entities/workflow/lib/step-helpers/sequence'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { MessageContainer } from '@/entities/workflow/ui/message'
import type { SequenceMessageProps } from '@/features/workflow/setup-message/ui/message'
import { MessageButtons } from '@/features/workflow/setup-message/ui/message/message-button/message-buttons'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { EmojiPicker } from '@/shared/ui/emoji-picker'
import { Bracket, Emoji } from '@/shared/ui/icons'
import * as Popover from '@/shared/ui/popover'
import { VariableTextField } from '@/shared/ui/variable-text-field'
import { MessageCollectPopup } from './message-collect/message-collect-popup'

const TextAreaMessage = ({
  step,
  sequenceStep,
  isLastStep,
}: SequenceMessageProps<SequenceSendMessageStep>) => {
  const [text, setText] = useState<string>('')
  const textAreaRef = useRef<HTMLTextAreaElement>(null)

  const { getStepById, updateSendMessageStep } = useWorkflowStep()

  const stepCollect = getStepById<CollectStep>(step.input.target?.collectId || '')

  const charsRemaining = (stepCollect ? 640 : 2000) - text.length

  const handleChangeText = (newText: string) => {
    setText(newText)
    updateSendMessageStep(step.id, { input: { message: { content: newText } } })
  }

  useEffect(() => setText(step.input.message?.content || ''), [step])

  const { t } = useLocalTranslation('workflowFeatures.setupMessage.text')

  return (
    <div className="w-full min-w-0">
      <MessageContainer
        hasContent
        enabledButtons={!stepCollect && isLastStep}
        className="max-h-[120px] border-solid p-4"
      >
        <textarea
          ref={textAreaRef}
          className="w-full resize-none bg-[#F9FAFB] p-2 font-manrope font-medium text-black-base text-sm leading-[150%] placeholder:text-gray-500 focus:border-transparent focus:outline-none focus:ring-0"
          placeholder={t('placeholder')}
          value={text}
          onChange={(e) => handleChangeText(e.target.value)}
        />
        <div className="flex w-full items-center justify-between">
          <div className="flex w-full gap-4">
            <Popover.Popover>
              <Popover.PopoverTrigger asChild>
                <button
                  type="button"
                  className="transition-all ease-out aria-expanded:text-primary-500"
                >
                  <Emoji />
                </button>
              </Popover.PopoverTrigger>
              <Popover.PopoverContent
                side="bottom"
                sideOffset={20}
                className="w-[319px] flex-col p-0"
              >
                <Popover.PopoverHeader>
                  <Popover.PopoverHeaderTitle>{t('emojiPopoverTitle')}</Popover.PopoverHeaderTitle>
                </Popover.PopoverHeader>
                <EmojiPicker
                  handleChangeText={handleChangeText}
                  text={text}
                  textRef={textAreaRef}
                />
              </Popover.PopoverContent>
            </Popover.Popover>

            <Popover.Popover>
              <Popover.PopoverTrigger asChild>
                <button
                  type="button"
                  className="font-manrope text-sm transition-all ease-out aria-expanded:text-primary-500"
                >
                  <Bracket />
                </button>
              </Popover.PopoverTrigger>
              <Popover.PopoverContent
                side="bottom"
                sideOffset={20}
                className="w-[319px] flex-col p-0"
              >
                <Popover.PopoverHeader>
                  <Popover.PopoverHeaderTitle>{t('dynamicField.title')}</Popover.PopoverHeaderTitle>
                </Popover.PopoverHeader>
                <VariableTextField
                  handleChangeText={handleChangeText}
                  text={text}
                  textRef={textAreaRef}
                  options={[
                    { name: t('dynamicField.name'), value: '{name}' },
                    { name: t('dynamicField.email'), value: '{email}' },
                  ]}
                />
              </Popover.PopoverContent>
            </Popover.Popover>
          </div>
          <span className="font-medium text-gray-500 text-xs">{charsRemaining}</span>
        </div>
      </MessageContainer>

      {stepCollect ? (
        <MessageCollectPopup sequenceStep={sequenceStep} step={step} />
      ) : (
        isLastStep && <MessageButtons step={step} />
      )}
    </div>
  )
}

TextAreaMessage.displayName = 'TextAreaMessage'

export { TextAreaMessage }
