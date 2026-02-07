import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { InputPopover } from '@/components/atoms/input-popover'
import { useEditorContext } from '../controllers/use-editor-context'
import { EmailEditorControl } from '../email-editor-control'

export function BubbleMenuLinkControls() {
  const editor = useEditorContext()

  function handleUrl(url: string) {
    const href = url.trim()

    let chain = editor.chain().focus().extendMarkRange('link')

    chain = href
      ? chain.setLink({ href, target: '_blank' }).setUnderline()
      : chain.unsetLink().unsetUnderline()

    chain.run()
  }

  const currentHref = editor.getAttributes('link').href

  function handleClose(open: boolean) {
    if (!open) editor.commands.focus()
  }

  const isDisabled = editor.isActive('customLink')
  const isActive = editor.isActive('link')

  const { t: translations } = useTranslation()
  const t = translations(
    'CreateEmail.Body.MessageContent.Controls.BubbleMenu.LinkControlsPopover',
    { returnObjects: true },
  )

  return (
    <InputPopover
      onOpenChange={handleClose}
      title={t.title}
      inputPlaceholder={t.placeholder}
      onSubmit={handleUrl}
      defaultValue={currentHref}
      trigger={
        <EmailEditorControl
          className="p-1 [&:not([data-active=true])]:border-transparent"
          icon={<Icons.LinkIcon width={20} height={20} />}
          title={t.triggerTitle}
          data-active={isActive}
          disabled={isDisabled}
        />
      }
    />
  )
}
