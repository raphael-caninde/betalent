import type React from 'react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Project } from '@/services/projects/projects-contract'
import { Plus } from '@/shared/ui/icons'

interface ProjectSelectorProps {
  projects: Project[]
  selectedProject: Project | null
  onProjectSelect: (project: Project) => void
  onCreateNew: () => void
  isCreatingNew: boolean
  newProjectName: string
  onNewProjectNameChange: (name: string) => void
  onConfirmCreate: () => void
  onCancelCreate: () => void
}

interface ProjectAvatarProps {
  imageUrl?: string
  projectName: string
  size?: 'sm' | 'md'
}

const ProjectAvatar: React.FC<ProjectAvatarProps> = ({ imageUrl, projectName, size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-6 h-6 text-xs',
    md: 'w-8 h-8 text-sm',
  }

  if (imageUrl) {
    return (
      <img
        src={`${imageUrl}?v=${Date.now()}`}
        alt={`${projectName} avatar`}
        className={`${sizeClasses[size]} rounded-full object-cover`}
      />
    )
  }

  return (
    <div
      className={`${sizeClasses[size]} flex items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-pink-500 font-medium text-white`}
    >
      {projectName.charAt(0).toUpperCase()}
    </div>
  )
}

export function ProjectSelector({
  projects,
  selectedProject,
  onProjectSelect,
  onCreateNew,
  isCreatingNew,
  newProjectName,
  onNewProjectNameChange,
  onConfirmCreate,
  onCancelCreate,
}: ProjectSelectorProps) {
  const { t: translation } = useTranslation()
  const t = translation('Project.SelectWorkspace', { returnObjects: true })
  const [isOpen, setIsOpen] = useState(false)

  const handleProjectSelect = (project: Project) => {
    onProjectSelect(project)
    setIsOpen(false)
  }

  const handleCreateNew = () => {
    onCreateNew()
    setIsOpen(false)
  }

  if (isCreatingNew) {
    return (
      <div className="rounded-lg border border-gray-200 p-4">
        <div className="flex flex-col space-y-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
              <Plus className="h-4 w-4 text-gray-500" />
            </div>
            <span className="font-medium text-gray-900 text-sm">{t.selectorPlaceholder}</span>
          </div>
          <input
            type="text"
            value={newProjectName}
            onChange={(e) => onNewProjectNameChange(e.target.value)}
            placeholder={t.selectorPlaceholder}
            className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={onConfirmCreate}
              disabled={!newProjectName.trim()}
              className="rounded-md bg-blue-600 px-4 py-2 font-medium text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              {t.create}
            </button>
            <button
              type="button"
              onClick={onCancelCreate}
              className="rounded-md border border-gray-300 px-4 py-2 font-medium text-gray-700 text-sm hover:bg-gray-50"
            >
              {t.cancel}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between rounded-lg border border-gray-200 p-3 hover:bg-gray-50 focus:border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <div className="flex items-center space-x-3">
          {selectedProject ? (
            <>
              <ProjectAvatar
                imageUrl={selectedProject.imageIconUrl}
                projectName={selectedProject.name}
              />
              <span className="font-medium text-gray-900 text-sm">{selectedProject.name}</span>
            </>
          ) : (
            <span className="text-gray-500 text-sm">Selecione um projeto</span>
          )}
        </div>
        <div className="${isOpen ? 'rotate-180' : ''} transform transition-transform duration-200">
          <svg
            className="h-5 w-5 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {isOpen && (
        <div className="absolute z-10 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-gray-200 bg-white shadow-lg">
          {projects.map((project) => (
            <button
              type="button"
              key={project.id}
              onClick={() => handleProjectSelect(project)}
              className="flex w-full items-center space-x-3 p-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
            >
              <ProjectAvatar imageUrl={project.imageIconUrl} projectName={project.name} />
              <span className="font-medium text-gray-900 text-sm">{project.name}</span>
              {selectedProject?.id === project.id && (
                <div className="ml-auto h-2 w-2 rounded-full bg-blue-600" />
              )}
            </button>
          ))}

          <div className="border-gray-100 border-t">
            <button
              type="button"
              onClick={handleCreateNew}
              className="flex w-full items-center space-x-3 p-3 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                <Plus className="h-4 w-4 text-gray-500" />
              </div>
              <span className="font-medium text-gray-700 text-sm">Criar um novo workspace</span>
            </button>
          </div>
        </div>
      )}

      {isOpen && (
        <button
          type="button"
          className="fixed inset-0 z-0 cursor-default border-none bg-transparent"
          onClick={() => setIsOpen(false)}
          onKeyDown={(e) => {
            if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
              setIsOpen(false)
            }
          }}
          aria-label={t.cancel}
        />
      )}
    </div>
  )
}
