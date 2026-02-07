'use client'

import { useEditorContext } from '../Controllers/use-editor-context'
import { getBubbleMenuTextStyleControls } from '../Controls/bubble-menu-controls'
import { EmailEditorControl } from '../EmailEditorControl'
import { BubbleMenuColorControls } from './bubble-menu-color-controls'
import * as EditorBubbleMenu from './bubble-menu-components'
import { BubbleMenu as _BubbleMenu, isTextSelection } from '@tiptap/react'


export function BubbleMenu() {
  const bubbleMenuTextStyleControls = getBubbleMenuTextStyleControls()
  const editor = useEditorContext()

  return (
    <EditorBubbleMenu.BubbleMenu editor={editor} >
      <EditorBubbleMenu.BubbleMenuControls>
        <EditorBubbleMenu.BubbleMenuGroup>
          {bubbleMenuTextStyleControls.map((control) => (
            <EmailEditorControl
              key={control.typeControl}
              className='p-1 [&:not([data-active])]:border-transparent'
              {...control}
            />
          ))}
        </EditorBubbleMenu.BubbleMenuGroup>
        <EditorBubbleMenu.BubbleMenuGroup>
          <BubbleMenuColorControls />
        </EditorBubbleMenu.BubbleMenuGroup>
      </EditorBubbleMenu.BubbleMenuControls>
    </EditorBubbleMenu.BubbleMenu>
  )
}
