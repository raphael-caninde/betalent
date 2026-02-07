import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useNavigate } from '@tanstack/react-router'
import { Trans, useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useChangeDefaultProjectMutation } from '@/services/projects/use-projects-mutations'
import { currentProjectActions } from '@/store/ducks/project'
import { setDefaultProject } from '@/utils/set-default-project'

export interface ImportRedirectModalProps {
  projectSlug: string
  projectId: string
}

export const ImportRedirectModal = NiceModal.create(
  ({ projectSlug, projectId }: ImportRedirectModalProps) => {
    const { visible, close } = useSheet()
    const navigate = useNavigate()
    const { mutate: changeDefaultProject } = useChangeDefaultProjectMutation()
    const { orgSlug } = useRouterHook()
    const { t } = useTranslation(undefined, { keyPrefix: 'CreateWorkflow.Import.RedirectModal' })

    const handleRedirect = () => {
      setDefaultProject(projectSlug, projectId)
      changeDefaultProject(projectSlug)
      currentProjectActions.setProject({ slug: projectSlug, id: projectId })
      close()
      navigate({ to: `/${orgSlug}/creator/automations` })
    }

    const handleStay = () => {
      close()
      navigate({ to: `/${orgSlug}/creator/automations` })
    }

    return (
      <Modal.Root open={visible} onOpenChange={close}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className="gap-8">
            <Modal.Title>{t('title')}</Modal.Title>
            <Modal.Description>
              <p className="text-base text-black-base">
                <Trans t={t} i18nKey="description" values={{ project: projectSlug }} />
              </p>
            </Modal.Description>
            <div className="mt-8 flex justify-between gap-4">
              <Modal.Cancel>
                <Button variant="ghost" className="min-w-[200px]" onClick={handleStay}>
                  {t('stay')}
                </Button>
              </Modal.Cancel>
              <Modal.Action>
                <Button className="min-w-[152px]" onClick={handleRedirect}>
                  {t('ok')}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
