import { RadioGroup } from '@headlessui/react'

import { Modal } from '@/components/molecules'
import { ShareFunnelSteps, Sizes } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import Image from 'next/image'
import { cn } from '@/utils/classnames'
import { Label } from '@/components/atoms'
import { ProjectsApi } from '@/api'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useErrors } from '@/hooks'
import { useTranslations } from 'next-intl'
import { Button, Input } from '@clickmax/ui'

export default function ChooseProject ({ handleClose }) {
  const t = useTranslations('ImportFunnel.Modal')
  const errorMessages = useTranslations('Error')

  const router = useRouter()

  const { getMessage } = useErrors(errorMessages)

  const [isError, setIsError] = useState(false)

  const {
    project: { allProjectList: { data: allProjects } },
    shareFunnel: { token, import: { isNewProject, project: selectedProject, projectName }, verify }
  } = useSnapshot(globalStore)

  async function handleClick () {
    if (!isNewProject) {
      globalActions.shareFunnel.setStep(ShareFunnelSteps.CHOOSE_DOMAIN)

      return
    }

    const { isSuccess: createProjectSuccessfully, response, error: projectError } = await globalActions.project.create({ name: projectName })

    if (!createProjectSuccessfully) {
      globalActions.toast.open({ type: 'error', description: getMessage(projectError?.code, projectError?.field) })

      return
    }

    const { isSuccess: importFunnelSuccessfully, error: importFunnelError, data: importFunnelData } = await globalActions.shareFunnel.import({ token, projectId: response.project.id })

    if (!importFunnelSuccessfully) {
      globalActions.toast.open({ type: 'error', description: getMessage(importFunnelError?.code, importFunnelError?.field) })

      return
    }

    handleClose()
    router.push(`/projects/${response.project.slug}/funnels/${importFunnelData?.funnel?.path}`)
  }

  async function handleChange (e) {
    const value = e.target.value

    globalActions.shareFunnel.setProjectName(value)

    const data = await ProjectsApi.verifyName(value)

    if (data.error) {
      setIsError(true)

      return
    }

    setIsError(false)
  }

  return (
    <>
      {/* {verify.data.imageUrl && <Image src={verify.data.imageUrl} width={1280} height={720} className="max-h-[160px] object-cover w-full rounded-t mb-8" alt="funnel thumb" />} */}

      <Modal.Title className="text-heading font-bold" size={Sizes.BASE}>{t('title1')} {verify.data?.funnelOwner}{t('title2')}</Modal.Title>
      <Modal.Subtitle className="!text-subtitle !text-sm mt-6">
        {t('description')}
      </Modal.Subtitle>

      <ul className='flex flex-col gap-3 mt-6 max-h-[246px] overflow-y-auto pr-2'>
        <li>
          <button
            className={cn('w-full py-6 px-4 border border-dashed border-details-outline rounded-lg text-left', { 'bg-details-focus border-primary-max': isNewProject })}
            onClick={() => globalActions.shareFunnel.setProject({ isNewProject: true })}
          >
            <div className={cn('flex gap-4', isNewProject ? '' : 'items-center')}>
              <RadioGroup value={isNewProject && 'new-project'}>
                <RadioGroup.Option value='new-project' className='cursor-pointer'>
                {({ checked }) => (
                  <div className='flex gap-2'>
                    <div className={checked ? 'w-5 h-5 flex items-center justify-center rounded-full border-2 border-primary-max' : 'w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#D7D9DC]'}>
                      {
                        checked && <span className='flex items-center justify-center w-5 h-5 rounded-full'>
                          <i className='block w-[10px] h-[10px] rounded-full bg-primary-max'></i>
                        </span>
                      }
                    </div>
                  </div>
                )}
                </RadioGroup.Option>
              </RadioGroup>
              <div className='w-full'>
                <p className='text-sm font-bold text-heading' data-cy="new-project">{t('newProject')}</p>
                  {isNewProject && (
                    <div className='mt-4'>
                      <Label>{t('namePlaceholder')}</Label>
                      <Input.Field name="name" placeholder={t('namePlaceholder')} className="py-2.5" onChange={handleChange} error={isError ? t('duplicateProject') : ''}/>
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
              className={cn('w-full py-3.5 pl-4 pr-2 border border-solid border-details-outline rounded-lg text-left', { 'bg-details-focus border-primary-max': selectedProject?.id === project.id })}
              onClick={() => {
                globalActions.shareFunnel.setProject({ project })
                setIsError(false)
              }}
            >
              <div className='flex items-center gap-4'>
                <RadioGroup value={selectedProject?.id}>
                  <RadioGroup.Option value={project.id} className='cursor-pointer'>
                  {({ checked }) => (
                    <div className='flex gap-2'>
                      <div className={checked ? 'w-5 h-5 flex items-center justify-center rounded-full border-2 border-primary-max' : 'w-5 h-5 flex items-center justify-center rounded-full border-2 border-[#D7D9DC]'}>
                        {
                          checked && <span className='flex items-center justify-center w-5 h-5 rounded-full'>
                            <i className='block w-[10px] h-[10px] rounded-full bg-primary-max'></i>
                          </span>
                        }
                      </div>
                    </div>
                  )}
                  </RadioGroup.Option>
                </RadioGroup>
                <div className="bg-primary-max rounded-[4px] w-10 h-10 flex justify-center items-center">
                  {project?.imageIconUrl
                    ? (
                        <Image
                          src={project?.imageIconUrl}
                          alt={'Logo'}
                          width={40}
                          height={40}
                          className="w-8 h-8 rounded-[4px] z-20"
                          unoptimized={true}
                        />
                      )
                    : (
                        <p
                          className={cn(
                            'font-bold text-base text-white text-center',
                          )}
                        >
                          {project.name[0]}
                        </p>
                      )}
                </div>
                <div>
                  <p className='text-sm font-bold text-heading'>{project.name}</p>
                </div>
              </div>
            </button>
          </li>
          )
        })}
      </ul>

      <Modal.Footer>
          <Button
            disabled={(() => {
              if (isError) return true

              return projectName ? false : !selectedProject
            })()}
            className="min-w-[169px]"
            onClick={handleClick}
            data-cy="import-funnel"
          >
            {t('import')}
          </Button>
          <Button className="min-w-[168px]" variant='outlined' onClick={handleClose}>
          {t('cancel')}
          </Button>
        </Modal.Footer>
    </>
  )
}
