import { Icons } from '@/components/atoms'
import { useTranslations } from 'next-intl'
import { IconSize } from './shared-controls'

const dividerParagraphHelper = {
  focusParagraph: editor => editor.commands.createParagraphNear(),
  focusDivisor: (editor) => {
    if (editor.state.doc.content.size === editor.state.selection.$head.pos) { editor.commands.createParagraphNear() }

    editor.commands.selectNodeBackward()
  },
}

export function getBlockControls () {
  const t = useTranslations('CreateEmail.Body.MessageContent.Controls.Blocks')

  return [
    {
      typeControl: 'paragraph',
      text: t('text'),
      title: t('textTitle'),
      icon: <Icons.TextIcon width={IconSize.sm} height={IconSize.sm} />,
      onClick: dividerParagraphHelper.focusParagraph,
    },
    {
      typeControl: 'customImage',
      text: t('image'),
      title: t('imageTitle'),
      icon: <Icons.ImageIcon width={IconSize.sm} height={IconSize.sm} />,
    },
    {
      typeControl: 'customLink',
      text: t('button'),
      title: t('buttonTitle'),
      icon: <Icons.ButtonCursor width={IconSize.sm} height={IconSize.sm} />,
      onClick (editor) {
        editor
          .chain()
          .focus()
          .insertContent({
            type: 'readonlyText',
            content: [
              {
                type: 'text',
                text: t('insertButtonText'),
                marks: [
                  {
                    type: 'customLink',
                    attrs: {
                      backgroundColor: '#4e7de9',
                      color: '#ffffff',
                      align: 'center',
                      variant: 'square',
                      style:
                        'padding: 16px 24px; font-size: 13px; text-align: center; font-family: Arial, sans-serif; display: table',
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
      text: t('divider'),
      title: t('dividerTitle'),
      icon: <Icons.PageDivider width={IconSize.sm} height={IconSize.sm} />,
      onClick: dividerParagraphHelper.focusDivisor,
    },
  ]
}
