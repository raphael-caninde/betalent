import { InputField } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import type { GetProjectItem } from '@/entities/project/model/project-helpers'
import { useCreateProjectMutation } from '@/entities/project/model/use-create-project-mutation'
import { useListProjectsQuery } from '@/entities/project/model/use-list-projects-query'
import { useVerifyProjectNameQuery } from '@/entities/project/model/use-verify-project-name-query'
import { Delay, useDebounce } from '@/shared/lib/hooks/use-debounce'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { CheckmarkOption } from '@/shared/ui/checkmark-option'

interface ProjectCheckmarkSelectProps {
  value: string
  onValueChange(project: GetProjectItem | 'new'): void
}

export function ProjectCheckmarkSelect({ value, onValueChange }: ProjectCheckmarkSelectProps) {
  const [newProjectName, setNewProjectName] = useState('')
  const debounce = useDebounce(Delay.DebounceTyping)

  const { data } = useListProjectsQuery()
  const { isError: isVerifyError, isPending: isVerifyPending } =
    useVerifyProjectNameQuery(newProjectName)
  const { mutate, data: newProject, isPending: isCreatePending } = useCreateProjectMutation()

  const isPending = isVerifyPending || isCreatePending

  function handleChangeNewProjectName(projectName: string) {
    debounce(() => setNewProjectName(projectName))
  }

  function handleSelect(project: 'new' | GetProjectItem) {
    setNewProjectName('')
    onValueChange(project)
  }

  function handleCreateProject() {
    if (isVerifyError || isPending) return

    mutate(newProjectName)
  }

  useEffect(() => {
    if (newProject) handleSelect(newProject.project)
  }, [newProject])

  const isCreate = value === 'new'

  const { t } = useLocalTranslation('entities.project')

  return (
    <>
      {data?.data.map((option) => (
        <CheckmarkOption
          key={option.id}
          selected={value === option.id}
          onClick={() => handleSelect(option)}
        >
          {option.name}
        </CheckmarkOption>
      ))}

      <div className="flex h-full flex-col items-start gap-3">
        <CheckmarkOption selected={isCreate} onClick={() => handleSelect('new')}>
          {t('createNew')}
        </CheckmarkOption>

        {isCreate ? (
          <div>
            <InputField
              placeholder={t('placeholder')}
              onChange={(e) => handleChangeNewProjectName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && void handleCreateProject()}
              error={isVerifyError}
              disabled={isCreatePending}
              textError={isVerifyError ? t('verifyError') : undefined}
            />
          </div>
        ) : null}
      </div>
    </>
  )
}
