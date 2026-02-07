import type { Editor } from '@tiptap/react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import type { EditorControl } from '../controllers/email-editor-helpers'
import { IconSize } from './shared-controls'

const dividerParagraphHelper = {
  focusParagraph: (editor: Editor) => editor.commands.createParagraphNear(),
  focusDivisor: (editor: Editor) => {
    if (editor.state.doc.content.size === editor.state.selection.$head.pos)
      editor.commands.createParagraphNear()

    editor.commands.selectNodeBackward()
  },
}

export function getBlockControls() {
  const { t: translations } = useTranslation()
  const blocks = translations('CreateEmail.Body.MessageContent.Controls.Blocks', {
    returnObjects: true,
  })

  return [
    {
      typeControl: 'paragraph',
      text: blocks.text,
      title: blocks.textTitle,
      icon: <Icons.TextIcon width={IconSize.sm} height={IconSize.sm} />,
      onClick: dividerParagraphHelper.focusParagraph,
    },
    {
      typeControl: 'customImage',
      text: blocks.image,
      title: blocks.imageTitle,
      icon: <Icons.ImageIcon width={IconSize.sm} height={IconSize.sm} />,
    },
    {
      typeControl: 'customLink',
      text: blocks.button,
      title: blocks.buttonTitle,
      icon: <Icons.ButtonCursor width={IconSize.sm} height={IconSize.sm} />,
      onClick(editor) {
        const count = editor.$nodes('readonlyText')?.length ?? 0

        editor
          .chain()
          .focus()
          .insertContent({
            type: 'readonlyText',
            content: [
              {
                type: 'text',
                text: `${blocks.insertButtonText} ${count + 1}`,
                marks: [
                  {
                    type: 'customLink',
                    attrs: {
                      backgroundColor: '#4e7de9',
                      color: '#ffffff',
                      align: 'center',
                      variant: 'square',
                      style:
                        'padding: 16px 24px; font-size: 16px; font-family: Manrope, sans-serif; font-weight: bold; text-align: center; display: table; text-decoration: none;',
                    },
                  },
                ],
              },
            ],
          })
          .run()
      },
    },
    {
      typeControl: 'customDivider',
      text: blocks.divider,
      title: blocks.dividerTitle,
      icon: <Icons.PageDivider width={IconSize.sm} height={IconSize.sm} />,
      onClick: dividerParagraphHelper.focusDivisor,
    },
  ] satisfies EditorControl[]
}
