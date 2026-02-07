import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import Spinner from '@/components/atoms/spinner'
import { useSheet } from '@/hook/use-sheet'

export const LoadingOverlay = NiceModal.create(() => {
  const { visible } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('Components.LoadingModal', { returnObjects: true })

  if (visible) {
    return (
      <div className="fixed inset-0 z-[1000] flex items-center justify-center rounded-2xl bg-white/70">
        <div className="flex items-center gap-2 rounded-lg bg-white px-4 py-2 shadow-md">
          <Spinner className="fill-black-charcoal" />
          <span className="font-inter text-gray-600 text-lg">{t.text}</span>
        </div>
      </div>
    )
  }

  return null
})
