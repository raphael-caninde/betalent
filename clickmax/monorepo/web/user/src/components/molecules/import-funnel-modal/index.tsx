import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { shareFunnelActions, shareFunnelStore } from '@/store/ducks/share-funnel'
import ChooseDomain from './choose-domain'
import ChooseProject from './choose-project'

export const ImportFunnelModal = NiceModal.create(() => {
  const { step: currentStep } = useSnapshot(shareFunnelStore)
  const { clear } = useSnapshot(shareFunnelActions)

  const { visible, close } = useSheet()

  const handleClose = () => {
    close()
    clear()
  }

  const content = {
    CHOOSE_PROJECT: <ChooseProject handleClose={handleClose} />,
    CHOOSE_DOMAIN: <ChooseDomain handleClose={handleClose} />,
  }

  /*   useEffect(() => {
    const keys = ['column', 'order', 'projectId', 'origin', 'status']

    globalActions.domain.listAll(buildPayload(keys, null))
  }, []) */

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="flex w-full min-w-[560px] items-stretch">
          {content[currentStep as keyof typeof content]}
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})

export const ImportFunnelModalError = NiceModal.create(({ error }: { error?: string }) => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('ImportFunnel.InvalidLink', { returnObjects: true })
  const { setError } = useSnapshot(shareFunnelActions)

  const handleClose = () => {
    close()
    setError('')
  }

  const isOwnFunnel = error === 'cannot import own funnel'

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Overlay />
      <Modal.Portal>
        <Modal.Content className="sm:max-w-[396px]">
          <Modal.Title className="font-bold text-heading">
            {isOwnFunnel ? t.titleOwnFunnel : t.title}
          </Modal.Title>

          <p className="!text-subtitle !text-sm mt-6">
            {isOwnFunnel ? t.descriptionOwnFunnel : t.description}
          </p>

          <Button className="min-w-[168px]" variant="outlined" onClick={handleClose}>
            {t.close}
          </Button>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})

export const ImportFunnelModalAccess = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('ImportFunnel.Access', { returnObjects: true })

  const handleClose = () => {
    close()
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Overlay />
      <Modal.Portal>
        <Modal.Content className="sm:max-w-[396px]">
          <div className="flex w-full justify-center pb-8">
            <Icons.FunnelFilter
              width={40}
              height={40}
              className="stroke-heading transition-colors"
            />
          </div>
          <Modal.Title className="m-auto max-w-[300px] pb-16 text-center font-semibold text-heading text-xl">
            {t.noAccess}
          </Modal.Title>
          <div className="flex w-full justify-between">
            <Button className="w-full max-w-[160px]" variant="outlined" onClick={handleClose}>
              {t.close}
            </Button>
            <Link to="/-/profile/payments" className="w-full max-w-[160px]">
              <Button className="h-full max-w-full">{t.knowMore}</Button>
            </Link>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
