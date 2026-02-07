import { useTranslation } from 'react-i18next'
import { allowedMimeTypes, maxSize } from '@/constants/broadcast-upload'
import { useUploadFileMutation } from '@/services/crm/use-crm-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { whatsAppEditorActions } from '@/store/ducks/whatsApp-editor'
import FileDrop from '../file-drop'

export type EditorType = 'audio' | 'file' | 'image' | 'video' | 'text'

interface EditorSelectorProps {
  icon: JSX.Element
  label: string
  externalClassname?: string
  type: EditorType
}

function EditorSelector({ icon, label, externalClassname, type }: EditorSelectorProps) {
  const { t: translation } = useTranslation()
  const t = translation('CreateWhatsApp.Body', { returnObjects: true })
  const crmUpload = useUploadFileMutation()

  const acceptedTypes =
    type !== 'text' ? (allowedMimeTypes[type]?.map((mime) => `.${mime.split('/')[1]}`) ?? []) : []

  const uploadMessageItem = async (type: EditorSelectorProps['type'], files: FileList) => {
    const file = files[0]

    if (!file) {
      appToast.error({
        title: 'Error',
        description: 'Erro inesperado com o arquivo',
      })
    }

    const isValidFile = type !== 'text' ? allowedMimeTypes[type]?.includes(file!.type) : true
    const isWithinSizeLimit = file!.size <= (type !== 'text' ? maxSize[type] : 0)

    if (!isValidFile && type !== 'file') {
      appToast.error({ title: t.ToastType.title, description: t.ToastType.description })
      return
    }

    if (!isWithinSizeLimit) {
      appToast.error({ title: t.ToastSize.title, description: t.ToastSize.description })
      return
    }

    try {
      const response = await crmUpload.mutateAsync({ file: file! })
      whatsAppEditorActions.create(type, response.url, response)
      appToast.success({
        title: t.ToastUpload.title,
        description: t.ToastUpload.description,
      })
    } catch (error: any) {
      appToast.error({
        title: 'Erro',
        description: error.message,
      })
    }
  }

  if (type === 'text' || type === 'audio') {
    return (
      <button
        type="button"
        onClick={() => whatsAppEditorActions.create(type)}
        className={cn(
          'flex max-h-[60px] min-h-[60px] w-full cursor-pointer flex-col items-center justify-between rounded-lg border border-gray-300 py-3',
          externalClassname,
        )}
      >
        {icon}
        <span className="-tracking-[0.18px] font-semibold text-[9px] text-black-base capitalize leading-[120%]">
          {label}
        </span>
      </button>
    )
  }

  return (
    <FileDrop
      fileDropConfig={{
        onDrop: (files) => uploadMessageItem(type, files as unknown as FileList),
        accept: { [`${type}/*`]: acceptedTypes },
      }}
    >
      <button
        type="button"
        className={cn(
          'flex max-h-[60px] min-h-[60px] w-full cursor-pointer flex-col items-center justify-between rounded-lg border border-gray-300 py-3',
          externalClassname,
        )}
      >
        {icon}
        <span className="-tracking-[0.18px] font-semibold text-[9px] text-black-base capitalize leading-[120%]">
          {label}
        </span>
      </button>
    </FileDrop>
  )
}

export default EditorSelector
