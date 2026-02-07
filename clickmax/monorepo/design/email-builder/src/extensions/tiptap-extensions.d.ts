import '@tiptap/core'
import type { CustomImageAttributes } from './editor-custom-image'
import type { CustomLinkAttributes } from './editor-custom-link'

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    customExtension: {
      setCustomDivider: (options: { style?: string }) => ReturnType
      setCustomText: (options: { style?: string }) => ReturnType
      setNodeText: (options: { style?: string }) => ReturnType
    }
    customImage: {
      setCustomImage: (options: Partial<CustomImageAttributes>) => ReturnType
    }
    customLink: {
      setCustomLink: (options: Partial<CustomLinkAttributes>, text?: string) => ReturnType
      unsetCustomLink: () => ReturnType
    }
  }
}
