import { mergeAttributes, Node } from '@tiptap/react'

export interface DynamicFieldAttributes {
  display: string
  value: string
}

export const DynamicField = Node.create({
  name: 'dynamicField',
  atom: true,
  inline: true,
  selectable: true,
  group: 'inline',
  addAttributes() {
    return {
      ...this.parent?.(),
      dynamicField: { renderHTML: () => ({ 'data-dynamic-field': true }) },
      display: {
        default: '',
        renderHTML: ({ display }: DynamicFieldAttributes) => ({
          'data-display': display,
        }),
        parseHTML: (elem) => elem.dataset.display,
      },
      value: {
        default: '',
        parseHTML: (elem) => elem.dataset.value,
        renderHTML: ({ value }: DynamicFieldAttributes) => ({
          'data-value': value,
        }),
      },
    }
  },
  parseHTML() {
    return [{ tag: 'span[data-dynamic-field]', priority: 1004 }]
  },
  renderHTML({ HTMLAttributes, node }) {
    return ['span', mergeAttributes(HTMLAttributes), `${node.attrs.value}`]
  },
})
