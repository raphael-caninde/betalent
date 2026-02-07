'use client'

import { CustomLink } from '@clickmax/email-builder'
import { useEditorContext } from '../Controllers/use-editor-context'
import { Input } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { getButtonVariantControls } from '../Controls/button-controls'
import { getBlockAlignControls } from '../Controls/shared-controls'
import { getDefaultColorOptions } from '@/constants/color-helpers'
import * as EditorDrawer from '../Drawer'
import { ColorPickerButton, ColorPickerRoot } from '@/components/atoms/ColorPicker'
import { EmailEditorControl } from '../EmailEditorControl'

const nodeName = CustomLink.name

export function EmailEditorButtonControls () {
  const editor = useEditorContext()

  const variantControls = getButtonVariantControls()
  const alignControls = getBlockAlignControls()
  const bgColors = getDefaultColorOptions(true)
  const textColors = getDefaultColorOptions(false)

  function updateAttributes (attrs) {
    editor
      .chain()
      .extendMarkRange(nodeName)
      .updateAttributes(nodeName, attrs)
      .run()
  }

  function setColor (color) {
    updateAttributes({ color })
  }

  function setBackgroundColor (backgroundColor) {
    updateAttributes({ backgroundColor })
  }

  function setVariant (variant) {
    updateAttributes({ variant })
  }

  function setAlign (align) {
    updateAttributes({ align })
  }

  function setHref (href) {
    updateAttributes({ href })
  }

  function setText (text) {
    const from = anchor.pos - anchor.parentOffset
    const to = from + node.textContent.length

    editor.commands.insertContentAt({ from, to }, text)
  }

  const anchor = editor.state.selection.$anchor

  const node = anchor.node()

  const attrs = editor.getAttributes(nodeName)
  const { color, backgroundColor, variant, align, href } =
    attrs

  const t = useTranslations('CreateEmail.Body.MessageContent.Controls.Button')

  return (
    <>
      <EditorDrawer.Section className='space-y-8'>
        <EditorDrawer.Field>
          <EditorDrawer.Label htmlFor='button-text' className='py-2'>
            {t('textLabel')}
          </EditorDrawer.Label>

          <Input.Field
            id="button-text"
            placeholder={t('textPlaceholder')}
            defaultValue={node.textContent}
            onFocus={e => e.target.select()}
            onChange={(e) => {
              setText(e.target.value)
            }}
          />
        </EditorDrawer.Field>

        <EditorDrawer.Field>
          <EditorDrawer.Label htmlFor='site-url'>
            {t('urlLabel')}
          </EditorDrawer.Label>

          <Input.Field
            id='site-url'
            placeholder={t('urlPlaceholder')}
            value={href ?? ''}
            onChange={e => setHref(e.target.value)}
          />
        </EditorDrawer.Field>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description
          action={
            <ColorPickerRoot
              color={backgroundColor ?? ''}
              onChangeColor={setBackgroundColor}
              options={bgColors}
            >
              <ColorPickerButton color={backgroundColor ?? ''} outline />
            </ColorPickerRoot>
          }
        >
          {t('buttonColor')}
        </EditorDrawer.Description>

        <EditorDrawer.Description
          action={
            <ColorPickerRoot
              color={color ?? ''}
              onChangeColor={setColor}
              options={textColors}
            >
              <ColorPickerButton color={color ?? ''} outline />
            </ColorPickerRoot>
          }
        >
          {t('textColor')}
        </EditorDrawer.Description>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t('buttonFormat')}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {variantControls.map(control => (
            <EmailEditorControl
              key={control.data.variant}
              data-active={control.data.variant === variant}
              onClick={() => setVariant(control.data.variant)}
              {...control}
            />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>
          {t('buttonPosition')}
        </EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {alignControls.map(control => (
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
