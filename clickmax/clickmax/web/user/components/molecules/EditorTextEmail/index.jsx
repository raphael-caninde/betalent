'use client'

import { EditorProvider, TextEditorControl } from '@clickmax/email-builder'
import { Icons } from '@/components/atoms'
import { useTranslations } from 'next-intl'
import { EditorContent } from '@tiptap/react'
import { getBlockControls } from './Controls/block-controls'
import { EmailEditorControl } from './EmailEditorControl'
import { useEmailEditor } from './Controllers/use-email-editor'
import { EmailEditorTextControls } from './ControlGroups/email-editor-text-controls'
import { EmailEditorImageControls } from './ControlGroups/email-editor-image-controls'
import { EmailEditorButtonControls } from './ControlGroups/email-editor-button-controls'
import { EmailEditorDividerControls } from './ControlGroups/email-editor-divider-controls'
import * as EditorDrawer from './Drawer'
import { BubbleMenu } from './BubbleMenu'

export default function EditorTextEmail ({ initialContent = '', updateContentState, customEditorClass }) {
  const controlsMap = {
    paragraph: <EmailEditorTextControls />,
    customImage: <EmailEditorImageControls />,
    customLink: <EmailEditorButtonControls />,
    customDivider: <EmailEditorDividerControls />,
  }

  const blockControls = getBlockControls()

  const t = useTranslations('CreateEmail.Body.MessageContent.Controls.Blocks')

  function updateContent ({ editor }) {
    const content = editor.getHTML()
    updateContentState({ content })
  }

  const { editor, activeBlock, setActiveBlock } = useEmailEditor(
    initialContent,
    updateContent
  )

  if (!editor) return null

  return (
    <EditorProvider className="flex w-full" editor={editor}>
      <div className='flex w-full flex-col p-0 bg-red'>
        <div className='flex flex-row w-full gap-8'>
          <TextEditorControl
            typeControl='undo'
            disabled={!editor.can().undo()}
          >
            <Icons.Undo />
          </TextEditorControl>

          <TextEditorControl
            typeControl='redo'
            disabled={!editor.can().redo()}
          >
            <Icons.Redo />
          </TextEditorControl>
        </div>

        <div className="grid flex-1 grid-cols-[auto_minmax(0px,_1fr)]">
          <EditorDrawer.Sidebar className='w-min'>
            <EditorDrawer.Section>
              <EditorDrawer.Description>{t('title')}</EditorDrawer.Description>

              <EditorDrawer.ButtonGroup className='grid w-max grid-cols-4'>
                {blockControls.map(b => (
                  <EmailEditorControl
                    key={b.typeControl}
                    data-active={activeBlock === b.typeControl}
                    {...b}
                    type='button'
                    onClick={() => {
                      setActiveBlock(b.typeControl)
                      b.onClick?.(editor)
                    }}
                  />
                ))}
              </EditorDrawer.ButtonGroup>
            </EditorDrawer.Section>

            {controlsMap[activeBlock]}
          </EditorDrawer.Sidebar>

          <EditorDrawer.Container>
            <BubbleMenu />
            <EditorContent className='w-full p-6' placeholder={'placeholder'} editor={editor} />
          </EditorDrawer.Container>
        </div>
      </div>
    </EditorProvider>
  )
}
