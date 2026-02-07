import type { GetProduct2xxDeliverablesItemAllOfTwoAnyOf } from '@clickmax/admin-sdk'
import { Button } from '@clickmax/ui'
import { formatFileSize } from '@/shared/lib/format-file-size'
import { DownloadIcon } from '@/shared/ui/icons/download-icon'
import { FileIcon } from '@/shared/ui/icons/file-icon'

interface CardFileProps {
  deliverableFile: GetProduct2xxDeliverablesItemAllOfTwoAnyOf
}

export function CardFile({ deliverableFile }: CardFileProps) {
  return (
    <div className="flex w-full flex-col gap-6 rounded-lg border border-[#0000/8] bg-[#FFF] px-8 py-6 md:gap-3">
      <div className="flex w-full flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex w-full items-center gap-4">
          <FileIcon />

          <div>
            <h3 className="font-inter font-medium text-[#565C61] text-sm">
              {deliverableFile.title}
            </h3>
            <span className="font-inter text-[#565C61] text-xs">Arquivo</span>
          </div>
        </div>

        <a
          href={deliverableFile.url}
          target="_blank"
          rel="noreferrer"
          className="hidden w-full justify-end md:flex md:max-w-fit"
        >
          <Button
            colorScheme="black"
            size="small"
            className="flex h-8 max-w-full items-center justify-center gap-2 border-[#0000/8] font-inter font-medium text-xs md:max-w-fit"
          >
            Baixar
            <DownloadIcon />
          </Button>
        </a>
      </div>

      <div className="flex w-full flex-col gap-3 rounded-lg border border-[#F4F5F5] bg-[#FAFAFA] p-3">
        <div className="flex flex-col gap-0 font-inter text-[#565C61] text-[0.625rem] md:flex-row md:gap-1">
          <p className="font-bold md:font-normal">Tamanho:</p>
          <span>{formatFileSize(deliverableFile.size || '')}</span>
        </div>

        <div className="flex flex-col gap-0 font-inter text-[#565C61] text-[0.625rem] md:flex-row md:gap-1">
          <p className="font-bold md:font-normal">Formato:</p>
          <span>{deliverableFile.type?.split('/').pop()}</span>
        </div>
      </div>

      <a
        href={deliverableFile.url}
        target="_blank"
        rel="noreferrer"
        className="flex w-full justify-end md:hidden"
      >
        <Button
          colorScheme="black"
          size="small"
          className="flex h-8 max-w-full items-center justify-center gap-2 border-[#0000/8] font-inter font-medium text-xs md:max-w-fit"
        >
          Baixar
          <DownloadIcon />
        </Button>
      </a>
    </div>
  )
}
