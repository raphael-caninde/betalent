import { Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { Trans } from 'react-i18next'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'

interface ArticleProps {
  title: string
  children: React.ReactNode
}

function Article({ title, children }: ArticleProps) {
  if (!Array.isArray(children)) return null
  return (
    <article className="rounded-2xl bg-white px-6 py-9">
      <h2 className="pb-10 font-semibold text-2xl text-black-base tracking-tighter">{title}</h2>
      <ol className="flex flex-col gap-6">
        {children.map((item, index) => (
          <li key={index} className="flex items-center gap-4">
            <span className="flex h-8 min-h-8 w-8 min-w-8 items-center justify-center font-semibold text-base text-gray-900">
              {index + 1}
            </span>
            <span className="font-medium text-gray-900 text-sm">{item}</span>
          </li>
        ))}
      </ol>
    </article>
  )
}

export const ConnectTelegramBotHelpModal = NiceModal.create(() => {
  const { t } = useLocalTranslation('workflowFeatures.setupTrigger.channel.telegram.helperModal')
  const { visible, remove } = useModal()

  return (
    <Modal.Root open={visible} onOpenChange={remove}>
      <Modal.Portal>
        <Modal.Overlay onClick={remove}>
          <Modal.Content
            className="block w-[90%] min-w-0 max-w-none bg-gray-base"
            onClick={(e) => e.stopPropagation()}
          >
            <Modal.Title className="mb-8 text-left font-semibold text-2xl text-black-base">
              {t('title')}
            </Modal.Title>
            <div className="flex gap-10">
              <Article title={t('newBot.title')}>
                <span>{t('newBot.description1')}</span>
                <span>
                  <Trans t={t} i18nKey="newBot.description2_Trans" />
                </span>
                <span>{t('newBot.description3')}</span>
                <span>{t('newBot.description4')}</span>
                <span>{t('newBot.description5')}</span>
                <span>{t('newBot.description6')}</span>
              </Article>
              <Article title={t('connectBot.title')}>
                <span>
                  <Trans t={t} i18nKey="connectBot.description1_Trans" />
                </span>
                <span>{t('connectBot.description2')}</span>
                <span>{t('connectBot.description3')}</span>
                <span>{t('connectBot.description4')}</span>
              </Article>
            </div>
          </Modal.Content>
        </Modal.Overlay>
      </Modal.Portal>
    </Modal.Root>
  )
})
