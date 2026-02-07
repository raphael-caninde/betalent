'use client'

import { useEditorContext } from '../controllers/use-editor-context'
import { getBubbleMenuTextStyleControls } from '../controls/bubble-menu-controls'
import { EmailEditorControl } from '../email-editor-control'
import { BubbleMenuColorControls } from './bubble-menu-color-controls'
import * as EditorBubbleMenu from './bubble-menu-components'
import { BubbleMenuLinkControls } from './bubble-menu-link-controls'

export function BubbleMenu() {
  const bubbleMenuTextStyleControls = getBubbleMenuTextStyleControls()
  const editor = useEditorContext()

  return (
    <EditorBubbleMenu.BubbleMenu editor={editor}>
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
