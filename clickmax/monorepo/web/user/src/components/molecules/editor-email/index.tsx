import { EditorProvider, TextEditorControl } from '@clickmax/email-builder'
import { EditorContent, type EditorEvents } from '@tiptap/react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { parseHTML } from '@/shared/lib/dom-helpers'
import { findButtonsInDOM } from '@/shared/lib/email-builder-helpers'
import { BubbleMenu } from './bubble-menu'
import { EmailEditorButtonControls } from './control-groups/email-editor-button-controls'
import { EmailEditorDividerControls } from './control-groups/email-editor-divider-controls'
import { EmailEditorImageControls } from './control-groups/email-editor-image-controls'
import { EmailEditorTextControls } from './control-groups/email-editor-text-controls'
import { type EditorControlType, getDefaultEditorContent } from './controllers/email-editor-helpers'
import { useEmailEditor } from './controllers/use-email-editor'
import { getBlockControls } from './controls/block-controls'
import * as EditorDrawer from './drawer'
import { EmailEditorControl } from './email-editor-control'

interface EmailEditorProps {
  updateContentState: (content: string) => void
  initialContent: string | undefined
  isShowActions?: boolean | undefined
}

export default function EditorEmail({
  updateContentState,
  initialContent,
  isShowActions = true,
}: EmailEditorProps) {
  const blockControls = getBlockControls()
  const defaultContent = getDefaultEditorContent()
  const controlsMap: Partial<Record<EditorControlType, ReactNode>> = {
    paragraph: <EmailEditorTextControls />,
    customImage: <EmailEditorImageControls />,
    customLink: <EmailEditorButtonControls />,
    customDivider: <EmailEditorDividerControls />,
  }

  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.Blocks', { returnObjects: true })

  function updateContent({ editor }: EditorEvents['update']) {
    const content = editor.getHTML()
    const dom = parseHTML(content)

    for (const btn of findButtonsInDOM(dom)) {
      btn.href = btn.dataset.href ?? ''
    }

    updateContentState(content)
  }

  const { editor, activeBlock, setActiveBlock } = useEmailEditor(
    initialContent || defaultContent,
    updateContent,
  )

  if (!editor) return null

  if (!isShowActions) {
    return <EditorContent className="w-full" editor={editor} />
  }

  return (
    <EditorProvider editor={editor}>
      <div className="flex w-full flex-col bg-red p-0">
        <div className="flex w-full flex-row gap-8">
          <TextEditorControl typeControl="undo" disabled={!editor.can().undo()}>
            <Icons.Undo />
          </TextEditorControl>

          <TextEditorControl typeControl="redo" disabled={!editor.can().redo()}>
            <Icons.Redo />
          </TextEditorControl>
        </div>

        <div className="grid flex-1 grid-cols-[auto_minmax(0px,_1fr)] gap-6">
          <EditorDrawer.Sidebar className="w-min">
            <EditorDrawer.Section>
              <EditorDrawer.Description>{t.title}</EditorDrawer.Description>

              <EditorDrawer.ButtonGroup className="grid w-max grid-cols-4">
                {blockControls.map((b) => (
                  <EmailEditorControl
                    key={b.typeControl}
                    data-active={activeBlock === b.typeControl}
                    type="button"
                    {...b}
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

          <EditorDrawer.Container className="items-center justify-center rounded-2xl">
            <BubbleMenu />
            <EditorContent className="mx-40 w-full min-w-[75%]" editor={editor} />
          </EditorDrawer.Container>
        </div>
      </div>
    </EditorProvider>
  )
}
