import { useState } from 'react'
import {
  getListControls,
  getTextAlignControls,
  getTextSizeControls,
} from '@/features/workflow/setup-email/model/controls/text-controls'
import { useEditorContext } from '@/features/workflow/setup-email/model/use-editor-context'
import { EmailEmojiPicker } from '@/features/workflow/setup-email/ui/editor/control-groups/email-emoji-picker'
import { EmailEditorControl } from '@/features/workflow/setup-email/ui/editor/controls'
import * as EditorDrawer from '@/features/workflow/setup-email/ui/editor/drawer'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { DynamicFieldOptionList, DynamicFieldPopoverContent } from '@/shared/ui/dynamic-fields'
import { Bracket, Emoji } from '@/shared/ui/icons'
import * as Popover from '@/shared/ui/popover'
import type { DynamicFieldOption } from '@/shared/ui/types'

const textSizeControls = getTextSizeControls()
const textAlignControls = getTextAlignControls()
const listControls = getListControls()

export function EmailEditorTextControls() {
  const editor = useEditorContext()

  const [emojiOpen, setEmojiOpen] = useState(false)
  const [bracketOpen, setBracketOpen] = useState(false)

  function handleSelectEmoji(emoji: string) {
    editor.chain().insertContent(emoji).run()
  }

  function handleOpenEmoji(open: boolean) {
    setEmojiOpen(open)
    if (!open) editor.commands.focus()
  }

  function handleSelectDynamicField({ label, value }: DynamicFieldOption) {
    editor
      .chain()
      .focus()
      .insertContent({ type: 'dynamicField', attrs: { display: label, value } })
      .run()
  }

  const { t } = useLocalTranslation('workflowFeatures.setupEmail.controls.text')

  return (
    <>
      <EditorDrawer.Section>
        <EditorDrawer.Description>{t('textSize')}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {textSizeControls.map((control) => (
            <EmailEditorControl key={control.typeControl} {...control} />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t('alignment')}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {textAlignControls.map((control) => (
            <EmailEditorControl key={control.typeControl} {...control} />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t('list')}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {listControls.map((control) => (
            <EmailEditorControl key={control.typeControl} {...control} />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t('emojiAndOthers')}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          <Popover.Popover open={emojiOpen} onOpenChange={handleOpenEmoji}>
            <Popover.PopoverTrigger asChild>
              <EmailEditorControl
                icon={<Emoji width={24} height={24} />}
                title={t('emojiTooltipTitle')}
                data-active={emojiOpen}
              />
            </Popover.PopoverTrigger>

            <Popover.PopoverContent
              side="right"
              align="end"
              sideOffset={20}
              className="w-[319px] flex-col p-0"
            >
              <Popover.PopoverHeader>
                <Popover.PopoverHeaderTitle>{t('emojiPopoverTitle')}</Popover.PopoverHeaderTitle>
              </Popover.PopoverHeader>

              <EmailEmojiPicker onSelectEmoji={handleSelectEmoji} theme="light" />
            </Popover.PopoverContent>
          </Popover.Popover>

          <Popover.Popover open={bracketOpen} onOpenChange={setBracketOpen}>
            <Popover.PopoverTrigger asChild>
              <EmailEditorControl
                icon={<Bracket width={24} height={24} />}
                title={t('dynamicFieldTooltipTitle')}
                data-active={bracketOpen}
              />
            </Popover.PopoverTrigger>

            <DynamicFieldPopoverContent side="right" sideOffset={10} align="end">
              <DynamicFieldOptionList onSelectOption={handleSelectDynamicField} />
            </DynamicFieldPopoverContent>
          </Popover.Popover>
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>
    </>
  )
}
