import { Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import FileDrop from '@/components/molecules/file-drop'
import { useSheet } from '@/hook/use-sheet'
import { useChangeAvatarMutation } from '@/services/user/use-user-mutations'
import { queryClient } from '@/shared/api/query-client'
import { appToast } from '@/shared/ui/toast'

export const EditImageProfileModal = NiceModal.create(() => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('Profile.Modal', {
    returnObjects: true,
  })

  const { mutate: changeAvatar, isPending } = useChangeAvatarMutation()

  const handleChangeFile = (files: File[]) => {
    const file = files[0]

    if (!file) return
    if (file.size > 800 * 1024) {
      return appToast.error({
        title: t.changeFileTitle,
        description: t.changeFileSubtitle,
      })
    }

    changeAvatar(
      { mimetype: file.type },
      {
        onSuccess: () => {
          void queryClient.invalidateQueries({ queryKey: ['get-profile'] })
          close()
          appToast.success({
            title: 't.Toast.title',
            description: 't.Toast.description',
          })
        },
      },
    )

    return
  }

  return (
    <Modal.Root open={visible}>
      <Modal.Portal>
        <Modal.Overlay onClick={close} />
        <Modal.Content className="w-full min-w-[258px] max-w-[258px] p-0">
          <FileDrop
            disabled={!!isPending}
            fileDropConfig={{
              onDrop: handleChangeFile,
              accept: { 'image/*': ['.png', '.jpg'] },
            }}
            className="flex w-full flex-1 cursor-pointer flex-col items-center justify-center gap-4 rounded-lg bg-[#F5F7F9] p-6 text-center text-gray-900 leading-4 shadow-sm focus:ring-primary-900 focus:ring-inset"
          >
            <div className="relative m-auto flex h-[100px] w-[100px] items-center justify-center overflow-hidden rounded-full border border-primary-900 border-dashed">
              <Icons.Upload size={24} width={24} className="stroke-black-base" />
            </div>
            <p className="pt-4 pb-1 font-semibold text-xl">{t.title}</p>
            <p className="font-semibold text-primary-800 text-xl">{t.subtitle}</p>
          </FileDrop>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
