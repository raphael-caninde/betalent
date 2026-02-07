import dataEn from '@emoji-mart/data/i18n/en.json'
import dataPT from '@emoji-mart/data/i18n/pt.json'
import Picker from '@emoji-mart/react'
import './picker-style.css'
import { useLocale } from 'next-intl'

export function EmailEmojiPicker ({
  onSelectEmoji,
  ...props
}) {
  const locale = useLocale()

  const currentLanguage = locale === 'pt' ? dataPT : dataEn

  return (
    <Picker
      locale={locale}
      previewPosition='none'
      dynamicWidth={true}
      i18n={currentLanguage}
      onEmojiSelect={(e) => {
        onSelectEmoji(e.native)
      }}
      {...props}
    />
  )
}
