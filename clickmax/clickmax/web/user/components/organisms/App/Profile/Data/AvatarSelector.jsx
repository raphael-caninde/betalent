'use client'

import { Avatar, Icons } from '@/components/atoms'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { userStore } from '@/store/ducks/user'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import DeleteModal from '../DeleteModal'
import FileModal from '../FileModal'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { Button } from '@clickmax/ui'

export default function AvatarSelector ({
  defaultAvatar = '',
  userId,
  fallback = '',
}) {
  const t = useTranslations('Profile.PersonalData')
  const {
    changeAvatar: { data },
  } = useSnapshot(userStore)
  const previewData = data || defaultAvatar

  return (
    <>
      <div className='w-full flex justify-between items-center'>
        <div>
          <Avatar
            src={previewData}
            delayMs={600}
            fallback={fallback}
            className='w-[80px] h-[80px] min-w-full min-h-full'
          />
        </div>
        <Button
          className='h-12 min-w-[338px] text-black-base border border-gray-400 text-sm bg-white gap-2 flex justify-center items-center'
          type='button'
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'CTA de incluir o crop da imagem do perfil do usuário',
              event_category: 'profile',
            })
            modalActions.open({ id: Modals.EDIT_IMAGE, info: { userId } })
          }
          }
          data-cy='edit-file'
          >
            <Icons.UploadIcon className='stroke-primary-800' />
            <span>{t('addImageCTA')}</span>
        </Button>
        <FileModal />
        <DeleteModal />
      </div>
      <div className='w-full h-px border-t border-gray-400 mt-8' />
    </>
  )
}
