import type { GetDeliverablesByTransaction2xxDeliverablesItemAnyOfSix } from '@clickmax/temis-sdk'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'
import { useTranslation } from 'react-i18next'
import { Calendar } from '@/shared/ui/icons/calendar'

interface CardEventProps {
  deliverableEvent: GetDeliverablesByTransaction2xxDeliverablesItemAnyOfSix
}

export function CardEvent({ deliverableEvent }: CardEventProps) {
  const { t: translations } = useTranslation()
  const t = translations('productDetails.deliverable.cardCalendar', { returnObjects: true })

  const start = new Date(
    `${deliverableEvent.event?.startDate.split('T')[0]}T${deliverableEvent.event?.startTime}:00`,
  )

  const end = new Date(
    `${deliverableEvent.event?.endDate.split('T')[0]}T${deliverableEvent.event?.endTime}:00`,
  )

  const formattedDate = translations('productDetails.deliverable.cardCalendar.eventDateFormatted', {
    day: format(start, 'd'),
    month: format(start, 'MMMM', { locale: ptBR }),
    startTime: format(start, "HH'h'mm", { locale: ptBR }),
    endTime: format(end, "HH'h'mm", { locale: ptBR }),
  })

  return (
    <div className="flex w-full flex-col gap-6 rounded-lg border border-[#0000/8] bg-[#FFF] px-8 py-6 md:gap-3">
      <div className="flex w-full flex-col items-center justify-between gap-6 md:flex-row">
        <div className="flex w-full items-center gap-4">
          <Calendar />

          <div>
            <span className="font-inter text-[#565C61] text-xs">
              {translations(`productDetails.deliverable.types.${deliverableEvent.category}`)}
            </span>
          </div>
        </div>
        <div className="hidden md:block">
          <add-to-calendar-button
            name="Evento"
            startDate={
              deliverableEvent?.event?.startDate
                ? format(deliverableEvent.event.startDate, 'yyyy-MM-dd')
                : format(new Date(), 'yyyy-MM-dd')
            }
            endDate={
              deliverableEvent?.event?.endDate
                ? format(deliverableEvent.event.endDate, 'yyyy-MM-dd')
                : ''
            }
            startTime={deliverableEvent.event?.startTime}
            endTime={deliverableEvent.event?.endTime}
            label={t.buttonAddCalendar}
            options="'Apple','Google','iCal','Outlook.com','Microsoft 365','Microsoft Teams','Yahoo'"
            lightMode="dark"
            buttonStyle="round"
            listStyle="overlay"
            hideIconButton
            hideBackground
            hideCheckmark
            hideBranding
          />
        </div>
      </div>

      <div className="flex w-full flex-col gap-3 rounded-lg border border-[#F4F5F5] bg-[#FAFAFA] p-3">
        <div className="flex flex-col gap-0 font-inter text-[#565C61] text-[0.625rem] md:flex-row md:gap-1">
          <p className="font-bold md:font-normal">{t.details.eventDate}</p>
          <span>{formattedDate}</span>
        </div>

        <div className="flex flex-col gap-0 font-inter text-[#565C61] text-[0.625rem] md:flex-row md:gap-1">
          <p className="font-bold md:font-normal">{t.details.url}</p>
          <a href={`mailto:${deliverableEvent.url}`} className="text-[#03A0F0]">
            {deliverableEvent.url}
          </a>
        </div>
      </div>

      <div className="flex w-full md:hidden">
        <add-to-calendar-button
          name="Evento"
          startDate={
            deliverableEvent?.event?.startDate
              ? format(deliverableEvent.event.startDate, 'yyyy-MM-dd')
              : format(new Date(), 'yyyy-MM-dd')
          }
          endDate={
            deliverableEvent?.event?.endDate
              ? format(deliverableEvent.event.endDate, 'yyyy-MM-dd')
              : ''
          }
          startTime={deliverableEvent.event?.startTime}
          endTime={deliverableEvent.event?.endTime}
          label={t.buttonAddCalendar}
          options="'Apple','Google','iCal','Outlook.com','Microsoft 365','Microsoft Teams','Yahoo'"
          lightMode="dark"
          buttonStyle="round"
          listStyle="overlay"
          hideIconButton
          hideBackground
          hideCheckmark
          hideBranding
        />
      </div>
    </div>
  )
}
