import { getEditorColorAction } from '@clickmax/email-builder'
import { useTranslation } from 'react-i18next'
import { ColorPickerButton, ColorPickerRoot } from '@/components/atoms/color-picker'
import Icons from '@/components/atoms/icons'
import { getDefaultColorOptions, isColorEqual } from '@/constants/color-helpers'
import { useEditorContext } from '../controllers/use-editor-context'

const textColorOptions = getDefaultColorOptions(false)
const highlightColorOptions = getDefaultColorOptions(true)

const defaultTextColor = '#000000'
const defaultHighlightColor = '' // Transparent / unset

export function BubbleMenuColorControls() {
  const editor = useEditorContext()
  const { t: translations } = useTranslation()
  const t = translations('CreateEmail.Body.MessageContent.Controls.BubbleMenu.ColorControls', {
    returnObjects: true,
  })

  const currentTextColor = editor.getAttributes('textStyle').color || defaultTextColor

  const isDefaultTextColor = isColorEqual(currentTextColor, defaultTextColor)

  function handleChangeTextColor(color: string) {
    getEditorColorAction(editor, color ? 'setColor' : 'unsetColor', color)()
  }

  const currentHighlightColor = editor.getAttributes('highlight').color ?? defaultHighlightColor

  const isDefaultHighlightColor = isColorEqual(currentHighlightColor, defaultHighlightColor)

  function handleChangeHighlightColor(color: string) {
    if (!color) editor.chain().focus().unsetHighlight().run()
    else editor.chain().focus().setHighlight({ color }).run()
  }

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
          title={`${t.textColor} ${isDefaultTextColor ? '' : `: ${currentTextColor}`}`}
        >
          <div className="h-4 w-4 rounded" style={{ backgroundColor: currentTextColor }} />
        </ColorPickerButton>
      </ColorPickerRoot>

      <ColorPickerRoot
        options={highlightColorOptions}
        color={currentHighlightColor}
        onChangeColor={handleChangeHighlightColor}
        hideRootInput
        popoverSide="bottom"
        popoverSideOffset={25}
      >
        <ColorPickerButton
          color={currentHighlightColor}
          className="flex items-center justify-center ring-1"
          selected={!isDefaultHighlightColor}
          disableBackground
          title={`${t.highlightColor}${isDefaultHighlightColor ? '' : `: ${currentHighlightColor}`}`}
        >
          <Icons.TextSquareIcon width={24} height={24} fill={currentHighlightColor || 'none'} />
        </ColorPickerButton>
      </ColorPickerRoot>
    </>
  )
}
