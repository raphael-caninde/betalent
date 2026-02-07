'use client'

import { FileDrop, Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { userActions, userStore } from '@/store/ducks/user'
import { Icons, Typography } from '@/components/atoms'
import { useTranslations } from 'next-intl'

export default function FileModal () {
  const t = useTranslations('Profile.Modal')

  const {
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const {
    changeAvatar: { loading },
  } = useSnapshot(userStore)

  const handleChangeFile = async (files) => {
    const file = files[0]
    if (file.size > 800 * 1024) {
      return globalActions.toast.open({ title: t('changeFileTitle'), description: t('changeFileSubtitle'), type: 'error' })
    }

    handleClose()
    await userActions.changeAvatar(info.userId, file)
  }

  return (
    <Modal open={id === Modals.EDIT_IMAGE} onOpenChange={handleClose}>
      <Modal.Body className="sm:max-w-[258px] !p-0 cursor-pointer">
        <FileDrop
          disabled={!!loading}
          fileDropConfig={{
            onDrop: handleChangeFile,
            accept: { 'image/*': ['.png', '.jpg'] },
          }}
          className="flex flex-col gap-4 items-center justify-center flex-1 bg-[#F5F7F9] rounded-lg text-gray-900 shadow-sm p-6 leading-4 focus:ring-inset focus:ring-primary-max text-center"
        >
          <div className="h-[100px] w-[100px] m-auto flex items-center justify-center rounded-full border overflow-hidden relative border-dashed border-primary-max">
            <Icons.Upload size={24} width={24} className="stroke-heading" />
          </div>
          <Typography.Subtitle className="pt-4 pb-1">
            {t('title')}
          </Typography.Subtitle>
          <Typography.Subtitle className="text-primary-max">
          {t('subtitle')}
          </Typography.Subtitle>
        </FileDrop>
      </Modal.Body>
    </Modal>
  )
}
