import type { GetProduct2xxDeliverablesItemAllOfTwoAnyOfOnetwo } from '@clickmax/admin-sdk'
import { Button, Icons } from '@clickmax/ui'
import useCopyToClipboard from '@/shared/lib/use-copy-to-clipboard'
import { ArrowUpRight } from '@/shared/ui/icons/arrow-up-right'
import { VideoIcon } from '@/shared/ui/icons/video'
import Tooltip from '../tooltip'

export interface CardFileMembershipProps {
  deliverableMembership: GetProduct2xxDeliverablesItemAllOfTwoAnyOfOnetwo
}

export function CardMembership({ deliverableMembership }: CardFileMembershipProps) {
  const { openTooltip, handleTooltipCopy } = useCopyToClipboard()

  return (
    <div className="flex w-full flex-col gap-6 rounded-lg border border-[#0000/8] bg-[#FFF] px-8 py-6 md:gap-3">
      <div className="flex w-full flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex w-full items-center gap-4">
          <VideoIcon />

          <div>
            <span className="font-inter text-[#565C61] text-xs">Área de Membros</span>
          </div>
        </div>

        <a
          href={deliverableMembership.membership?.adminAccess.link}
          target="_blank"
          rel="noreferrer"
          className="hidden w-full justify-end md:flex md:max-w-fit"
        >
          <Button
            colorScheme="black"
            size="small"
            className="flex h-8 max-w-full items-center justify-center gap-2 border-[#0000/8] font-inter font-medium text-xs md:max-w-fit"
          >
            Acessar
            <ArrowUpRight />
          </Button>
        </a>
      </div>

      <div className="flex w-full flex-col gap-3 rounded-lg border border-[#F4F5F5] bg-[#FAFAFA] p-3">
        <div className="flex flex-col gap-0 font-inter text-[#565C61] text-[0.625rem] md:flex-row md:gap-1">
          <p className="font-bold md:font-normal">Email:</p>
          <span>{deliverableMembership.membership?.adminAccess.email}</span>
        </div>

        <div className="flex flex-col gap-1 font-inter text-[#565C61] text-[0.625rem] md:flex-row md:gap-1">
          <p className="font-bold md:font-normal">Senha</p>
          <Tooltip message="Copiado" side="bottom" open={openTooltip[0]!}>
            <Icons.Copy
              className="cursor-pointer stroke-primary-500"
              onClick={() =>
                handleTooltipCopy(deliverableMembership.membership?.adminAccess.password || '', 0)
              }
            />
          </Tooltip>
        </div>

        <div className="flex flex-col gap-0 font-inter text-[#565C61] text-[0.625rem] md:flex-row md:gap-1">
          <p className="font-bold md:font-normal">Link:</p>
          <a
            href={`mailto:${deliverableMembership.membership?.adminAccess.link}`}
            className="text-[#03A0F0]"
          >
            {deliverableMembership.membership?.adminAccess.link}
          </a>
        </div>
      </div>

      <a
        href={deliverableMembership.membership?.adminAccess.link}
        target="_blank"
        rel="noreferrer"
        className="flex w-full justify-end md:hidden"
      >
        <Button
          colorScheme="black"
          size="small"
          className="flex h-8 max-w-full items-center justify-center gap-2 border-[#0000/8] font-inter font-medium text-xs md:max-w-fit"
        >
          Acessar
          <ArrowUpRight />
        </Button>
      </a>
    </div>
  )
}
