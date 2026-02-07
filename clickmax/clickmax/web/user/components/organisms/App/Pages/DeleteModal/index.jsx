'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { ErrorText, Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useEffect, useState } from 'react'
import { removeWhitespaces } from '@/utils/formats'
import { useErrors } from '@/hooks'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { Modal, Button, Icons, Input, Label } from '@clickmax/ui'
import { cn } from '@/utils/classnames'

export default function DeleteModal () {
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
        return
      }
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
      return
    }
    setErrors('A página não pode ser excluída. Remova os funis que estão conectados a ela e tente novamente.')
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
              <Button
                size='large'
                className={cn('w-full min-w-[160px] max-w-[160px]', {
                  'hover:bg-gray-100': removeWhitespaces(name) !== removeWhitespaces(info?.name) || remove.isLoading
                })}
                colorScheme='red'
                disabled={removeWhitespaces(name) !== removeWhitespaces(info?.name) || remove.isLoading}
                onClick={deletePage}>
                {remove.isLoading ? <Spinner className="w-5 h-5" /> : t('delete')}
              </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
