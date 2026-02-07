import dataEn from '@emoji-mart/data/i18n/en.json'
import dataPT from '@emoji-mart/data/i18n/pt.json'
import Picker from '@emoji-mart/react'
import { useTranslation } from 'react-i18next'
import './picker-style.css'

export type EmojiPickerProps = {
  onSelectEmoji: (value: string) => void
  theme: 'light' | 'dark' | 'auto'
}

export function EmailEmojiPicker({ onSelectEmoji, ...props }: EmojiPickerProps) {
  const { i18n } = useTranslation()

  const currentLanguage = i18n.language === 'pt' ? dataPT : dataEn

  return (
    <Picker
      locale={i18n.language}
      previewPosition="none"
      dynamicWidth={true}
      i18n={currentLanguage}
      onEmojiSelect={(e: { native: string }) => {
        onSelectEmoji(e.native)
      }}
      {...props}
    />
  )
}
