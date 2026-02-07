'use client'

import { Modal, Button, Icons, Input, Label } from '@clickmax/ui'
import { useRouter } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'

import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { globalActions, globalStore } from '@/store'
import { removeWhitespaces } from '@/utils/formats'
import { modalActions } from '@/store/ducks/modal'
import { ErrorText } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { Modals } from '@/constants'
import { useErrors } from '@/hooks'

export default function DeleteModal () {
  const router = useRouter()
  const t = useTranslations('Pages.Delete')
  const [name, setName] = useState('')
  const [isExcludable, setIsExcludable] = useState(false)
  const [errors, setErrors] = useState('')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    page: { remove, show },
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
    setErrors('')
  }

  useEffect(() => {
    if (info) {
      globalActions.page.show({
        projectSlug: info.projectSlug,
        pageSlug: info.pageSlug,
      })
    }

    return () => globalActions.page.resetShow()
  }, [id])

  useEffect(() => {
    setIsExcludable(show?.data?.canDelete)
  }, [show.data])

  const deletePage = async () => {
    if (isExcludable) {
      const { isSuccess, error } = await globalActions.page.delete({
        projectSlug: info.projectSlug,
        pageSlug: info.pageSlug,
      })
      if (isSuccess) {
        triggerGTagEvent('click', {
          event_label: 'CTA delete',
          event_category: 'pages',
        })
        globalActions.toast.open({
          title: t('Toast.title'),
          description: t('Toast.description'),
          type: 'success',
        })
        handleClose()
        router.push(`/projects/${info.projectSlug}/pages`)
        return
      }
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
      return
    }
    setErrors(t('errorDelete'))
  }

  return (
    <Modal.Root open={id === Modals.DELETE_PAGE} onOpenChange={handleClose}>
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
                '{removeWhitespaces(info?.name)}'
              </span>{' '}
              {t('title2')}
              </Label>
            </Modal.Description>
            <Input.Field
              id="name"
              className="mt-4"
              placeholder={t('inputPlaceholder')}
              onChange={e => setName(e.target.value)}
            />
            {!isExcludable && errors && <ErrorText>{errors}</ErrorText>}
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
                  'hover:bg-gray-100': removeWhitespaces(name) !== removeWhitespaces(info?.name) || remove.isLoading
                })}
                colorScheme='red'
                disabled={removeWhitespaces(name) !== removeWhitespaces(info?.name) || remove.isLoading}
                onClick={deletePage}
                isLoading={remove.isLoading}
              >
                {t('delete')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
