import type { BlockAlign, CustomImageAttributes } from '@clickmax/email-builder'
import { CustomImage } from '@clickmax/email-builder'
import { getImageSizeControls } from '@/features/workflow/setup-email/model/controls/image-controls'
import { getBlockAlignControls } from '@/features/workflow/setup-email/model/controls/shared-controls'
import { useEditorContext } from '@/features/workflow/setup-email/model/use-editor-context'
import { EmailEditorControl } from '@/features/workflow/setup-email/ui/editor/controls'
import * as EditorDrawer from '@/features/workflow/setup-email/ui/editor/drawer'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { ImageDropzone } from '@/shared/ui/image-dropzone'

const nodeName = CustomImage.name

const imageSizeControls = getImageSizeControls()
const blockAlignControls = getBlockAlignControls()

const acceptFormats = { 'image/*': ['.jpeg', '.png', '.jpg', '.webp'] }

export function EmailEditorImageControls() {
  const editor = useEditorContext()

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
    updateAttributes({ align })
  }

  const attrs = editor.getAttributes(nodeName)
  const { src, size, align } = attrs as CustomImageAttributes

  const { t } = useLocalTranslation('workflowFeatures.setupEmail.controls.image')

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
          {imageSizeControls.map((control) => (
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
          {blockAlignControls.map((control) => (
            <EmailEditorControl
              key={control.data.align}
              data-active={control.data.align === align}
              onClick={() => setAlign(control.data.align)}
              {...control}
            />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      {/* <EditorDrawer.Section>
        <EditorDrawer.Description
          action={
            <Switch
              checked={addLegendChecked}
              onCheckedChange={setAddLegendChecked}
              title='Adicionar legenda'
            />
          }
        >
          Adicionar legenda
        </EditorDrawer.Description>
      </EditorDrawer.Section> */}
    </>
  )
}
