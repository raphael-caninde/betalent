import type { CustomLinkAttributes } from '@clickmax/email-builder'
import {
  CustomDivider,
  CustomImage,
  CustomLink,
  CustomNodeText,
  CustomText,
} from '@clickmax/email-builder'
import { Color } from '@tiptap/extension-color'
import { Highlight } from '@tiptap/extension-highlight'
import '@tiptap/extension-history'
import { Link } from '@tiptap/extension-link'
import { ListItem } from '@tiptap/extension-list-item'
import { Subscript } from '@tiptap/extension-subscript'
import { Superscript } from '@tiptap/extension-superscript'
import { TextAlign } from '@tiptap/extension-text-align'
import { TextStyle } from '@tiptap/extension-text-style'
import { Underline } from '@tiptap/extension-underline'
import type { Extensions } from '@tiptap/react'
import { StarterKit } from '@tiptap/starter-kit'
import { getImgPlaceholderUrl } from '@/features/workflow/setup-email/model/email-editor-helpers'
import { DynamicField } from '@/features/workflow/setup-email/model/extensions/dynamic-field-extension'
import { ReadonlyText } from '@/features/workflow/setup-email/model/extensions/readonly-text-extension'

const defaultPriority = 1000

export function getExtensions() {
  return [
    StarterKit.configure({
      bulletList: {
        keepMarks: true,
        keepAttributes: false,
      },
      orderedList: {
        keepMarks: true,
        keepAttributes: false,
      },
      horizontalRule: false,
    }),
    Underline,
    Superscript,
    Subscript,
    Highlight.configure({ multicolor: true }),
    TextAlign.configure({
      types: ['heading', 'paragraph', 'customText', 'customNodeText'],
    }),
    Color.configure({ types: [TextStyle.name, ListItem.name] }),
    TextStyle.extend({ priority: defaultPriority + 1 }),
    CustomLink.extend({
      addAttributes() {
        const attributes = this.parent?.() as
          | Record<keyof CustomLinkAttributes, unknown>
          | undefined

        if (!attributes) return {}

        const { class: _, ...attrs } = attributes

        return attrs
      },
    }).configure({
      openOnClick: false,
      autolink: false,
      defaultProtocol: 'https',
      variants: {
        square: 'border-radius: 0px',
        rounded: 'border-radius: 8px',
        round: 'border-radius: 999px',
      },
    }),
    Link.configure({
      openOnClick: false,
      autolink: true,
      defaultProtocol: 'https',
    }),
    CustomImage.configure({
      placeholderUrl: getImgPlaceholderUrl(),
      sizes: { auto: 'auto', small: '200px', medium: '400px', large: '100%' },
    }),
    CustomDivider,
    CustomText,
    CustomNodeText,
    ReadonlyText,
    DynamicField,
  ] as Extensions
}
