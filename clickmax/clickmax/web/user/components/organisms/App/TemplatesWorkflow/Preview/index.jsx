'use client'

import { Icons } from '@/components/atoms'
import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Button } from '@clickmax/ui'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function Preview () {
  const { modal: { id } } = useSnapshot(globalStore)
  const t = useTranslations('TemplatesWorkflow.Modal')

  const { projectSlug } = useParams()

  function handleClose () {
    globalActions.modal.close()
  }

  return (
    <Modal open={id === Modals.TEMPLATES_WORKFLOW} onOpenChange={handleClose}>
      <Modal.Body className="sm:w-[80%] sm:max-w-[1155px] flex flex-col items-end relative">
        <div className='w-full flex justify-between'>
          <div className='w-full bg-white rounded-2xl p-6 flex items-center justify-center'>
            <img src='https://placehold.co/869x486' className='rounded-2xl' />
          </div>
          <div className='w-full max-w-[259px] p-6 flex flex-col gap-6'>
            <Icons.Telegram />
            <p>Funil de Boas-Vindas para Novos Usuários via Telegram</p>
            <div className='w-full flex flex-col gap-2'>
              <p className='text-xs font-semibold text-gray-600'>{t('goal')}</p>
              <p className='text-sm font-semibold text-black-base'>Engajar novos usuários imediatamente após a inscrição.</p>
            </div>
            <div className='w-full flex flex-col gap-2'>
              <p className='text-xs font-semibold text-gray-600'>{t('useCases')}</p>
              <p className='text-xs font-medium text-black-base'> Assim que um novo usuário se inscreve, enviar uma mensagem de boas-vindas via Telegram com informações essenciais e um bônus de boas-vindas para o primeiro depósito. Seguir com vídeos curtos ou mensagens explicativas sobre como começar a usar o site e quais jogos são recomendados para iniciantes.</p>
            </div>
          </div>
        </div>
        <Button asChild className='min-w-[166px]'>
          <Link href={`/projects/${projectSlug}/automations/templates/create`} className='text-center'>
            {t('select')}
          </Link>
        </Button>
      </Modal.Body>
    </Modal>
  )
}
