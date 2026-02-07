'use client'

import { EmailEditorControl } from '../EmailEditorControl'
import { useTranslations } from 'next-intl'
import { getListControls, getTextAlignControls, getTextStyleControls } from '../Controls/text-controls'
import * as EditorDrawer from '../Drawer'
import { DynamicFieldOptionList, DynamicFieldPopoverContent, Icons, Popover } from '@/components/atoms'
import { useState } from 'react'
import { useEditorContext } from '../Controllers/use-editor-context'
import { EmailEmojiPicker } from './email-emoji-picker'

export function EmailEditorTextControls () {
  const editor = useEditorContext()

  const textStyleControls = getTextStyleControls()
  const textAlignControls = getTextAlignControls()
  const listControls = getListControls()

  const [emojiOpen, setEmojiOpen] = useState(false)
  const [bracketOpen, setBracketOpen] = useState(false)

  function handleSelectEmoji (emoji) {
    editor.chain().insertContent(emoji).run()
  }

  function handleOpenEmoji (open) {
    setEmojiOpen(open)
    if (!open) editor.commands.focus()
  }

  function handleSelectDynamicField ({ label, value }) {
    editor
      .chain()
      .focus()
      .insertContent({ type: 'dynamicField', attrs: { display: label, value } })
      .run()
  }

  const t = useTranslations('CreateEmail.Body.MessageContent.Controls.Text')

  return (
    <>
      <EditorDrawer.Section>
        <EditorDrawer.Description>{t('textStyle')}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {textStyleControls.map(control => (
            <EmailEditorControl key={control.typeControl} {...control} />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t('alignment')}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {textAlignControls.map(control => (
            <EmailEditorControl key={control.typeControl} {...control} />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t('list')}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {listControls.map(control => (
            <EmailEditorControl key={control.typeControl} {...control} />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>
          {t('emojiAndOthers')}
        </EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          <Popover.Popover open={emojiOpen} onOpenChange={handleOpenEmoji}>
            <Popover.PopoverTrigger asChild>
              <EmailEditorControl
                icon={<Icons.Emoji width={24} height={24} />}
                title={t('emojiTooltipTitle')}
                data-active={emojiOpen}
              />
            </Popover.PopoverTrigger>

            <Popover.PopoverContent
              side='right'
              align='end'
              sideOffset={20}
              className='w-[319px] flex-col p-0'
            >
              <Popover.PopoverHeader>
                <Popover.PopoverHeaderTitle>
                  {t('emojiPopoverTitle')}
                </Popover.PopoverHeaderTitle>
              </Popover.PopoverHeader>

              <EmailEmojiPicker
                onSelectEmoji={handleSelectEmoji}
                theme='light'
              />
            </Popover.PopoverContent>
          </Popover.Popover>

          <Popover.Popover open={bracketOpen} onOpenChange={setBracketOpen}>
            <Popover.PopoverTrigger asChild>
              <EmailEditorControl
                icon={<Icons.Bracket width={24} height={24} />}
                title={t('dynamicFieldTooltipTitle')}
                data-active={bracketOpen}
              />
            </Popover.PopoverTrigger>

            <DynamicFieldPopoverContent
              side='right'
              sideOffset={10}
              align='end'
            >
              <DynamicFieldOptionList
                onSelectOption={handleSelectDynamicField}
              />
            </DynamicFieldPopoverContent>
          </Popover.Popover>
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>
    </>
  )
}
