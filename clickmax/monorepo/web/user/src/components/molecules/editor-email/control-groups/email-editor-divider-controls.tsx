import type { CustomDividerAttributes } from '@clickmax/email-builder'
import { CustomDivider } from '@clickmax/email-builder'
import { useTranslation } from 'react-i18next'
import { ColorPickerButton, ColorPickerRoot } from '@/components/atoms/color-picker'
import { getDefaultColorOptions } from '@/constants/color-helpers'
import { useEditorContext } from '../controllers/use-editor-context'
import * as EditorDrawer from '../drawer'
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

  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.Divider', {
    returnObjects: true,
  })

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
          {t.color}
        </EditorDrawer.Description>
      </EditorDrawer.Section>

      <EditorDrawer.Section className="space-y-8">
        <EditorDrawer.Description
          action={<DivisorSliderInput value={marginTop} onChange={setMarginTop} />}
        >
          {t.topMargin}
        </EditorDrawer.Description>

        <EditorDrawer.Description
          action={<DivisorSliderInput value={marginBottom} onChange={setMarginBottom} />}
        >
          {t.bottomMargin}
        </EditorDrawer.Description>
      </EditorDrawer.Section>
    </>
  )
}
