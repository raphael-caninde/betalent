import { type CommandProps, mergeAttributes, Node, type RawCommands } from '@tiptap/core'
import {
  applyAttributeHelper,
  createAttributeHelper,
  parseAttributeClassName,
} from '../helpers/extension-helpers'

export interface CustomDividerAttributes {
  style?: string
  color: string
  marginTop: string
  marginBottom: string
}

export interface CustomDividerOptions {
  HTMLAttributes?: CustomDividerAttributes
}

const CustomDividerColor = createAttributeHelper<CustomDividerAttributes, CustomDividerOptions>({
  prefix: 'cm-custom-divider-color-',
  defaultValue: '#000000',
  parse({ prefix, defaultValue }, elem) {
    return parseAttributeClassName(prefix, elem.className) ?? defaultValue
  },
  render({ prefix }, { color }) {
    return {
      class: color ? `${prefix}${color}` : '',
      style: color ? `border-color: ${color}` : '',
    }
  },
})

const CustomDividerMarginTop = createAttributeHelper<CustomDividerAttributes, CustomDividerOptions>(
  {
    prefix: 'cm-custom-divider-margintop-',
    defaultValue: '1px',
    parse({ prefix, defaultValue }, elem) {
      return parseAttributeClassName(prefix, elem.className) ?? defaultValue
    },
    render({ prefix }, { marginTop }) {
      return {
        class: marginTop ? `${prefix}${marginTop}` : '',
        style: marginTop ? `margin-top: ${marginTop}` : '',
      }
    },
  },
)

const CustomDividerMarginBottom = createAttributeHelper<
  CustomDividerAttributes,
  CustomDividerOptions
>({
  prefix: 'cm-custom-divider-marginbottom-',
  defaultValue: '1px',
  parse({ prefix, defaultValue }, elem) {
    return parseAttributeClassName(prefix, elem.className) ?? defaultValue
  },
  render({ prefix }, { marginBottom }) {
    return {
      class: marginBottom ? `${prefix}${marginBottom}` : '',
      style: marginBottom ? `margin-bottom: ${marginBottom}` : '',
    }
  },
})

export const CustomDivider = Node.create<CustomDividerOptions>({
  name: 'customDivider',
  group: 'block',
  atom: true,

  addAttributes() {
    return {
      style: {
        default: '',
        parseHTML: (element) => element.getAttribute('style'),
        renderHTML: ({ style }: CustomDividerAttributes) => ({ style }),
      },
      color: applyAttributeHelper(CustomDividerColor, this.options),
      marginTop: applyAttributeHelper(CustomDividerMarginTop, this.options),
      marginBottom: applyAttributeHelper(CustomDividerMarginBottom, this.options),
    }
  },

  parseHTML() {
    return [
      {
        tag: 'hr',
      },
    ]
  },

  renderHTML({ HTMLAttributes }) {
    return ['hr', mergeAttributes(HTMLAttributes)]
  },

  addCommands() {
    return {
      setCustomDivider:
        (attrs: CustomDividerAttributes) =>
        ({ commands, editor }: CommandProps) => {
          const content = { type: this.name, attrs }
          const { parent, pos, parentOffset } = editor.state.selection.$anchor

          if (parent.type.spec.selectable === false) {
            const parentEnd = pos - parentOffset + parent.nodeSize
            return commands.insertContentAt(parentEnd, content)
          }

          return commands.insertContent(content)
        },
    } as Partial<RawCommands>
  },
})
