'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Modal } from '@/components/molecules'
import { userActions } from '@/store/ducks/user'

export default function FunnelBuilderTrainingModal () {
  const t = useTranslations('Welcome.FunnelBuilderTrainingModal')

  const { modal, user: { profile } } = useSnapshot(globalStore)

  const handleClose = async () => {
    await userActions.updateProfile(profile.userId, { ...profile, name: `${profile.firstName} ${profile.lastName}`, configs: { ...profile?.configs, isViewModalFunnelBuild: true } })
    globalActions.modal.close()
  }

  return (
    <Modal open={modal.id === Modals.FUNNEL_BUILDER_TRAINING} onOpenChange={handleClose}>
      <Modal.Body className='sm:max-w-[845px] sm:p-0 sm:rounded-2xl bg-[#0E0E12]'>
        <Modal.Content>
          <div className='w-full min-h-[364px] flex rounded-2xl'>
            <div className='w-full max-w-[347px] flex items-center bg-funnel-builder-training-modal rounded-l-2xl'>
              <img src="/images/welcome/funnel-builder-modal.png" alt="Formação FunnelBuilder" />
            </div>
            <div className='w-full rounded-r-2xl p-[34px] flex flex-col justify-between'>
              <p className='text-gray-300 font-semibold text-2xl max-w-[342px]'>{t('title')}</p>
              <div className='flex flex-col gap-4 max-w-[395px]'>
                <p className='text-base font-semibold text-gray-300'>{t('description')}</p>
                <p className='text-base font-semibold text-gray-500'>{t('text')}</p>
              </div>
            </div>
          </div>
        </Modal.Content>
      </Modal.Body>
    </Modal>
  )
}
