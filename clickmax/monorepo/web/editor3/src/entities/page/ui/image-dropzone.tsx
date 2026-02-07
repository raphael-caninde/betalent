import NiceModal from '@ebay/nice-modal-react'
import type { Accept } from 'react-dropzone'
import { useDropzone } from 'react-dropzone'
import { cn } from '@/shared/lib/classnames'
import type { ClosePayload, ConfirmationModalProps } from '@/shared/ui/confirmation-modal'
import { ConfirmationModal } from '@/shared/ui/confirmation-modal'
import { CloudUpload, DeleteCircle } from '@/shared/ui/icons'

interface PageImageDropzoneProps {
  onDrop: (acceptedFiles: File[]) => void
  src: string | null | undefined
  shape?: 'circular' | 'rounded-rectangle'
  accept: Accept
  onRemove: () => Promise<void>
  /**
   * max file size in MB
   */
  maxSize?: number
}

export function PageImageDropzone({
  onDrop,
  src,
  shape = 'circular',
  accept,
  onRemove,
  maxSize,
}: PageImageDropzoneProps) {
  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    accept,
    maxFiles: 1,
  })

  const isRoundedRectangle = shape === 'rounded-rectangle'

  return (
    <div
      className={cn(
        'group relative flex min-h-[140px] min-w-[140px] cursor-pointer flex-col items-center justify-center gap-2 rounded-full',
        { 'border border-gray-400 border-dashed bg-white': !src },
        {
          'min-h-[200px] min-w-[340px] rounded-3xl': isRoundedRectangle,
        },
      )}
      {...getRootProps()}
    >
      <input className="sr-only" {...getInputProps()} />

      {src ? (
        <>
          <button
            className="absolute top-2 right-2 z-10 hidden group-hover:block"
            type="button"
            onClick={(e) => {
              e.stopPropagation()

              void (async () => {
                const modalProps: ConfirmationModalProps = {
                  cancelText: 'Cancelar',
                  confirmText: 'Remover',
                  title: 'Tem certeza que deseja remover a imagem?',
                }

                const payload: ClosePayload = await NiceModal.show(ConfirmationModal, modalProps)

                if (!payload.confirm) {
                  payload.remove()

                  return
                }

                await onRemove()

                payload.remove()
              })()
            }}
          >
            <DeleteCircle width={24} height={24} />
          </button>

          <img
            src={src}
            alt="Favicon"
            className={cn('absolute inset-0 h-[140px] w-[140px] rounded-full object-cover', {
              'min-h-[200px] min-w-[340px] rounded-3xl': isRoundedRectangle,
            })}
          />
        </>
      ) : (
        <>
          <CloudUpload className="stroke-gray-600" />
          <p className="max-w-[90px] text-center font-semibold text-gray-500 text-xs">
            UPLOAD <br />
            Selecione ou arraste aqui
          </p>
          {maxSize && <p>Tamanho máximo de {maxSize}MB</p>}
        </>
      )}
    </div>
  )
}
