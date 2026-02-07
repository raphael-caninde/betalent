import type { BlockAlign, CustomLinkAttributes } from '@clickmax/email-builder'
import { CustomLink } from '@clickmax/email-builder'
import { useTranslation } from 'react-i18next'
import { ColorPickerButton, ColorPickerRoot } from '@/components/atoms/color-picker'
import { Input } from '@/components/atoms/input'
import Switch from '@/components/atoms/switch'
import { getDefaultColorOptions } from '@/constants/color-helpers'
import { useEditorContext } from '../controllers/use-editor-context'
import { getButtonVariantControls } from '../controls/button-controls'
import { getBlockAlignControls } from '../controls/shared-controls'
import * as EditorDrawer from '../drawer'
import { EmailEditorControl } from '../email-editor-control'

const nodeName = CustomLink.name

export function EmailEditorButtonControls() {
  const variantControls = getButtonVariantControls()
  const alignControls = getBlockAlignControls()

  const bgColors = getDefaultColorOptions(true)
  const textColors = getDefaultColorOptions(false)
  const editor = useEditorContext()

  function updateAttributes(attrs: Partial<CustomLinkAttributes>) {
    editor.chain().extendMarkRange(nodeName).updateAttributes(nodeName, attrs).run()
  }

  function setColor(color: string) {
    updateAttributes({ color })
  }

  function setBackgroundColor(backgroundColor: string) {
    updateAttributes({ backgroundColor })
  }

  function setVariant(variant: string) {
    updateAttributes({ variant })
  }

  function setAlign(align: BlockAlign) {
    updateAttributes({ align })
  }

  function setHref(href: string) {
    updateAttributes({ href })
  }

  function setText(text: string) {
    const from = anchor.pos - anchor.parentOffset
    const to = from + node.textContent.length
    editor.commands.insertContentAt({ from, to }, text)
  }

  const anchor = editor.state.selection.$anchor
  const node = anchor.node()
  const attrs = editor.getAttributes(nodeName)
  const { color, backgroundColor, variant, align, href, style } = attrs as CustomLinkAttributes

  const boldRegex = /font-weight:\s*bold;?/i
  const isBold = boldRegex.test(style ?? '')

  function setBold(enabled: boolean) {
    let newStyle = (style ?? '').replace(boldRegex, '').trim()
    if (enabled) newStyle = `${newStyle} font-weight: bold;`.trim()
    updateAttributes({ style: newStyle || '' })
  }

  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.Button', { returnObjects: true })

  return (
    <>
      <EditorDrawer.Section className="space-y-8">
        <EditorDrawer.Field>
          <EditorDrawer.Label htmlFor="button-text">{t.textLabel}</EditorDrawer.Label>

          <Input
            id="button-text"
            placeholder={t.textPlaceholder}
            value={node.textContent}
            onChange={(event) => setText(event.target.value)}
          />
        </EditorDrawer.Field>

        <EditorDrawer.Field>
          <EditorDrawer.Label htmlFor="site-url">{t.urlLabel}</EditorDrawer.Label>

          <Input
            id="site-url"
            placeholder={t.urlPlaceholder}
            value={href ?? ''}
            onChange={(event) => setHref(event.target.value)}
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
          {t.buttonColor}
        </EditorDrawer.Description>

        <EditorDrawer.Description
          action={
            <ColorPickerRoot color={color ?? ''} onChangeColor={setColor} options={textColors}>
              <ColorPickerButton color={color ?? ''} outline />
            </ColorPickerRoot>
          }
        >
          {t.textColor}
        </EditorDrawer.Description>

        <EditorDrawer.Description action={<Switch enabled={isBold} onChange={setBold} />}>
          {t.bold}
        </EditorDrawer.Description>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t.buttonFormat}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {variantControls.map((control) => (
            <EmailEditorControl
              key={control.data?.variant}
              type="button"
              data-active={control.data?.variant === variant}
              onClick={() => setVariant(control.data?.variant || '')}
              {...control}
            />
          ))}
        </EditorDrawer.ButtonGroup>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t.buttonPosition}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {alignControls.map((control) => (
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
