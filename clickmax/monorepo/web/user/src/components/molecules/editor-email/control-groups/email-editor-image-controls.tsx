import type { BlockAlign, CustomImageAttributes } from '@clickmax/email-builder'
import { CustomImage } from '@clickmax/email-builder'
import { useTranslation } from 'react-i18next'
import { ImageDropzone } from '@/components/atoms/image-dropzone'
import { useEditorContext } from '../controllers/use-editor-context'
import { getImageSizeControls } from '../controls/image-controls'
import { getBlockAlignControls } from '../controls/shared-controls'
import * as EditorDrawer from '../drawer'
import { EmailEditorControl } from '../email-editor-control'

const nodeName = CustomImage.name

const acceptFormats = { 'image/*': ['.jpeg', '.png', '.jpg', '.webp'] }

export function EmailEditorImageControls() {
  const editor = useEditorContext()

  const imageSizeControls = getImageSizeControls()
  const blockAlignControls = getBlockAlignControls()

  function updateAttributes(attrs: Partial<CustomImageAttributes>) {
    editor.commands.updateAttributes(nodeName, attrs)
  }

  function setSrc(src: string) {
    updateAttributes({ src })
  }

  function setSize(size: string) {
    updateAttributes({ size })
  }

  function setAlign(align: BlockAlign) {
    const baseStyle = 'display: block'
    updateAttributes({ align, style: baseStyle })
  }

  const attrs = editor.getAttributes(nodeName)
  const { src, size, align } = attrs as CustomImageAttributes

  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.Image', { returnObjects: true })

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
        <EditorDrawer.Description>{t.size}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {imageSizeControls.map((control) => (
            <EmailEditorControl
              key={control.data.size}
              type="button"
              data-active={control.data.size === size}
              onClick={() => setSize(control.data.size)}
              {...control}
            />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t.position}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {blockAlignControls.map((control) => (
            <EmailEditorControl
              key={control.data?.align}
              type="button"
              data-active={control.data?.align === align}
              onClick={() => setAlign((control.data?.align || 'left') as BlockAlign)}
              {...control}
            />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>
    </>
  )
}
