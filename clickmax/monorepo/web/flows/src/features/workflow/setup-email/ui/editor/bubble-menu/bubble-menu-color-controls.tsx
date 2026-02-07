import { getEditorColorAction } from '@clickmax/email-builder'
import { useEditorContext } from '@/features/workflow/setup-email/model/use-editor-context'
import { getDefaultColorOptions, isColorEqual } from '@/shared/lib/color-helpers'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { ColorPickerButton, ColorPickerRoot } from '@/shared/ui/color-picker'
import { TextSquareIcon } from '@/shared/ui/icons'

const textColorOptions = getDefaultColorOptions(false)
const highlightColorOptions = getDefaultColorOptions(true)

const defaultTextColor = '#000000'
const defaultHighlightColor = '' // Transparent / unset

export function BubbleMenuColorControls() {
  const editor = useEditorContext()

  const currentTextColor: string = editor.getAttributes('textStyle').color || defaultTextColor

  const isDefaultTextColor = isColorEqual(currentTextColor, defaultTextColor)

  function handleChangeTextColor(color: string) {
    getEditorColorAction(editor, color ? 'setColor' : 'unsetColor', color)()
  }

  const currentHighlightcolor: string =
    editor.getAttributes('highlight').color ?? defaultHighlightColor

  const isDefaultHighlightColor = isColorEqual(currentHighlightcolor, defaultHighlightColor)

  function handleChangeHighlightColor(color: string) {
    if (!color) editor.chain().focus().unsetHighlight().run()
    else editor.chain().focus().setHighlight({ color }).run()
  }

  const { t } = useLocalTranslation('workflowFeatures.setupEmail.bubbleMenu.colorControls')

  return (
    <>
      <ColorPickerRoot
        options={textColorOptions}
        color={currentTextColor}
        onChangeColor={handleChangeTextColor}
        hideRootInput
        popoverSide="bottom"
        popoverSideOffset={25}
      >
        <ColorPickerButton
          color={currentTextColor}
          className="flex items-center justify-center ring-1"
          selected={!isDefaultTextColor}
          disableBackground
          title={t('textColor', {
            color: isDefaultTextColor ? '' : `: ${currentTextColor}`,
          })}
        >
          <div className="h-4 w-4 rounded" style={{ backgroundColor: currentTextColor }} />
        </ColorPickerButton>
      </ColorPickerRoot>

      <ColorPickerRoot
        options={highlightColorOptions}
        color={currentHighlightcolor}
        onChangeColor={handleChangeHighlightColor}
        hideRootInput
        popoverSide="bottom"
        popoverSideOffset={25}
      >
        <ColorPickerButton
          color={currentHighlightcolor}
          className="flex items-center justify-center ring-1"
          selected={!isDefaultHighlightColor}
          disableBackground
          title={t('highlightColor', {
            color: isDefaultTextColor ? '' : `: ${currentTextColor}`,
          })}
        >
          <TextSquareIcon width={20} height={20} fill={currentHighlightcolor || 'none'} />
        </ColorPickerButton>
      </ColorPickerRoot>
    </>
  )
}
