'use client'

import { useEditorContext } from '../Controllers/use-editor-context'
import { Icons, InputPopover } from '@/components/atoms'
import { EmailEditorControl } from '../EmailEditorControl'
import { useTranslations } from 'next-intl'

export function BubbleMenuLinkControls () {
  const editor = useEditorContext()

  function handleUrl (url) {
    const href = url.trim()

    let chain = editor.chain().focus().extendMarkRange('link')

    chain = href
      ? chain.setLink({ href, target: '_blank' }).setUnderline()
      : chain.unsetLink().unsetUnderline()

    chain.run()
  }

  const currentHref = editor.getAttributes('link').href

  function handleClose (open) {
    if (!open) editor.commands.focus()
  }

  const isDisabled = editor.isActive('customLink')
  const isActive = editor.isActive('link')

  const t = useTranslations('CreateEmail.Body.MessageContent.BubbleMenu.LinkControlsPopover')

  return (
    <InputPopover
      onOpenChange={handleClose}
      title={t('title')}
      inputPlaceholder={t('placeholder')}
      onSubmit={handleUrl}
      defaultValue={currentHref}
      trigger={
        <EmailEditorControl
          className='p-1 [&:not([data-active=true])]:border-transparent'
          icon={<Icons.LinkIcon width={20} height={20} />}
          title={t('triggerTitle')}
          data-active={isActive}
          disabled={isDisabled}
        />
      }
    />
  )
}
