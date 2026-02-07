import type { GenerateAiTextBodyChangeType } from '@clickmax/editor-sdk'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import type { Editor } from 'grapesjs'
import { useState } from 'react'
import { StartsLight } from '@/shared/ui/icons'
import { ModalBase } from '@/shared/ui/modal'
import { CorrectPage } from './correct-page'
import { NichePage } from './niche-page'
import { TranslatePage } from './translate-page'

interface SettingsPageAIProps {
  type: (typeof GenerateAiTextBodyChangeType)[keyof typeof GenerateAiTextBodyChangeType]
  editor: Editor
}

const SettingsPageAI = NiceModal.create(({ editor, type }: SettingsPageAIProps) => {
  const [loading, setLoading] = useState(false)

  const { visible, remove } = useModal()

  function handleClose() {
    if (loading) return
    void remove()
  }

  const settingsAI: Partial<
    Record<
      (typeof GenerateAiTextBodyChangeType)[keyof typeof GenerateAiTextBodyChangeType],
      React.JSX.Element
    >
  > = {
    translatePage: (
      <TranslatePage
        editor={editor}
        setLoading={setLoading}
        loading={loading}
        handleClose={handleClose}
      />
    ),
    correctPage: (
      <CorrectPage
        editor={editor}
        setLoading={setLoading}
        loading={loading}
        handleClose={handleClose}
      />
    ),
    changeNichePage: (
      <NichePage
        editor={editor}
        setLoading={setLoading}
        loading={loading}
        handleClose={handleClose}
      />
    ),
  }

  return (
    <ModalBase
      open={visible}
      onClose={handleClose}
      contentClassName="max-w-[581px]"
      useTranslation={false}
    >
      <div className="flex w-full flex-col overflow-hidden rounded-xl bg-white text-gray-900 opacity-100 shadow-xl">
        <div className="flex gap-2 border-[#D9D9D9] border-b pt-[17px] pr-5 pb-[14px] pl-6">
          <StartsLight className="stroke-gray-800 text-gray-800" />
          <h6 className="font-bold font-manrope text-base text-gray-800 leading-normal">
            Refinando o seu texto com IA
          </h6>
        </div>
        {settingsAI[type]}
      </div>
    </ModalBase>
  )
})

SettingsPageAI.displayName = 'SettingsPageAI'

export default SettingsPageAI
