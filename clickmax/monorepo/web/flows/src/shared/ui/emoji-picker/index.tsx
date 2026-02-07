import dataEn from '@emoji-mart/data/i18n/en.json'
import dataPT from '@emoji-mart/data/i18n/pt.json'
import Picker from '@emoji-mart/react'
import './picker-style.css'
import type { RefObject } from 'react'
import { useTranslation } from 'react-i18next'

export type EmojiPickerProps = {
  textRef: RefObject<HTMLTextAreaElement | null>
  text: string
  handleChangeText: (value: string) => void
}

export function EmojiPicker({ textRef, text, handleChangeText }: EmojiPickerProps) {
  const { i18n } = useTranslation()

  const currentLanguage = i18n.language === 'pt' ? dataPT : dataEn

  function onSelectEmoji(emoji: string) {
    if (textRef?.current) {
      const cursorPosition = textRef?.current.selectionStart
      const newText = text.slice(0, cursorPosition) + emoji + text.slice(cursorPosition)
      handleChangeText(newText)
      setTimeout(() => {
        textRef.current!.setSelectionRange(
          cursorPosition + emoji.length,
          cursorPosition + emoji.length,
        )
        textRef.current!.focus()
      }, 0)
    }
  }

  return (
    <Picker
      locale={i18n.language}
      previewPosition="none"
      dynamicWidth={true}
      i18n={currentLanguage}
      onEmojiSelect={(e: { native: string }) => {
        onSelectEmoji(e.native)
      }}
    />
  )
}
