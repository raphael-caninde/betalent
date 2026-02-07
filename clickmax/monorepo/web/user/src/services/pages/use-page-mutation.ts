import { useMutation } from '@tanstack/react-query'
import type { z } from 'zod'
import { pageRepository } from '@/repository/page-repository'
import type PageSchema from '@/schemas/page'
import { baseQueryOptions } from '@/shared/api/query-client'

export function usePageCreateMutation() {
  return useMutation({
    mutationKey: ['create-page'],
    mutationFn: (payload: z.infer<typeof PageSchema.create>) => pageRepository.create(payload),
    ...baseQueryOptions,
  })
}
