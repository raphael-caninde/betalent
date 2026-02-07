import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import * as IconPhosphor from '@phosphor-icons/react'
import { useNavigate } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { ProjectSelector } from '@/components/molecules/project-selector'
import useRouterHook from '@/hook/use-router'
import { temisRepository } from '@/repository/temis-repository'
import { useProjectsQuery } from '@/services/projects/use-projects-query'
import { Spinner } from '@/shared/ui/spinner'

export const ImportProjectModal = NiceModal.create<{
  sharedId: string
}>(({ sharedId }) => {
  const { visible, hide } = NiceModal.useModal()

  const navigate = useNavigate()
  const { orgSlug, projectSlug } = useRouterHook()

  const { t: translation } = useTranslation()
  const t = translation('Project.ImportProjectModal', { returnObjects: true })

  const { data: currentProjectData } = temisRepository.useGetProject(projectSlug)
  const { data: projects, isPending } = useProjectsQuery()
  const [selectedProject, setSelectedProject] = useState<any>(null)
  const [isCreatingNew, setIsCreatingNew] = useState(false)
  const [newProjectName, setNewProjectName] = useState('')

  useEffect(() => {
    if (currentProjectData && projects && !selectedProject) {
      const currentProject = projects.find((p) => p.slug === projectSlug)
      if (currentProject) {
        setSelectedProject(currentProject)
      }
    }
  }, [currentProjectData, projects, projectSlug, selectedProject])

  const handleClose = () => {
    hide()
    setSelectedProject(null)
    setIsCreatingNew(false)
    setNewProjectName('')
  }

  const handleSelectProject = (project: any) => {
    setIsCreatingNew(false)
    setSelectedProject(project)
  }

  const handleCreateNew = () => {
    setIsCreatingNew(true)
    setSelectedProject(null)
  }

  const handleConfirmCreate = () => {
    if (newProjectName.trim()) {
      const newProject = {
        name: newProjectName,
        imageIconUrl: null,
      }
      setSelectedProject(newProject)
      setIsCreatingNew(false)
      setNewProjectName('')
    }
  }

  const handleCancelCreate = () => {
    setIsCreatingNew(false)
    setNewProjectName('')
    setSelectedProject(null)
  }

  const handleConfirm = () => {
    if (selectedProject && sharedId) {
      void navigate({
        to: `/${orgSlug}/creator/overview`,
        search: {
          sharedId,
        },
      })
    }
    handleClose()
  }

  const isConfirmDisabled = !selectedProject && !isCreatingNew

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="max-w-[540px]">
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-end">
                <button onClick={handleClose} type="button">
                  <IconPhosphor.X width={24} height={24} className="text-[#989EA4]" />
                </button>
              </div>
              <Modal.Title className="text-start font-bold text-4xl text-[#1C2024]">
                {t.title}
              </Modal.Title>
              <Modal.Description className="text-start font-semibold text-[#80838D] text-base">
                {t.description}
              </Modal.Description>
              <hr />
            </div>

            <div className="flex flex-col gap-6">
              <div className="flex flex-row items-center gap-2 rounded-2xl p-6 sm:[background:_radial-gradient(100%_100%_at_0%_0%,_rgba(0,_174,_255,_0.04)_0%,_rgba(0,_174,_255,_0)_100%),_radial-gradient(100%_100%_at_100%_100%,_rgba(212,_255,_0,_0.12)_0%,_rgba(212,_255,_0,_0)_100%),_linear-gradient(0deg,_var(--neutrals-alpha-dark-alpha-dark-2,_rgba(0,_0,_0,_0.02)),_var(--neutrals-alpha-dark-alpha-dark-2,_rgba(0,_0,_0,_0.02)))]">
                <Icons.ShieldProtected width={44} height={44} />
                <p className="font-semibold text-[#60646C] text-sm">{t.content}</p>
              </div>

              <div className="flex flex-col gap-3">
                {isPending ? (
                  <div className="flex items-center justify-center py-8">
                    <Spinner />
                  </div>
                ) : (
                  <ProjectSelector
                    projects={projects || []}
                    selectedProject={selectedProject}
                    onProjectSelect={handleSelectProject}
                    onCreateNew={handleCreateNew}
                    isCreatingNew={isCreatingNew}
                    newProjectName={newProjectName}
                    onNewProjectNameChange={setNewProjectName}
                    onConfirmCreate={handleConfirmCreate}
                    onCancelCreate={handleCancelCreate}
                  />
                )}
              </div>
            </div>

            <div className="flex w-full justify-end gap-3">
              <Button variant="ghost" onClick={handleClose}>
                {t.cancel}
              </Button>
              <Button onClick={handleConfirm} disabled={isConfirmDisabled}>
                {t.import}
              </Button>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
