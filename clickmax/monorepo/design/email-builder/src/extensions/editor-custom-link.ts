import { Link, type LinkOptions } from '@tiptap/extension-link'
import {
  applyAttributeHelper,
  createAttributeHelper,
  parseAttributeClassName,
} from '../helpers/extension-helpers'
import type { BlockAlign } from '../types'

export interface CustomLinkOptions extends LinkOptions {
  variants: Record<string, string>
}

export interface LinkAttributes {
  href: string
  target?: string
  rel?: string
  class?: string
}

export interface CustomLinkAttributes extends LinkAttributes {
  id: string
  variant?: string
  style?: string
  color: string
  backgroundColor: string
  align?: BlockAlign
  flowTarget: string | null
}

const CustomLinkVariant = createAttributeHelper<CustomLinkAttributes, CustomLinkOptions>({
  prefix: 'cm-custom-link-variant-',
  defaultValue: '',
  parse({ prefix, defaultValue }, elem) {
    return parseAttributeClassName(prefix, elem.className) ?? defaultValue
  },
  render({ prefix }, { variant }, { variants }) {
    return {
      class: variant ? `${prefix}${variant}` : '',
      style: variant && variant in variants ? variants[variant] : '',
    }
  },
})

const CustomLinkColor = createAttributeHelper<CustomLinkAttributes, CustomLinkOptions>({
  prefix: 'cm-custom-link-color-',
  defaultValue: '#000000',
  parse({ prefix, defaultValue }, elem) {
    return parseAttributeClassName(prefix, elem.className) ?? defaultValue
  },
  render({ prefix }, { color }) {
    return {
      class: color ? `${prefix}${color}` : '',
      style: color ? `color: ${color}` : '',
    }
  },
})

const CustomLinkBackgroundColor = createAttributeHelper<CustomLinkAttributes, CustomLinkOptions>({
  prefix: 'cm-custom-link-bgcolor-',
  defaultValue: '',
  parse({ prefix, defaultValue }, elem) {
    return parseAttributeClassName(prefix, elem.className) ?? defaultValue
  },
  render({ prefix }, { backgroundColor }) {
    return {
      class: backgroundColor ? `${prefix}${backgroundColor}` : '',
      style: backgroundColor ? `background-color: ${backgroundColor}` : '',
    }
  },
})

const CustomLinkAlign = createAttributeHelper<CustomLinkAttributes, CustomLinkOptions>({
  prefix: 'cm-custom-link-align-',
  defaultValue: '',
  parse({ prefix, defaultValue }, elem) {
    return parseAttributeClassName(prefix, elem.className) ?? defaultValue
  },
  render({ prefix }, { align }) {
    const mLeft = align === 'left' ? 0 : 'auto'
    const mRight = align === 'right' ? 0 : 'auto'
    return {
      class: align ? `${prefix}${align}` : '',
      style: align ? `margin-left: ${mLeft}; margin-right: ${mRight}` : '',
    }
  },
})

const ATTR_WHITESPACE = /[\u0020\u00A0\u1680\u180E\u2000-\u2029\u205F\u3000]/g
const IS_ALLOWED_URI =
  /^(?:(?:(?:f|ht)tps?|mailto|tel|callto|sms|cid|xmpp):|[^a-z]|[a-z+.-]+(?:[^a-z+.\-:]|$))/i

function isAllowedUri(uri: string | undefined): boolean {
  return !uri || Boolean(IS_ALLOWED_URI.exec(uri.replace(ATTR_WHITESPACE, '')))
}

export const CustomLink = Link.extend<CustomLinkOptions>({
  name: 'customLink',
  inclusive: true,
  addOptions(): CustomLinkOptions {
    return {
      ...Link.options,
      variants: {},
    }
  },
  addAttributes() {
    return {
      target: { default: this.options.HTMLAttributes.target },

      rel: { default: this.options.HTMLAttributes.rel },
      href: {
        default: '',
        parseHTML: (elem) => elem.dataset.href,
        renderHTML: ({ href }: CustomLinkAttributes) => ({ 'data-href': href }),
      },
      contenteditable: { renderHTML: () => ({ contenteditable: false }) },
      style: {
        default: null,
        parseHTML: (element) => element.style.cssText,
        renderHTML: ({ style }: CustomLinkAttributes) => ({ style }),
      },
      variant: applyAttributeHelper(CustomLinkVariant, this.options),
      color: applyAttributeHelper(CustomLinkColor, this.options),
      backgroundColor: applyAttributeHelper(CustomLinkBackgroundColor, this.options),
      align: applyAttributeHelper(CustomLinkAlign, this.options),
      flowTarget: {
        default: '',
        parseHTML: (element) => element.dataset.flowTarget,
        renderHTML: ({ flowTarget }: CustomLinkAttributes) => ({
          'data-flow-target': flowTarget,
        }),
      },
      id: {
        default: '',
        parseHTML: (elem) => elem.dataset.id,
        renderHTML: ({ id }: CustomLinkAttributes) => ({ 'data-id': id }),
      },
    }
  },
  addCommands() {
    return {
      ...this.parent?.(),
      setCustomLink:
        (attrs: Partial<CustomLinkAttributes>, text?: string) =>
        ({ chain }) => {
          let chained = chain()
            .extendMarkRange(this.name)
            .setLink(attrs as LinkAttributes)

          if (text) chained = chained.insertContent(text)

          return chained.run()
        },
      unsetCustomLink:
        () =>
        ({ chain }) =>
          chain().extendMarkRange(this.name).unsetLink().run(),
    }
  },
  parseHTML() {
    return [
      {
        tag: 'a[data-href]',
        getAttrs: (dom) => {
          const href = dom.dataset.href

          if (!isAllowedUri(href)) return false

          return null
        },
      },
    ]
  },
})
