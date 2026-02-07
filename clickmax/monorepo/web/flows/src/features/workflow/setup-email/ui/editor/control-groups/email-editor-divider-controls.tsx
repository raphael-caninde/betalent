import type { CustomDividerAttributes } from '@clickmax/email-builder'
import { CustomDivider } from '@clickmax/email-builder'
import { useEditorContext } from '@/features/workflow/setup-email/model/use-editor-context'
import * as EditorDrawer from '@/features/workflow/setup-email/ui/editor/drawer'
import { getDefaultColorOptions } from '@/shared/lib/color-helpers'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { ColorPickerButton, ColorPickerRoot } from '@/shared/ui/color-picker'
import { DivisorSliderInput } from './divisor-slider-input'

const nodeName = CustomDivider.name

const colorOptions = getDefaultColorOptions(false)

export function EmailEditorDividerControls() {
  const editor = useEditorContext()

  function updateAttributes(attrs: Partial<CustomDividerAttributes>) {
    editor.commands.updateAttributes(nodeName, attrs)
  }

  function setMarginTop(marginTop: string) {
    updateAttributes({ marginTop })
  }

  function setMarginBottom(marginBottom: string) {
    updateAttributes({ marginBottom })
  }

  function setBorderColor(color: string) {
    updateAttributes({ color })
  }

  const attrs = editor.getAttributes(nodeName) as CustomDividerAttributes

  const { color, marginBottom, marginTop } = attrs

  const { t } = useLocalTranslation('workflowFeatures.setupEmail.controls.divider')

  return (
    <>
      <EditorDrawer.Section>
        <EditorDrawer.Description
          action={
            <ColorPickerRoot
              color={color ?? ''}
              onChangeColor={setBorderColor}
              options={colorOptions}
            >
              <ColorPickerButton color={color ?? ''} outline />
            </ColorPickerRoot>
          }
        >
          {t('color')}
        </EditorDrawer.Description>
      </EditorDrawer.Section>

      <EditorDrawer.Section className="space-y-8">
        <EditorDrawer.Description
          action={<DivisorSliderInput value={marginTop} onChange={setMarginTop} />}
        >
          {t('topMargin')}
        </EditorDrawer.Description>

        <EditorDrawer.Description
          action={<DivisorSliderInput value={marginBottom} onChange={setMarginBottom} />}
        >
          {t('bottomMargin')}
        </EditorDrawer.Description>
      </EditorDrawer.Section>
    </>
  )
}
