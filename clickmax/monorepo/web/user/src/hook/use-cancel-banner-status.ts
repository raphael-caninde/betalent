import { differenceInCalendarDays, parseISO } from 'date-fns'
import { useMemo } from 'react'

type BannerStatus = 'none' | 'overdue' | 'expired'

interface CancelBannerInfo {
  isOpenBanner: boolean
  status: BannerStatus
  daysLeft: number
}

export function useCancelBannerStatus(
  expireAt?: string,
  expired?: boolean,
  isPlanExpired?: boolean,
): CancelBannerInfo {
  return useMemo(() => {
    if (isPlanExpired) {
      return {
        isOpenBanner: true,
        status: 'expired',
        daysLeft: 0,
      }
    }

    if (expired && expireAt) {
      const now = new Date()
      const expirationDate = parseISO(expireAt)
      const daysLeft = Math.max(differenceInCalendarDays(expirationDate, now), 0)

      return {
        isOpenBanner: true,
        status: 'overdue',
        daysLeft,
      }
    }

    return {
      isOpenBanner: false,
      status: 'none',
      daysLeft: 0,
    }
  }, [expireAt, expired, isPlanExpired])
}
