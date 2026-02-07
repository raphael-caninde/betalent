import type {
  ConditionalStepSchema,
  DelayStep,
  SequenceStep,
  Step,
  TimeoutStep,
  TriggerChannelWhatsapp,
  TriggerEventCheckoutBoletoGenerated,
  TriggerEventCheckoutChargebackRequested,
  TriggerEventCheckoutPageAccess,
  TriggerEventCheckoutPixGenerated,
  TriggerEventCheckoutRefundRequested,
  TriggerEventCheckoutSubscriptionCanceled,
  TriggerEventCheckoutSubscriptionCardChanged,
  TriggerEventCheckoutSubscriptionCreated,
  TriggerEventCheckoutTransactionCreated,
  TriggerEventCheckoutTransactionPaid,
  TriggerEventLeadCreate,
} from '@clickmax/flows-sdk'
import type { ConditionalStepMetadata } from '@/entities/workflow/lib/step-helpers/conditional'
import type { DelayStepMetadata } from '@/entities/workflow/lib/step-helpers/delay'
import type { MessageStepMetadata } from '@/entities/workflow/lib/step-helpers/send-message'
import type {
  SequenceSendMessageStep,
  SequenceStepMetadata,
} from '@/entities/workflow/lib/step-helpers/sequence'
import type { TimeoutStepMetadata } from '@/entities/workflow/lib/step-helpers/timeout'
import type {
  TriggerEventCheckoutMetadata,
  TriggerEventLeadMetadata,
} from '@/entities/workflow/lib/step-helpers/trigger'

export type InferStepMetadata<OS> = StaticTypeMap<
  OS,
  [
    SequenceStep,
    TriggerChannelWhatsapp,
    TriggerEventLeadCreate,
    ConditionalStepSchema,
    SequenceSendMessageStep,
    TimeoutStep,
    TriggerEventCheckoutPageAccess,
    TriggerEventCheckoutSubscriptionCreated,
    TriggerEventCheckoutTransactionCreated,
    TriggerEventCheckoutTransactionPaid,
    TriggerEventCheckoutBoletoGenerated,
    TriggerEventCheckoutChargebackRequested,
    TriggerEventCheckoutPixGenerated,
    TriggerEventCheckoutSubscriptionCanceled,
    TriggerEventCheckoutSubscriptionCardChanged,
    TriggerEventCheckoutRefundRequested,
    DelayStep,
  ],
  [
    SequenceStepMetadata,
    string,
    TriggerEventLeadMetadata,
    ConditionalStepMetadata,
    MessageStepMetadata,
    TimeoutStepMetadata,
    TriggerEventCheckoutMetadata,
    TriggerEventCheckoutMetadata,
    TriggerEventCheckoutMetadata,
    TriggerEventCheckoutMetadata,
    TriggerEventCheckoutMetadata,
    TriggerEventCheckoutMetadata,
    TriggerEventCheckoutMetadata,
    TriggerEventCheckoutMetadata,
    TriggerEventCheckoutMetadata,
    TriggerEventCheckoutMetadata,
    DelayStepMetadata,
  ]
>

export function getStepMetadata<const S extends Step, const OS extends OptionalStep<S>>(step?: OS) {
  return step?.meta?.data as undefined | InferStepMetadata<OS>
}
