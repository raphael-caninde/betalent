import type { BubbleMenuView } from '@tiptap/extension-bubble-menu'
import type { BubbleMenuProps } from '@tiptap/react'
import { BubbleMenu as _BubbleMenu, isTextSelection } from '@tiptap/react'
import type { HTMLAttributes } from 'react'
import { forwardRef } from 'react'
import type { EditorControlType } from '@/features/workflow/setup-email/model/email-editor-helpers'
import { cn } from '@/shared/lib/classnames'

const ignoresActive: EditorControlType[] = [
  'horizontalRule',
  'customDivider',
  'customImage',
  'customLink',
]

type ShouldShowParams = Parameters<NonNullable<BubbleMenuProps['shouldShow']>>[0]

function customShouldShow(this: BubbleMenuView, params: ShouldShowParams) {
  const { editor, view, from, to, state } = params

  const { doc, selection } = state
  const { empty } = selection

  const isEmptyTextBlock = !doc.textBetween(from, to).length && isTextSelection(state.selection)

  const isChildOfMenu = this.element.contains(document.activeElement)

  const hasEditorFocus = view.hasFocus() || isChildOfMenu

  const isIgnoreActive = ignoresActive.some((type) => editor.isActive(type))

  return hasEditorFocus && !empty && !isEmptyTextBlock && editor.isEditable && !isIgnoreActive
}

export const BubbleMenu = ({ children, ...props }: BubbleMenuProps) => (
  <_BubbleMenu tippyOptions={{ duration: 100 }} shouldShow={customShouldShow} {...props}>
    <div className={'flex w-max rounded-2xl border border-gray-100 bg-white shadow-md'}>
      {children}
    </div>
  </_BubbleMenu>
)

BubbleMenu.displayName = 'EmailEditorBubbleMenu'

export const BubbleMenuControls = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div className={cn('flex divide-x divide-gray-300 py-2', className)} ref={ref} {...props} />
  ),
)

BubbleMenuControls.displayName = 'EmailEditorBubbleMenuControls'

export const BubbleMenuGroup = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div className={cn('flex gap-4 px-4', className)} ref={ref} {...props} />
  ),
)

BubbleMenuGroup.displayName = 'EmailEditorBubbleMenuGroup'
