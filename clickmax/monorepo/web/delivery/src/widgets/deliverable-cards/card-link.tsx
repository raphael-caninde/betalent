import type { GetDeliverablesByTransaction2xxDeliverablesItemAnyOfThree } from '@clickmax/temis-sdk'
import { Button } from '@clickmax/ui'
import { useTranslation } from 'react-i18next'
import { ArrowUpRight } from '@/shared/ui/icons/arrow-up-right'
import { LinkIcon } from '@/shared/ui/icons/link-icon'

interface CardLinkProps {
  deliverableLink: GetDeliverablesByTransaction2xxDeliverablesItemAnyOfThree
}

export function CardLink({ deliverableLink }: CardLinkProps) {
  const { t: translations } = useTranslation()
  const t = translations('productDetails', { returnObjects: true })

  return (
    <>
      {deliverableLink.links.map((link) => (
        <div
          key={link.url}
          className="flex w-full flex-col gap-6 rounded-lg border border-[#0000/8] bg-[#FFF] px-8 py-6 md:gap-3"
        >
          <div className="flex w-full flex-col items-center justify-between gap-6 md:flex-row">
            <div className="flex w-full items-center gap-4">
              <LinkIcon />

              <div>
                <h3 className="font-inter font-medium text-[#565C61] text-sm">{link.title}</h3>
                <span className="font-inter text-[#565C61] text-xs">
                  {translations(`productDetails.deliverable.types.${deliverableLink.category}`)}
                </span>
              </div>
            </div>

            <a
              href={link.url}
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
            href={link.url}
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
      ))}
    </>
  )
}
