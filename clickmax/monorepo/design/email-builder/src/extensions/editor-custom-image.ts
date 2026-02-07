import '@tiptap/core'
import type { CommandProps } from '@tiptap/core'
import { Image, type ImageOptions } from '@tiptap/extension-image'
import {
  applyAttributeHelper,
  createAttributeHelper,
  parseAttributeClassName,
} from '../helpers/extension-helpers'
import type { BlockAlign } from '../types'

export interface CustomImageOptions extends ImageOptions {
  placeholderUrl: string
  sizes: Record<string, string>
}

export interface ImageAttributes {
  src?: string | undefined
  alt?: string | undefined
  title?: string | undefined
}

export interface CustomImageAttributes extends ImageAttributes {
  style: string
  size?: string | null
  align?: BlockAlign
}

const CustomImageSize = createAttributeHelper<CustomImageAttributes, CustomImageOptions>({
  prefix: 'cm-custom-image-size-',
  defaultValue: 'auto',
  parse({ prefix }, elem) {
    return parseAttributeClassName(prefix, elem.className)
  },
  render({ prefix }, { size }, { sizes }) {
    return {
      class: size ? `${prefix}${size}` : '',
      style: size ? `width: ${sizes[size] ?? size}` : '',
    }
  },
})

const CustomImageAlign = createAttributeHelper<CustomImageAttributes, CustomImageOptions>({
  prefix: 'cm-custom-image-align-',
  defaultValue: 'left',
  parse({ prefix }, elem) {
    return parseAttributeClassName(prefix, elem.className)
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

export const CustomImage = Image.extend<CustomImageOptions>({
  name: 'customImage',
  addAttributes() {
    return {
      ...this.parent?.(),
      src: {
        default: null,
        parseHTML: (element: HTMLImageElement) => {
          if (element.dataset.placeholder) return ''

          return element.src
        },
        renderHTML: ({ src }: CustomImageAttributes) => {
          if (src) return { src }

          if (!this.options.placeholderUrl)
            throw new Error('src is required if placeholderUrl is not set on "configure"')

          return { src: this.options.placeholderUrl, 'data-placeholder': true }
        },
      },
      style: {
        default: '',
        parseHTML: (element) => element.style.cssText,
        renderHTML: ({ style }: CustomImageAttributes) => ({ style }),
      },
      size: applyAttributeHelper(CustomImageSize, this.options),
      align: applyAttributeHelper(CustomImageAlign, this.options),
    }
  },
  addOptions(): CustomImageOptions {
    return {
      ...Image.options,
      placeholderUrl: '',
      sizes: { auto: 'auto' },
    }
  },
  addCommands() {
    return {
      ...this.parent?.(),
      setCustomImage:
        (attrs: Partial<CustomImageAttributes>) =>
        ({ commands, editor }: CommandProps) => {
          const content = { type: this.name, attrs }
          const { parent, pos, parentOffset } = editor.state.selection.$anchor

          if (parent.type.spec.selectable === false) {
            const parentEnd = pos - parentOffset + parent.nodeSize
            return commands.insertContentAt(parentEnd, content)
          }

          return commands.insertContent(content)
        },
    }
  },
})
