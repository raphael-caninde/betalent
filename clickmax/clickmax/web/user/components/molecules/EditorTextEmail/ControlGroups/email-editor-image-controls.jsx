'use client'

import { CustomImage } from '@clickmax/email-builder'
import { useEditorContext } from '../Controllers/use-editor-context'
import { useTranslations } from 'next-intl'
import { EmailEditorControl } from '../EmailEditorControl'
import { getImageSizeControls } from '../Controls/image-controls'
import { getBlockAlignControls } from '../Controls/shared-controls'
import { ImageDropzone } from '@/components/atoms'
import * as EditorDrawer from '../Drawer'

const nodeName = CustomImage.name
const acceptFormats = { 'image/*': ['.jpeg', '.png', '.jpg', '.webp'] }

export function EmailEditorImageControls () {
  const editor = useEditorContext()
  const imageSizeControls = getImageSizeControls()
  const blockAlignControls = getBlockAlignControls()

  function updateAttributes (attrs) {
    editor.commands.updateAttributes(nodeName, attrs)
  }

  function setSrc (src) {
    updateAttributes({ src })
  }

  function setSize (size) {
    updateAttributes({ size })
  }

  function setAlign (align) {
    updateAttributes({ align })
  }

  const attrs = editor.getAttributes(nodeName)
  const { src, size, align } = attrs

  const t = useTranslations('CreateEmail.Body.MessageContent.Controls.Image')

  return (
    <>
      <EditorDrawer.Section>
        <ImageDropzone
          accept={acceptFormats}
          image={src}
          onUpload={setSrc}
          onRemove={() => setSrc('')}
          hideLabel
        />
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t('size')}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {imageSizeControls.map(control => (
            <EmailEditorControl
              key={control.data.size}
              data-active={control.data.size === size}
              onClick={() => setSize(control.data.size)}
              {...control}
            />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t('position')}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {blockAlignControls.map(control => (
            <EmailEditorControl
              key={control.data.align}
              data-active={control.data.align === align}
              onClick={() => setAlign(control.data.align)}
              {...control}
            />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>
    </>
  )
}
