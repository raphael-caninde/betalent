import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query'
import { type ComputedRef, toValue } from 'vue'

import { NotificationService } from '../../infra/service/notification-service'
import type { NotificationQueryParams } from '../models/notification'

export function NotificationsHooksFactory() {
  const isWebjasper = localStorage.getItem('isWebjasper') === 'true'
  const isTenant = !isWebjasper

  const tenant = {
    useGetNotifications: () => {
      return useQuery({
        queryKey: ['notifications'],
        queryFn: () => NotificationService.tenant.list(),
        enabled: () => {
          return isTenant
        }
      })
    },
    useGetNotificationsWithParams: (params: ComputedRef<NotificationQueryParams>) => {
      return useQuery({
        queryKey: ['notifications', params],
        queryFn: () => NotificationService.tenant.listWithParams(toValue(params)),
        enabled: () => {
          return isTenant
        }
      })
    },
    useUpdateNotifications: () => {
      const queryClient = useQueryClient()

      return useMutation({
        mutationFn: NotificationService.tenant.update,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['notifications'] })
        }
      })
    }
  }

  const webjasper = {
    useGetNotifications: () => {
      return useQuery({
        queryKey: ['notifications-webjasper'],
        queryFn: () => NotificationService.webjasper.list(),
        enabled: () => {
          return isWebjasper
        }
      })
    },
    useUpdateNotifications: () => {
      const queryClient = useQueryClient()

      return useMutation({
        mutationFn: NotificationService.webjasper.update,
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: ['notifications-webjasper'] })
        }
      })
    }
  }

  return {
    tenant,
    webjasper
  }
}
