import { leadStatus } from '@/constants/lead-status'
import { offerCurrencies } from '@/constants/offer-currencies'
import { plans } from '@/constants/plans'
import { subscriptionStatus } from '@/constants/subscription-status'
import { transactionRecurrences } from '@/constants/transaction-recurrences'
import { transactionStatus } from '@/constants/transaction-status'
import { transactionTypes } from '@/constants/transaction-types'
import { useListTagsQuery } from '@/services/crm/use-crm-query'
import {
  useGetOffers,
  useGetProducts,
  useGetProjects,
  useGetUTMs,
} from '@/services/payments/use-payment-query'
import type { DictionaryV2 } from '@/shared/lib/i18n/dictionary-pt'
import type {
  Currency,
  LeadStatus,
  SubscriptionPlan,
  SubscriptionStatus,
  TransactionRecurrence,
  TransactionStatus,
  TransactionType,
} from '@/store/ducks/subscription-filters'

type SubscriptionFiltersTranslations = DictionaryV2['Sales']['Subscriptions']['Filters']

export const useSubscriptionFilterOptions = (t: SubscriptionFiltersTranslations) => {
  const { data: tagsData } = useListTagsQuery()
  const { data: utmsData } = useGetUTMs()
  const { data: projectsData } = useGetProjects()
  const { data: productsData } = useGetProducts()
  const { data: offersData } = useGetOffers()

  const tagOptions: { id: string; name: string }[] =
    tagsData?.map((tag) => ({
      id: tag.id,
      name: tag.name,
    })) ?? []

  const utmSourceOptions: { id: string; name: string }[] =
    utmsData?.utmSource?.map((utmSource) => ({
      id: utmSource,
      name: utmSource,
    })) ?? []

  const utmMediumOptions: { id: string; name: string }[] =
    utmsData?.utmMedium?.map((utmMedium) => ({
      id: utmMedium,
      name: utmMedium,
    })) ?? []

  const utmCampaignOptions: { id: string; name: string }[] =
    utmsData?.utmCampaign?.map((utmCampaign) => ({
      id: utmCampaign,
      name: utmCampaign,
    })) ?? []

  const utmTermOptions: { id: string; name: string }[] =
    utmsData?.utmTerm?.map((utmTerm) => ({
      id: utmTerm,
      name: utmTerm,
    })) ?? []

  const utmContentOptions: { id: string; name: string }[] =
    utmsData?.utmContent?.map((utmContent) => ({
      id: utmContent,
      name: utmContent,
    })) ?? []

  const leadStatusOptions: { value: LeadStatus; label: string }[] = leadStatus.map((status) => ({
    value: status,
    label: t[`${status}LeadStatus`],
  }))

  const transactionStatusOptions: { value: TransactionStatus; label: string }[] =
    transactionStatus.map((status) => ({
      value: status,
      label: t[`${status}TransactionStatus`],
    }))

  const subscriptionStatusOptions: { value: SubscriptionStatus; label: string }[] =
    subscriptionStatus.map((status) => ({
      value: status,
      label: t[`${status}SubscriptionStatus`],
    }))

  const projectOptions: { value: string; label: string }[] =
    projectsData?.map((project) => ({
      value: project.id,
      label: project.name,
    })) ?? []

  const productOptions: { value: string; label: string }[] =
    productsData?.map((product) => ({
      value: product.id,
      label: product.name,
    })) ?? []

  const offerOptions: { value: string; label: string }[] =
    offersData?.map((offer) => ({
      value: offer.id,
      label: offer.name,
    })) ?? []

  const recurrenceOptions: { value: TransactionRecurrence; label: string }[] =
    transactionRecurrences.map((recurrence) => ({
      value: recurrence,
      label: t[`${recurrence}TransactionRecurrence`],
    }))

  const currencyOptions: { value: Currency; label: string }[] = offerCurrencies.map((currency) => ({
    value: currency,
    label: currency,
  }))

  const transactionTypeOptions: { value: TransactionType; label: string }[] = transactionTypes.map(
    (type) => ({
      value: type,
      label: t[`${type}TransactionType`],
    }),
  )

  const subscriptionPlanOptions: { value: SubscriptionPlan; label: string }[] = Object.entries(
    plans,
  )
    .map(([value, label]) => ({
      value: value as SubscriptionPlan,
      label: t[`${label}SubscriptionPlan`],
    }))
    .reverse()

  return {
    tagOptions,
    utmSourceOptions,
    utmMediumOptions,
    utmCampaignOptions,
    utmTermOptions,
    utmContentOptions,
    leadStatusOptions,
    transactionStatusOptions,
    subscriptionStatusOptions,
    projectOptions,
    productOptions,
    offerOptions,
    recurrenceOptions,
    currencyOptions,
    transactionTypeOptions,
    subscriptionPlanOptions,
    utmsData,
  }
}
