import type { GetDeliverablesByTransaction2xxDeliverablesItemAnyOfNine } from '@clickmax/temis-sdk'
import { Button } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight } from '@/shared/ui/icons/arrow-up-right'
import { VideoIcon } from '@/shared/ui/icons/video'

export interface CardFileMembershipProps {
  deliverableMembership: GetDeliverablesByTransaction2xxDeliverablesItemAnyOfNine
}

export function CardMembership({ deliverableMembership }: CardFileMembershipProps) {
  const { t: translations } = useTranslation()
  const t = translations('productDetails', { returnObjects: true })

  return (
    <div className="flex w-full flex-col gap-6 rounded-lg border border-[#0000/8] bg-[#FFF] px-8 py-6 md:gap-3">
      <div className="flex w-full flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex w-full items-center gap-4">
          <VideoIcon />

          <div>
            <span className="font-inter text-[#565C61] text-xs">
              {translations(`productDetails.deliverable.types.${deliverableMembership.category}`)}
            </span>
          </div>
        </div>

        <a
          href={deliverableMembership.link}
          target="_blank"
          rel="noreferrer"
          className="hidden w-full justify-end md:flex md:max-w-fit"
        >
          <Button
            colorScheme="black"
            size="small"
            className="flex h-8 max-w-full items-center justify-center gap-2 border-[#0000/8] font-inter font-medium text-xs md:max-w-fit"
          >
            {t.buttonAccess}
            <ArrowUpRight />
          </Button>
        </a>
      </div>

      <a
        href={deliverableMembership.link}
        target="_blank"
        rel="noreferrer"
        className="flex w-full justify-end md:hidden"
      >
        <Button
          colorScheme="black"
          size="small"
          className="flex h-8 max-w-full items-center justify-center gap-2 border-[#0000/8] font-inter font-medium text-xs md:max-w-fit"
        >
          {t.buttonAccess}
          <ArrowUpRight />
        </Button>
      </a>
    </div>
  )
}
