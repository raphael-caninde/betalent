import type { GetProduct2xxDeliverablesItemAllOfTwoAnyOfSix } from '@clickmax/admin-sdk'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { Calendar } from '@/shared/ui/icons/calendar'

interface CardEventProps {
  deliverableEvent: GetProduct2xxDeliverablesItemAllOfTwoAnyOfSix
}

export function CardEvent({ deliverableEvent }: CardEventProps) {
  const start = new Date(
    `${deliverableEvent.event?.startDate.split('T')[0]}T${deliverableEvent.event?.startTime}:00`,
  )

  const end = new Date(
    `${deliverableEvent.event?.endDate.split('T')[0]}T${deliverableEvent.event?.endTime}:00`,
  )

  const formattedDate = `${format(start, "d 'de' MMMM", { locale: ptBR })}, de ${format(
    start,
    "HH'h'mm",
    { locale: ptBR },
  )} às ${format(end, "HH'h'mm", { locale: ptBR })}`

  return (
    <div className="flex w-full flex-col gap-6 rounded-lg border border-[#0000/8] bg-[#FFF] px-8 py-6 md:gap-3">
      <div className="flex w-full flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex w-full items-center gap-4">
          <Calendar />

          <div>
            <span className="font-inter text-[#565C61] text-xs">Evento</span>
          </div>
        </div>
      </div>

      <div className="flex w-full flex-col gap-3 rounded-lg border border-[#F4F5F5] bg-[#FAFAFA] p-3">
        <div className="flex flex-col gap-0 font-inter text-[#565C61] text-[0.625rem] md:flex-row md:gap-1">
          <p className="font-bold md:font-normal">Data do Evento:</p>
          <span>{formattedDate}</span>
        </div>

        <div className="flex flex-col gap-0 font-inter text-[#565C61] text-[0.625rem] md:flex-row md:gap-1">
          <p className="font-bold md:font-normal">URL de Transmissão:</p>
          <a href={`mailto:${deliverableEvent.url}`} className="text-[#03A0F0]">
            {deliverableEvent.url}
          </a>
        </div>
      </div>
    </div>
  )
}
