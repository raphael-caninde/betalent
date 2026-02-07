import type { BlockAlign, CustomLinkAttributes } from '@clickmax/email-builder'
import { CustomLink } from '@clickmax/email-builder'
import { getButtonVariantControls } from '@/features/workflow/setup-email/model/controls/button-controls'
import { getBlockAlignControls } from '@/features/workflow/setup-email/model/controls/shared-controls'
import { useEditorContext } from '@/features/workflow/setup-email/model/use-editor-context'
import { EmailEditorControl } from '@/features/workflow/setup-email/ui/editor/controls'
import * as EditorDrawer from '@/features/workflow/setup-email/ui/editor/drawer'
import { getDefaultColorOptions } from '@/shared/lib/color-helpers'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { ColorPickerButton, ColorPickerRoot } from '@/shared/ui/color-picker'
import { Input } from '@/shared/ui/input'
import { Switch } from '@/shared/ui/switch'

const nodeName = CustomLink.name

const variantControls = getButtonVariantControls()
const alignControls = getBlockAlignControls()

const bgColors = getDefaultColorOptions(true)
const textColors = getDefaultColorOptions(false)

export function EmailEditorButtonControls() {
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

  const { t } = useLocalTranslation('workflowFeatures.setupEmail.controls.button')

  return (
    <>
      <EditorDrawer.Section className="space-y-8">
        <EditorDrawer.Field>
          <EditorDrawer.Label htmlFor="button-text">{t('textLabel')}</EditorDrawer.Label>

          <Input
            id="button-text"
            placeholder={t('textPlaceholder')}
            value={node.textContent}
            onChange={(event) => setText(event.target.value)}
          />
        </EditorDrawer.Field>

        <EditorDrawer.Field>
          <EditorDrawer.Label htmlFor="site-url">{t('urlLabel')}</EditorDrawer.Label>

          <Input
            id="site-url"
            placeholder={t('urlPlaceholder')}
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
          {t('buttonColor')}
        </EditorDrawer.Description>

        <EditorDrawer.Description
          action={
            <ColorPickerRoot color={color ?? ''} onChangeColor={setColor} options={textColors}>
              <ColorPickerButton color={color ?? ''} outline />
            </ColorPickerRoot>
          }
        >
          {t('textColor')}
        </EditorDrawer.Description>

        <EditorDrawer.Description action={<Switch checked={isBold} onCheckedChange={setBold} />}>
          {t('bold')}
        </EditorDrawer.Description>
      </EditorDrawer.Section>

      <EditorDrawer.Section>
        <EditorDrawer.Description>{t('buttonFormat')}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {variantControls.map((control) => (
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
        <EditorDrawer.Description>{t('buttonPosition')}</EditorDrawer.Description>

        <EditorDrawer.ButtonGroup>
          {alignControls.map((control) => (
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
