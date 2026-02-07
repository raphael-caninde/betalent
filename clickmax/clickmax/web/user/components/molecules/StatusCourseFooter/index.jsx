'use client'

import { isAfter } from 'date-fns'
import { Icons } from '@/components/atoms'
import { useTranslations } from 'next-intl'

function compareDayAndMonth (otherDate) {
  const today = new Date()
  const otherDateParsed = typeof otherDate === 'string' ? new Date(otherDate) : otherDate

  return isAfter(otherDateParsed, today)
}

export const StatusCourseFooter = ({ releaseAt = new Date() }) => {
  const isFutureDate = compareDayAndMonth(releaseAt)
  const t = useTranslations('MembersArea.StatusCourseFooter')
  return (
    <div className="flex flex-row justify-center mt-2 items-center">
      {isFutureDate ? <Icons.ClockIcon /> : <Icons.ShoppingIcon />}
      <h6 className="text-[#0e1613] text-[4.975px] not-italic font-medium leading-[7.186px] tracking-[-0.011px]">
        {isFutureDate ? t('soon') : t('available')}
      </h6>
    </div>
  )
}
