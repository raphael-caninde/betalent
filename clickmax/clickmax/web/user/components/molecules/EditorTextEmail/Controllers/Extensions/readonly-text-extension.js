import { mergeAttributes, Node } from '@tiptap/react'

export const ReadonlyText = Node.create({
  name: 'readonlyText',
  group: 'block',
  content: 'inline*',
  addAttributes () {
    return {
      contenteditable: { renderHTML: () => ({ contenteditable: false }) },
      readonlyText: { renderHTML: () => ({ 'data-readonly-text': true }) },
    }
  },
  selectable: false,
  isolating: true,
  parseHTML () {
    return [{ tag: 'span[data-readonly-text]', priority: 1003 }]
  },
  renderHTML ({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0]
  },
})
