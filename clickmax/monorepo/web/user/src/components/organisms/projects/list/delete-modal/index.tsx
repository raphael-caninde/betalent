import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import {
  useChangeDefaultProjectMutation,
  useDeleteProjectMutation,
} from '@/services/projects/use-projects-mutations'
import { useProjectsQuery } from '@/services/projects/use-projects-query'
import { queryClient } from '@/shared/api/query-client'
import { appToast } from '@/shared/ui/toast'
import { currentProjectActions } from '@/store/ducks/project'
import { setDefaultProject } from '@/utils/set-default-project'

interface DeleteProjectModalProps {
  name: string
  slug: string
  navigateTo: string
}

export const DeleteProjectModal = NiceModal.create(({ name, slug }: DeleteProjectModalProps) => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Project.Delete', { returnObjects: true })

  const navigate = useNavigate()
  const { orgSlug, projectSlug } = useRouterHook()

  const { mutateAsync: deleteProjectMutate, isPending } = useDeleteProjectMutation()
  const { mutateAsync: changeDefaultProject } = useChangeDefaultProjectMutation()

  const { data: projects } = useProjectsQuery()

  const selectNewProjectDefault = projects?.filter((item) => item.slug !== projectSlug)[0]

  const handleClose = () => close()

  const deleteProject = async () => {
    try {
      await deleteProjectMutate(slug)
      void queryClient.invalidateQueries({ queryKey: ['get-projects'] })

      if (selectNewProjectDefault) {
        setDefaultProject(selectNewProjectDefault?.slug, selectNewProjectDefault?.id)
        currentProjectActions.setProject({
          slug: selectNewProjectDefault?.slug,
          id: selectNewProjectDefault?.id,
        })
        changeDefaultProject(selectNewProjectDefault.slug)
      }

      appToast.success({
        title: t.Toast.title,
        description: t.Toast.description,
      })

      void navigate({
        to: `/${orgSlug}/creator/projects`,
      })

      handleClose()
    } catch (error: any) {
      appToast.success({
        title: error.error,
        description: error.message,
      })
    }
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="min-w-[488px] items-start gap-[30px]">
          <Modal.Title className="font-bold">{t.title}</Modal.Title>
          <hr className="w-full border-[#E6E8EC] border-t" />
          <p className="">
            {t.subtitle} <span className="font-bold capitalize">{name}</span>?
          </p>
          <div className="rounded-lg bg-gradient-to-r from-[#FEA400] to-[#FEA400]/0 p-[1px]">
            <div className="flex items-center gap-4 rounded-lg bg-white p-4">
              <Icons.Alert width={24} className="fill-[#FEA400]" />
              <p className="max-w-[290px] text-sm">{t.description}</p>
            </div>
          </div>
          <div className="flex w-full justify-end gap-4">
            <Modal.Cancel>
              <Button onClick={handleClose} size="large" variant="ghost" className="min-w-[92px]">
                {t.cancel}
              </Button>
            </Modal.Cancel>
            <Button
              size="large"
              className="w-full min-w-[144px] max-w-[144px]"
              colorScheme="red"
              disabled={isPending}
              isLoading={isPending}
              onClick={deleteProject}
            >
              {t.delete}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
