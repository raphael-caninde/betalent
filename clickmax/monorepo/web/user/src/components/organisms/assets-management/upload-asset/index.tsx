import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import FileDrop from '@/components/molecules/file-drop'
import useRouterHook from '@/hook/use-router'
import {
  useCreateUploadAssetMutation,
  useUploadAssetMutation,
} from '@/services/editor/use-editor-mutation'
import { useSignedUrlMutation } from '@/services/products/use-products-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { getMetaType } from '@/utils/check-mime-type'

interface UploadAssetProps {
  viewList: boolean
  selectedFolderId?: string
  projectId: string
  className?: string
}

export default function UploadAsset({
  viewList,
  selectedFolderId,
  projectId,
  className,
}: UploadAssetProps) {
  const { t: translations } = useTranslation()
  const t = translations('ProjectSetting.Assets', {
    returnObjects: true,
  })
  const { folderId } = useRouterHook()

  const { mutateAsync: uploadAsset } = useUploadAssetMutation()
  const { mutateAsync: createUploadAsset } = useCreateUploadAssetMutation()
  const { mutateAsync: signedUrl } = useSignedUrlMutation()

  const handleChangeFile = async (files: File[]) => {
    const file = files[0]

    if (!file) return

    if (file.size > 5000000) {
      appToast.error({
        title: 'Error',
        description: t.Upload.uploadErrorSize,
      })
      return
    }

    const fileType = getMetaType(file.type)

    await uploadAsset(file.type, {
      onSuccess(res) {
        void signedUrl(
          {
            signedUrl: res.signedUrl,
            payload: {
              method: 'PUT',
              body: file,
            },
          },
          {
            onSuccess: () => {
              void createUploadAsset(
                {
                  projectId,
                  type: fileType,
                  path: res.finalUrl,
                  name: file.name,
                  size: file.size,
                  ...(folderId && { folderId }),
                  ...(selectedFolderId && { folderId: selectedFolderId }),
                },
                {
                  onSuccess: () => {
                    appToast.success({
                      title: t.Upload.uploadTitle,
                      description: t.Upload.uploadSuccess,
                    })
                  },
                },
              )
            },
          },
        )
      },
    })
  }

  return (
    <>
      {viewList ? (
        <FileDrop
          fileDropConfig={{
            onDrop: (files) => {
              void handleChangeFile(files)
            },
          }}
          className={cn(
            'group flex h-[94px] w-full items-center justify-center rounded-2xl border border-gray-400 border-dashed bg-[#F8F9FA] hover:border-4 hover:border-gray-200 hover:border-solid hover:bg-[#F0F2F8] hover:bg-opacity-40',
            className,
          )}
        >
          <div className="flex flex-col items-center justify-center text-center">
            <Icons.UploadIcon
              stroke="#7A8696"
              className="opacity-40 group-hover:opacity-100"
              width={27}
              height={24}
            />
            <p className="-tracking-[0.06px] flex text-center text-gray-400 text-xs leading-[120%] group-hover:text-gray-500">
              {t.Upload.title}
            </p>
          </div>
        </FileDrop>
      ) : (
        <FileDrop
          fileDropConfig={{
            onDrop: (files) => {
              void handleChangeFile(files)
            },
          }}
          className={cn(
            'group flex h-[344px] w-full min-w-[304px] max-w-[304px] flex-col items-center justify-center gap-4 rounded-2xl border border-gray-400 border-dashed bg-[#F8F9FA] p-4 text-center hover:border-4 hover:border-gray-200 hover:border-solid hover:bg-[#F0F2F8] hover:bg-opacity-40',
            className,
          )}
        >
          <div className="flex flex-col items-center justify-center text-center">
            <Icons.UploadIcon
              stroke="#7A8696"
              className="opacity-40 group-hover:opacity-100"
              width={44}
              height={40}
            />
            <p className="-tracking-[0.06px] flex max-w-[126px] text-center text-gray-400 text-xs leading-[120%] group-hover:text-gray-500">
              {t.Upload.title}
            </p>
          </div>
        </FileDrop>
      )}
    </>
  )
}
