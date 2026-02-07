import { getBubbleMenuTextStyleControls } from '@/features/workflow/setup-email/model/controls/bubble-menu-controls'
import { useEditorContext } from '@/features/workflow/setup-email/model/use-editor-context'
import { BubbleMenuColorControls } from '@/features/workflow/setup-email/ui/editor/bubble-menu/bubble-menu-color-controls'
import { BubbleMenuLinkControls } from '@/features/workflow/setup-email/ui/editor/bubble-menu/bubble-menu-link-controls'
import { EmailEditorControl } from '@/features/workflow/setup-email/ui/editor/controls'
import * as EditorBubbleMenu from './bubble-menu-components'

const bubbleMenuTextStyleControls = getBubbleMenuTextStyleControls()

export function BubbleMenu() {
  const editor = useEditorContext()

  return (
    <EditorBubbleMenu.BubbleMenu editor={editor}>
      {/* <GenerateAiTextPopover
        selectedText={selectedText}
        onSuggestionSelected={onSuggestionSelected}
      >
        <button className='inline-flex items-center gap-2 p-3 font-manrope text-sm text-gray-500'>
          <StarlightIcon />
          Pedir à IA
        </button>
      </GenerateAiTextPopover> */}

      <EditorBubbleMenu.BubbleMenuControls>
        <EditorBubbleMenu.BubbleMenuGroup>
          {bubbleMenuTextStyleControls.map((control) => (
            <EmailEditorControl
              key={control.typeControl}
              className="p-1 [&:not([data-active])]:border-transparent"
              {...control}
            />
          ))}
        </EditorBubbleMenu.BubbleMenuGroup>

        <EditorBubbleMenu.BubbleMenuGroup>
          <BubbleMenuLinkControls />
        </EditorBubbleMenu.BubbleMenuGroup>

        <EditorBubbleMenu.BubbleMenuGroup>
          <BubbleMenuColorControls />
        </EditorBubbleMenu.BubbleMenuGroup>
      </EditorBubbleMenu.BubbleMenuControls>
    </EditorBubbleMenu.BubbleMenu>
  )
}
