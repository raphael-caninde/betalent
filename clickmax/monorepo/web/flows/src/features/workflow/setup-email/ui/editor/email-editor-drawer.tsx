import { EditorProvider, TextEditorControl } from '@clickmax/email-builder'
import type { SendEmailMessageStep } from '@clickmax/flows-sdk'
import NiceModal from '@ebay/nice-modal-react'
import type { EditorEvents } from '@tiptap/react'
import { EditorContent } from '@tiptap/react'
import type { ReactNode } from 'react'
import { memo, useState } from 'react'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { getBlockControls } from '@/features/workflow/setup-email/model/controls/block-controls'
import {
  type DeviceMode,
  type EditorControlType,
  getDefaultEditorContent,
} from '@/features/workflow/setup-email/model/email-editor-helpers'
import { useEmailEditor } from '@/features/workflow/setup-email/model/use-email-editor'
import { BubbleMenu } from '@/features/workflow/setup-email/ui/editor/bubble-menu'
import { EmailEditorButtonControls } from '@/features/workflow/setup-email/ui/editor/control-groups/email-editor-button-controls'
import { EmailEditorDividerControls } from '@/features/workflow/setup-email/ui/editor/control-groups/email-editor-divider-controls'
import { EmailEditorImageControls } from '@/features/workflow/setup-email/ui/editor/control-groups/email-editor-image-controls'
import { EmailEditorTextControls } from '@/features/workflow/setup-email/ui/editor/control-groups/email-editor-text-controls'
import { EmailEditorControl } from '@/features/workflow/setup-email/ui/editor/controls'
import * as EditorDrawer from '@/features/workflow/setup-email/ui/editor/drawer'
import { cn } from '@/shared/lib/classnames'
import { parseHTML } from '@/shared/lib/dom-helpers'
import { findButtonsInDOM } from '@/shared/lib/email-builder-helpers'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { ChevronLeft, Redo, Undo } from '@/shared/ui/icons'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import './editor-styles.css'

const blockControls = getBlockControls()
const defaultContent = getDefaultEditorContent()

interface EmailEditorProps extends BaseStepDrawer {
  headerTitle: ReactNode
}

const controlsMap: Partial<Record<EditorControlType, ReactNode>> = {
  paragraph: <EmailEditorTextControls />,
  customImage: <EmailEditorImageControls />,
  customLink: <EmailEditorButtonControls />,
  customDivider: <EmailEditorDividerControls />,
}

const EmailEditorContent = memo(({ headerTitle, stepId }: EmailEditorProps) => {
  const [selectedDevice, setSelectedDevice] = useState<DeviceMode>('desktop')

  const { getStepById, updateEmailStepContent } = useWorkflowStep()

  const step = getStepById<SendEmailMessageStep>(stepId)

  function updateContent({ editor }: EditorEvents['update']) {
    const content = editor.getHTML()

    const dom = parseHTML(content)
    const buttons = findButtonsInDOM(dom).map((btn) => ({
      label: btn.innerText,
      href: btn.dataset.href ?? '',
    }))

    updateEmailStepContent(stepId, content, buttons)
  }

  let html = step?.input?.message?.content ?? defaultContent
  const preHeaderRegex =
    /<(div) style="display:none !important;\s*visibility:hidden;\s*mso-hide:all;\s*font-size:1px;\s*color:#ffffff;\s*line-height:1px;\s*max-height:0px;\s*max-width:0px;\s*opacity:0;\s*overflow:hidden;">([\s\S]*?)<\/\1>/i
  html = html.replace(preHeaderRegex, '')
  const { editor, activeBlock, setActiveBlock } = useEmailEditor(html, updateContent)

  const { t } = useLocalTranslation('workflowFeatures.setupEmail.editorDrawer')

  return (
    <EditorProvider editor={editor}>
      <SheetContent
        side="left"
        className="flex h-full max-w-md flex-col p-0 sm:max-w-lg md:max-w-xl lg:max-w-3xl xl:max-w-5xl"
      >
        <SheetHeader className="flex-row items-center justify-between p-6">
          {headerTitle}

          <EditorDrawer.Toolbar>
            <EditorDrawer.Actions className="*:transition data-[disabled=true]:*:pointer-events-none data-[disabled=true]:*:text-gray-400">
              <TextEditorControl typeControl="undo" disabled={!editor.can().undo()}>
                <Undo />
              </TextEditorControl>

              <TextEditorControl typeControl="redo" disabled={!editor.can().redo()}>
                <Redo />
              </TextEditorControl>
            </EditorDrawer.Actions>

            <EditorDrawer.DeviceSelector value={selectedDevice} onChange={setSelectedDevice} />
          </EditorDrawer.Toolbar>
        </SheetHeader>

        <div className="grid flex-1 grid-cols-[auto_minmax(0px,_1fr)]">
          <EditorDrawer.Sidebar className="w-min">
            <EditorDrawer.Section>
              <EditorDrawer.Description>{t('description')}</EditorDrawer.Description>

              <EditorDrawer.ButtonGroup className="grid w-max grid-cols-4">
                {blockControls.map((b) => (
                  <EmailEditorControl
                    key={b.typeControl}
                    data-active={activeBlock === b.typeControl}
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

          <EditorDrawer.Container>
            <div
              className={cn(
                'mx-auto w-full max-w-full rounded-2xl border-gray-300 bg-white p-8 transition-all [&>div>div]:outline-none',
                selectedDevice === 'mobilePortrait' && 'max-w-sm p-6',
              )}
            >
              <BubbleMenu />

              <EditorContent editor={editor} />
            </div>
          </EditorDrawer.Container>
        </div>
      </SheetContent>
    </EditorProvider>
  )
})

EmailEditorContent.displayName = 'EmailEditorContent'

export const EmailEditorDrawer = NiceModal.create<BaseStepDrawer>(({ stepId }) => {
  const { visible, close, closeAllDialogs } = useSheet()

  const { t } = useLocalTranslation('workflowFeatures.setupEmail.editorDrawer')

  if (!stepId) throw Error('stepId is required for EmailEditorDrawer')

  return (
    <Sheet open={visible} onOpenChange={closeAllDialogs}>
      <EmailEditorContent
        stepId={stepId}
        headerTitle={
          <div className="flex flex-col gap-4">
            <button
              type="button"
              onClick={close}
              className="flex items-center gap-1 font-manrope font-semibold text-[9px] text-gray-500 leading-[120%]"
            >
              <ChevronLeft className="text-gray-500" width={16} height={16} />
              {t('finish')}
            </button>

            <SheetTitle className="flex items-center justify-between text-black-base">
              {t('title')}
            </SheetTitle>
          </div>
        }
      />
    </Sheet>
  )
})
