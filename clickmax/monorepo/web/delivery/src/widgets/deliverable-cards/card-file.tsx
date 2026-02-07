import type { GetDeliverablesByTransaction2xxDeliverablesItemAnyOf } from '@clickmax/temis-sdk'
import { Button } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { DownloadIcon } from '@/shared/ui/icons/download-icon'
import { FileIcon } from '@/shared/ui/icons/file-icon'

interface CardFileProps {
  deliverableFile: GetDeliverablesByTransaction2xxDeliverablesItemAnyOf
}

export function CardFile({ deliverableFile }: CardFileProps) {
  const { t: translations } = useTranslation()
  const t = translations('productDetails', { returnObjects: true })

  return (
    <div className="flex w-full flex-col gap-6 rounded-lg border border-[#0000/8] bg-[#FFF] px-8 py-6 md:gap-3">
      <div className="flex w-full flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex w-full items-center gap-4">
          <FileIcon />

          <div>
            <h3 className="font-inter font-medium text-[#565C61] text-sm">
              {deliverableFile.title}
            </h3>
            <span className="font-inter text-[#565C61] text-xs">
              {translations(`productDetails.deliverable.types.${deliverableFile.category}`)}
            </span>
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
            {t.buttonDownload}
            <DownloadIcon />
          </Button>
        </a>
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
          {t.buttonDownload}
          <DownloadIcon />
        </Button>
      </a>
    </div>
  )
}
