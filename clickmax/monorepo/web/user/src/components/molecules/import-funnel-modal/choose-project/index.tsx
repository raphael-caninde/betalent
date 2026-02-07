import { Button, Input, Label, Modal } from '@clickmax/ui'
import { Radio, RadioGroup } from '@headlessui/react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import useRouterHook from '@/hook/use-router'
import { useImportFunnelMutation } from '@/services/funnels/use-funnel-mutation'
import { useFunnelVerifyTokenQuery } from '@/services/funnels/use-funnel-querys'
import { useCreateProjectMutation } from '@/services/projects/use-projects-mutations'
import { useProjectsQuery } from '@/services/projects/use-projects-query'
import { cn } from '@/shared/lib/classnames'
import { shareFunnelActions, shareFunnelStore } from '@/store/ducks/share-funnel'

type ChooseProjectProps = {
  handleClose: () => void
}

export default function ChooseProject({ handleClose }: ChooseProjectProps) {
  const { t: translations } = useTranslation()
  const t = translations('ImportFunnel.Modal', { returnObjects: true })

  const { orgSlug } = useRouterHook()

  const {
    import: { isNewProject, projectName, project: selectedProject },
    token,
  } = useSnapshot(shareFunnelStore)

  const { setProject, setProjectName, setStep } = useSnapshot(shareFunnelActions)

  const { data: allProjects } = useProjectsQuery()
  const { data: verifyData } = useFunnelVerifyTokenQuery({
    token: token || '',
  })
  const {
    mutate: createProject,
    data: dataProject,
    isSuccess: isSuccessProject,
  } = useCreateProjectMutation()
  const {
    mutate: importFunnel,
    data: dataFunnel,
    isSuccess: isSuccessFunnel,
    isPending: isPendingImportFunnel,
  } = useImportFunnelMutation()

  const [isError, setIsError] = useState(false)

  function handleDisable() {
    if (isError) return true
    return projectName ? false : !selectedProject
  }

  function handleClick() {
    if (!isNewProject) {
      setStep('CHOOSE_DOMAIN')
      return
    }

    if (projectName) {
      createProject({ projectName: projectName || '' })
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.target.value

    setProjectName(value)
  }

  useEffect(() => {
    if (isSuccessProject && dataProject && token) {
      importFunnel({
        token,
        projectId: dataProject.id,
      })
    }
  }, [isSuccessProject, dataProject, importFunnel, token])

  useEffect(() => {
    if (isSuccessFunnel && dataFunnel && dataProject) {
      handleClose()

      window.location.href = `/${orgSlug}/creator/funnels`
    }
  }, [isSuccessFunnel, dataFunnel, dataProject, handleClose])

  return (
    <>
      <Modal.Title className="text-start font-bold">
        {t.title1} {verifyData?.funnelOwner}
        {t.title2}
      </Modal.Title>

      <div className={cn('mt-4')}>
        <p className="!text-subtitle !text-sm mt-6">{t.description}</p>
      </div>

      <ul className="mt-6 flex max-h-[246px] w-full flex-col gap-3 overflow-y-auto pr-2">
        <li>
          <button
            type="button"
            className={cn(
              'w-full rounded-lg border border-details-outline border-dashed px-4 py-6 text-left',
              { 'border-[#565c61] bg-details-focus': isNewProject },
            )}
            onClick={() => setProject({ isNewProject: true })}
          >
            <div className={cn('flex gap-4', isNewProject ? '' : 'items-center')}>
              <RadioGroup value={isNewProject && 'new-project'}>
                <Radio value="new-project" className="cursor-pointer">
                  {({ checked }) => (
                    <div className="flex gap-2">
                      <div
                        className={
                          checked
                            ? 'flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#565c61]'
                            : 'flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#D7D9DC]'
                        }
                      >
                        {checked && (
                          <span className="flex h-5 w-5 items-center justify-center rounded-full">
                            <i className="block h-[10px] w-[10px] rounded-full bg-[#1c2024]" />
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </Radio>
              </RadioGroup>
              <div className="w-full">
                <p className="font-bold text-heading text-sm" data-cy="new-project">
                  {t.newProject}
                </p>
                {isNewProject && (
                  <div className="mt-4">
                    <Label>{t.namePlaceholder}</Label>
                    <Input.Field
                      name="name"
                      placeholder={t.namePlaceholder}
                      className="py-2.5"
                      onChange={handleChange}
                      textError={isError ? t.duplicateProject : ''}
                    />
                  </div>
                )}
              </div>
            </div>
          </button>
        </li>

        {allProjects?.map((project) => {
          return (
            <li key={project.id}>
              <button
                type="button"
                className={cn(
                  'w-full rounded-lg border border-details-outline border-solid py-3.5 pr-2 pl-4 text-left',
                  {
                    'border-[#565c61] bg-details-focus': selectedProject?.id === project.id,
                  },
                )}
                onClick={() => {
                  setProject({ project })
                  setIsError(false)
                }}
              >
                <div className="flex items-center gap-4">
                  <RadioGroup value={selectedProject?.id}>
                    <Radio value={project.id} className="cursor-pointer">
                      {({ checked }) => (
                        <div className="flex gap-2">
                          <div
                            className={
                              checked
                                ? 'flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#565c61]'
                                : 'flex h-5 w-5 items-center justify-center rounded-full border-2 border-[#D7D9DC]'
                            }
                          >
                            {checked && (
                              <span className="flex h-5 w-5 items-center justify-center rounded-full">
                                <i className="block h-[10px] w-[10px] rounded-full bg-[#1c2024]" />
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                    </Radio>
                  </RadioGroup>
                  <div className="flex h-10 w-10 items-center justify-center rounded-[4px] bg-[#1c2024]">
                    {project?.imageIconUrl ? (
                      <img
                        src={project?.imageIconUrl}
                        alt={'Logo'}
                        width={40}
                        height={40}
                        className="z-20 h-8 w-8 rounded-[4px]"
                      />
                    ) : (
                      <p className={cn('text-center font-bold text-base text-white')}>
                        {project.name[0]}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="font-bold text-heading text-sm">{project.name}</p>
                  </div>
                </div>
              </button>
            </li>
          )
        })}
      </ul>

      <hr className="mt-6 mb-6 h-[1px] w-full bg-[#B7C2D2]" />

      <div className={cn('gap-6 sm:mt-4 sm:flex sm:flex-row-reverse')}>
        <Button
          disabled={handleDisable()}
          className="min-w-[169px]"
          onClick={handleClick}
          data-cy="import-funnel"
          isLoading={isPendingImportFunnel}
        >
          {t.import}
        </Button>
        <Button className="min-w-[168px]" variant="outlined" onClick={handleClose}>
          {t.cancel}
        </Button>
      </div>
    </>
  )
}
