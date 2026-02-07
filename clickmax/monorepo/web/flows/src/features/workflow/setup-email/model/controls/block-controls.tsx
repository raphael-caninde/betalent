import type { Editor } from '@tiptap/react'
import { IconSize } from '@/features/workflow/setup-email/model/controls/shared-controls'
import type { EditorControl } from '@/features/workflow/setup-email/model/email-editor-helpers'
import i18n from '@/shared/lib/i18n'
import { ButtonCursor, ImageIcon, PageDivider, TextIcon } from '@/shared/ui/icons'

const dividerParagraphHelper = {
  focusParagraph: (editor: Editor) => editor.commands.createParagraphNear(),
  focusDivisor: (editor: Editor) => {
    if (editor.state.doc.content.size === editor.state.selection.$head.pos)
      editor.commands.createParagraphNear()

    editor.commands.selectNodeBackward()
  },
}

export function getBlockControls() {
  const blocks = i18n.t('workflowFeatures.setupEmail.controls.blocks')

  return [
    {
      typeControl: 'paragraph',
      text: blocks.text,
      title: blocks.textTitle,
      icon: <TextIcon width={IconSize.sm} height={IconSize.sm} />,
      onClick: dividerParagraphHelper.focusParagraph,
    },
    {
      typeControl: 'customImage',
      text: blocks.image,
      title: blocks.imageTitle,
      icon: <ImageIcon width={IconSize.sm} height={IconSize.sm} />,
    },
    {
      typeControl: 'customLink',
      text: blocks.button,
      title: blocks.buttonTitle,
      icon: <ButtonCursor width={IconSize.sm} height={IconSize.sm} />,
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
                text: i18n.t('workflowFeatures.setupEmail.controls.blocks.insertButtonText', {
                  number: count + 1,
                }),
                marks: [
                  {
                    type: 'customLink',
                    attrs: {
                      backgroundColor: '#4e7de9',
                      color: '#ffffff',
                      align: 'center',
                      variant: 'square',
                      style:
                        'padding: 16px 24px; font-size: 13px; text-align: center; display: table; text-decoration: none;',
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
      icon: <PageDivider width={IconSize.sm} height={IconSize.sm} />,
      onClick: dividerParagraphHelper.focusDivisor,
    },
  ] satisfies EditorControl[]
}
