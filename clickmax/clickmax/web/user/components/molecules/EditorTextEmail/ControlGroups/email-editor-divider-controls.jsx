'use client'

import { CustomDivider } from '@clickmax/email-builder'
import { DivisorSliderInput } from './divisor-slider-input'
import { useTranslations } from 'next-intl'
import { useEditorContext } from '../Controllers/use-editor-context'
import { getDefaultColorOptions } from '@/constants/color-helpers'
import * as EditorDrawer from '../Drawer'
import { ColorPickerButton, ColorPickerRoot } from '@/components/atoms/ColorPicker'

const nodeName = CustomDivider.name

export function EmailEditorDividerControls () {
  const colorOptions = getDefaultColorOptions(false)
  const editor = useEditorContext()

  function updateAttributes (attrs) {
    editor.commands.updateAttributes(nodeName, attrs)
  }

  function setMarginTop (marginTop) {
    updateAttributes({ marginTop })
  }

  function setMarginBottom (marginBottom) {
    updateAttributes({ marginBottom })
  }

  function setBorderColor (color) {
    updateAttributes({ color })
  }

  const attrs = editor.getAttributes(nodeName)

  const { color, marginBottom, marginTop } = attrs

  const t = useTranslations('CreateEmail.Body.MessageContent.Controls.Divider')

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
        {t('color')}
      </EditorDrawer.Section>

      <EditorDrawer.Section className='space-y-8'>
        <EditorDrawer.Description
          action={
            <DivisorSliderInput value={marginTop} onChange={setMarginTop} />
          }
        >
          {t('topMargin')}
        </EditorDrawer.Description>

        <EditorDrawer.Description
          action={
            <DivisorSliderInput
              value={marginBottom}
              onChange={setMarginBottom}
            />
          }
        >
          {t('bottomMargin')}
        </EditorDrawer.Description>
      </EditorDrawer.Section>
    </>
  )
}
