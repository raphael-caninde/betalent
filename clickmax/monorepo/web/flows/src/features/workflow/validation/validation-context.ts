import type { FlowsWithStepsSchema } from '@clickmax/flows-sdk'
import type { EnsureQueryDataOptions, QueryClient, QueryKey } from '@tanstack/react-query'
import { getTelegramBotsQueryOptions } from '@/entities/telegram-bot/model/use-get-telegram-bots-query'
import { getWhatsappAllocationsQueryOptions } from '@/entities/whatsapp-instances/model/use-get-whatsapp-instance-allocations-query'
import type { FlowMetadata } from '@/entities/workflow/lib/metadata/metadata-helpers'
import type { IValidationContext } from '@/entities/workflow/lib/validation/validation-helpers'

export class ValidationContext implements IValidationContext {
  constructor(
    public queryClient: QueryClient,
    public flow: FlowsWithStepsSchema,
    public metadata: FlowMetadata,
  ) {}

  private async ensureQueryData<TData, TError = Error, TQueryKey extends QueryKey = QueryKey>(
    options: EnsureQueryDataOptions<TData, TError, TData, TQueryKey>,
    fallback: TData,
  ) {
    try {
      return await this.queryClient.ensureQueryData(options)
    } catch {
      return fallback
    }
  }

  getWhatsappAllocations() {
    const options = getWhatsappAllocationsQueryOptions()
    return this.ensureQueryData(options, [])
  }

  getTelegramBots() {
    const options = getTelegramBotsQueryOptions()
    return this.ensureQueryData(options, [])
  }
}
