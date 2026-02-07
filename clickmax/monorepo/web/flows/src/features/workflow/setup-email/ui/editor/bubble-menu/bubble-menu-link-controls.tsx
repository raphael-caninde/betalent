import { useEditorContext } from '@/features/workflow/setup-email/model/use-editor-context'
import { EmailEditorControl } from '@/features/workflow/setup-email/ui/editor/controls'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { LinkIcon } from '@/shared/ui/icons'
import { InputPopover } from '@/shared/ui/input-popover'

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

  const { t } = useLocalTranslation('workflowFeatures.setupEmail.bubbleMenu.linkControlsPopover')

  return (
    <InputPopover
      onOpenChange={handleClose}
      title={t('title')}
      inputPlaceholder={t('placeholder')}
      onSubmit={handleUrl}
      defaultValue={currentHref}
      trigger={
        <EmailEditorControl
          className="p-1 [&:not([data-active=true])]:border-transparent"
          icon={<LinkIcon width={20} height={20} />}
          title={t('triggerTitle')}
          data-active={isActive}
          disabled={isDisabled}
        />
      }
    />
  )
}
