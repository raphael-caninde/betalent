'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Checkbox } from '@/components/atoms'
import { useState } from 'react'
import { globalActions, globalStore } from '@/store'
import { removeWhitespaces } from '@/utils/formats'
import { useErrors } from '@/hooks'
import { Modal, Button, Icons, Input, Label } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { useRouter } from 'next/navigation'

export default function DeleteModal () {
  const t = useTranslations('Project.Delete')
  const [name, setName] = useState('')
  const router = useRouter()
  const [acceptTerms, setAcceptTerms] = useState(false)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { project, modal } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const deleteProject = async () => {
    const { isSuccess, error } = await globalActions.project.delete({ projectSlug: modal.info.slug, projectName: modal.info?.name })
    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success'
      })
      handleClose()

      router.push('/projects')
      return
    }
    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }
  if (project.show.data?.isConfigActive && !project.show.data?.isImported) {
    return (
      <Modal.Root open={modal.id === Modals.DELETE_PROJECT} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay />
          <Modal.Content className='gap-6 w-full max-w-[512px]'>
            <img src='/images/affiliates/alert.png' className='min-w-[200px]' />
            <Modal.Title>{t('AlertModal.title')}</Modal.Title>
            <Modal.Description className='max-w-[352px] text-sm font-medium text-gray-500'>{t('AlertModal.description')}</Modal.Description>
            <div className='w-full flex justify-center gap-4'>
              <Checkbox
                checked={acceptTerms}
                onCheckedChange={checked =>
                  setAcceptTerms(checked)
                }
              />
              <p className='text-xs font-medium text-black-base max-w-[252px]'>{t('AlertModal.terms')}</p>
            </div>
            <div className='mt-8 flex justify-between gap-4'>
              <Modal.Cancel>
                <Button
                  onClick={handleClose}
                  className='min-w-[220px]'
                  size='large'
                  variant='outlined'
                >
                  {t('AlertModal.cancel')}
                </Button>
              </Modal.Cancel>
              <Modal.Action>
                <Button
                  size='large'
                  className='min-w-[220px]'
                  colorScheme='red'
                  disabled={!acceptTerms}
                  isLoading={project.remove.isLoading}
                  onClick={deleteProject}
                >
                  {t('AlertModal.delete')}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  }

  return (
    <Modal.Root open={modal.id === Modals.DELETE_PROJECT} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.Dump />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description>{t('subtitle')}</Modal.Description>
          <div className="w-full mt-8">
            <Modal.Description asChild>
              <Label htmlFor="name">
                {t('title1')}{' '}
                <span className="font-bold text-sm leading-5 whitespace-pre-wrap break-words">
                  '{removeWhitespaces(modal.info?.name)}'
                </span>
                {' '}{t('title2')}
              </Label>
            </Modal.Description>
            <Input.Field
              id="name"
              className="mt-4"
              placeholder={t('inputPlaceholder')}
              onChange={e => setName(e.target.value)}
              data-cy="delete-project-input"
            />
          </div>
          <div className='mt-8 flex justify-between gap-4'>
            <Modal.Cancel>
              <Button
                onClick={handleClose}
                className='w-full min-w-[160px] max-w-[160px]'
                size='large'
                variant='outlined'
              >
                {t('cancel')}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size='large'
                className={cn('w-full min-w-[160px] max-w-[160px]', {
                  'hover:bg-gray-100': removeWhitespaces(name) !== removeWhitespaces(modal.info?.name) || project.remove.isLoading
                })}
                colorScheme='red'
                disabled={removeWhitespaces(name) !== removeWhitespaces(modal.info?.name) || project.remove.isLoading}
                isLoading={project.remove.isLoading}
                onClick={deleteProject}
                data-cy="delete-project-button">
                {t('delete')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
