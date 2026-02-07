import { type CommandProps, Mark, mergeAttributes, Node, type RawCommands } from '@tiptap/core'

interface CustomTextAttributes {
  style?: string
}

interface CustomTextOptions {
  HTMLAttributes?: CustomTextAttributes
}

export const CustomText = Mark.create<CustomTextOptions>({
  name: 'customText',

  addAttributes() {
    return {
      style: {
        default: null,
        parseHTML: (element) => element.getAttribute('style'),
        renderHTML: (attributes: { style?: string }) => {
          return { style: attributes.style }
        },
      },
      customText: { renderHTML: () => ({ 'data-custom-text': true }) },
    }
  },

  parseHTML() {
    return [{ tag: 'span[data-custom-text]', priority: 1001 }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['span', mergeAttributes(HTMLAttributes), 0]
  },

  addCommands() {
    return {
      setCustomText:
        (attributes: CustomTextAttributes) =>
        ({ commands }: CommandProps) => {
          return commands.setMark(this.name, attributes)
        },
    } as Partial<RawCommands>
  },
})

export const CustomNodeText = Node.create<CustomTextOptions>({
  name: 'customNodeText',
  group: 'block',
  content: 'inline*',

  addAttributes() {
    return {
      style: {
        default: null,
        parseHTML: (element) => element.getAttribute('style'),
        renderHTML: ({ style }: CustomTextAttributes) => ({ style }),
      },
      customNodeText: { renderHTML: () => ({ 'data-custom-node-text': true }) },
    }
  },

  parseHTML() {
    return [{ tag: 'p[data-custom-node-text]', priority: 1002 }]
  },

  renderHTML({ HTMLAttributes }) {
    return ['p', mergeAttributes(HTMLAttributes), 0]
  },

  addCommands() {
    return {
      setNodeText:
        (attributes: CustomTextAttributes) =>
        ({ commands }: CommandProps) => {
          return commands.setNode(this.name, attributes)
        },
    } as Partial<RawCommands>
  },
})
