/* eslint-disable boundaries/element-types */
import NiceModal from '@ebay/nice-modal-react'
import { mdiClose } from '@mdi/js'
import Icon from '@mdi/react'
import { tv } from 'tailwind-variants'
import * as PropertyField from '@/entities/editor/ui/property-field'
import type { FileGalleryData } from '@/features/assets/files/ui'
import {
  AudioFile,
  CompactedFile,
  FileIcon,
  HtmlFile,
  ImageFile,
  VideoFile,
} from '@/shared/ui/icons'

const styles = tv({
  slots: {
    itemContainer: 'mb-5 flex w-full items-center gap-5 px-5',
    itemLabel: 'flex w-[134px] items-center text-xs font-semibold text-gray-900 ',
    clearButton: 'ml-2 hover:text-red-500',
    item: 'w-full flex-1',
  },
})()

const FileSelected = ({ name, type }: FileGalleryData) => {
  switch (type) {
    case 'image':
      return (
        <div className="flex items-center gap-4">
          <ImageFile />
          <p className="max-w-[237px] break-all font-manrope font-medium text-black-base text-sm leading-4">
            {name}
          </p>
        </div>
      )
    case 'video':
      return (
        <div className="flex items-center gap-4">
          <VideoFile />
          <p className="max-w-[237px] break-all font-manrope font-medium text-black-base text-sm leading-4">
            {name}
          </p>
        </div>
      )
    case 'file':
      return (
        <div className="flex items-center gap-4">
          <FileIcon />
          <p className="max-w-[237px] break-all font-manrope font-medium text-black-base text-sm leading-4">
            {name}
          </p>
        </div>
      )
    case 'audio':
      return (
        <div className="flex items-center gap-4">
          <AudioFile />
          <p className="max-w-[237px] break-all font-manrope font-medium text-black-base text-sm leading-4">
            {name}
          </p>
        </div>
      )
    case 'code':
      return (
        <div className="flex items-center gap-4">
          <HtmlFile />
          <p className="max-w-[237px] break-all font-manrope font-medium text-black-base text-sm leading-4">
            {name}
          </p>
        </div>
      )
    case 'zip':
      return (
        <div className="flex items-center gap-4">
          <CompactedFile />
          <p className="max-w-[237px] break-all font-manrope font-medium text-black-base text-sm leading-4">
            {name}
          </p>
        </div>
      )
    default:
      return (
        <div className="flex items-center gap-4">
          <FileIcon />
          <p className="max-w-[237px] break-all font-manrope font-medium text-black-base text-sm leading-4">
            {name}
          </p>
        </div>
      )
  }
}

export interface EditorAssetSelectProps {
  label: string
  canClear: boolean
  value: string
  handleReset: () => void
  onChange: (value: string) => void
}

export function EditorAssetSelect({
  canClear,
  value,
  onChange,
  handleReset,
}: EditorAssetSelectProps) {
  const selectedFile: FileGalleryData | 'none' = value !== 'none' ? JSON.parse(value) : 'none'

  const isFileSelected = selectedFile !== 'none' && selectedFile.name !== ''

  return (
    <>
      <div className={styles.itemContainer()}>
        <p className={styles.itemLabel()}>
          Upload{' '}
          {canClear && (
            <button className="ml-2 hover:text-red-500" onClick={handleReset}>
              <Icon path={mdiClose} size={0.7} />
            </button>
          )}
        </p>

        {isFileSelected ? (
          FileSelected(selectedFile)
        ) : (
          <div className={styles.item()}>
            <PropertyField.UploadImage
              onClick={() => {
                void (async () => {
                  const data: FileGalleryData | undefined = await NiceModal.show('assets-gallery')

                  if (!data) return

                  const stringData = JSON.stringify({
                    src: data.src,
                    alt: data.alt,
                    name: data.name,
                    type: data.type,
                  })

                  onChange(stringData)
                })()
              }}
            >
              Adicionar arquivo
            </PropertyField.UploadImage>
          </div>
        )}
      </div>

      {!isFileSelected && (
        <div className={styles.itemContainer()}>
          <p className={styles.itemLabel()}>
            URL do arquivo
            {canClear && (
              <button className="ml-2 hover:text-red-500" onClick={handleReset}>
                <Icon path={mdiClose} size={0.7} />
              </button>
            )}
          </p>

          <div className={styles.item()}>
            <PropertyField.UrlInput
              value={selectedFile === 'none' ? '' : selectedFile.src}
              onChange={(valueUrl) => {
                if (valueUrl === '') {
                  onChange('none')
                  return
                }

                if (selectedFile !== 'none' && selectedFile?.src === valueUrl) {
                  const stringData = JSON.stringify({
                    src: selectedFile.src,
                    alt: selectedFile.alt,
                    name: selectedFile.name,
                    type: selectedFile.type,
                  })
                  onChange(stringData)
                  return
                }

                const stringData = JSON.stringify({
                  src: valueUrl,
                  alt: '',
                  name: '',
                  type: '',
                })
                onChange(stringData)
              }}
            />
          </div>
        </div>
      )}
    </>
  )
}
