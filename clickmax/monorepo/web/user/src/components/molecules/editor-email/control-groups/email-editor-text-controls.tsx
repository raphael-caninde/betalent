import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  DynamicFieldOptionList,
  DynamicFieldPopoverContent,
} from '@/components/atoms/dynamic-fields'
import Icons from '@/components/atoms/icons'
import * as Popover from '@/components/atoms/popover'
import type { DynamicFieldOption } from '@/utils/types'
import { useEditorContext } from '../controllers/use-editor-context'
import {
  getListControls,
  getTextAlignControls,
  getTextSizeControls,
} from '../controls/text-controls'
import * as EditorDrawer from '../drawer'
import { EmailEditorControl } from '../email-editor-control'
import { EmailEmojiPicker } from './email-emoji-picker'

export function EmailEditorTextControls() {
  const editor = useEditorContext()

  const textSizeControls = getTextSizeControls()
  const textAlignControls = getTextAlignControls()
  const listControls = getListControls()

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

  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.Text', { returnObjects: true })

  return (
    <>
      <EditorDrawer.Section>
        <EditorDrawer.Description>{t.textSize}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {textSizeControls.map((control) => (
            <EmailEditorControl key={control.typeControl} {...control} />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t.alignment}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {textAlignControls.map((control) => (
            <EmailEditorControl key={control.typeControl} {...control} />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t.list}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {listControls.map((control) => (
            <EmailEditorControl key={control.typeControl} {...control} />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t.emojiAndOthers}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          <Popover.Popover open={emojiOpen} onOpenChange={handleOpenEmoji}>
            <Popover.PopoverTrigger asChild>
              <EmailEditorControl
                icon={<Icons.Emoji width={24} height={24} />}
                title={t.emojiTooltipTitle}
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
                <Popover.PopoverHeaderTitle>{t.emojiPopoverTitle}</Popover.PopoverHeaderTitle>
              </Popover.PopoverHeader>

              <EmailEmojiPicker onSelectEmoji={handleSelectEmoji} theme="light" />
            </Popover.PopoverContent>
          </Popover.Popover>

          <Popover.Popover open={bracketOpen} onOpenChange={setBracketOpen}>
            <Popover.PopoverTrigger asChild>
              <EmailEditorControl
                icon={<Icons.Bracket width={24} height={24} />}
                title={t.dynamicFieldTooltipTitle}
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
