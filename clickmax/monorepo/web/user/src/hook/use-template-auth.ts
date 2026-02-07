import type { GetInternalProducts2xxItem } from '@clickmax/products-sdk'
import type { AccessSchema } from '@clickmax/temis-sdk'
import { useNavigate } from '@tanstack/react-router'
import { useCallback, useMemo } from 'react'
import type { TemplatePageType } from '@/services/pages/pages-contract'
import type { Page } from '@/services/projects/projects-contract'
import { openCreatePageDrawer } from '@/store/drawers/open-drawers'

type TemplateCategory = 'basic' | 'premium' | 'special'

type UseTemplateAuthProps = {
  template?: Partial<TemplatePageType>
  access?: AccessSchema
  pages?: Page[]
  internalProducts?: GetInternalProducts2xxItem[]
}

export function useTemplateAuth({
  template,
  access,
  pages,
  internalProducts,
}: UseTemplateAuthProps) {
  const navigate = useNavigate()

  const premiumPlans = ['teams', 'business', 'enterprise']

  const isLimitReached = useMemo(() => {
    return access?.features?.pages ? (pages?.length ?? 0) >= access.features.pages : false
  }, [access, pages])

  const category = template?.category as TemplateCategory

  const isBasic = !category || category === 'basic'
  const isPremium = category === 'premium'
  const isSpecial = category === 'special'

  const hasPremiumAuth = useMemo(() => {
    return isPremium && (premiumPlans.includes(access?.mainPlanType || '') || access?.legacy)
  }, [access, isPremium])

  const hasSpecialAuth = useMemo(() => {
    return (
      isSpecial &&
      template?.productIds?.length &&
      internalProducts?.some((product) => product.id === template?.productIds?.[0]) &&
      access?.productId === template?.productIds?.[0]
    )
  }, [access, internalProducts, isSpecial, template])

  const canUseTemplate = isBasic || hasPremiumAuth || hasSpecialAuth

  const handleUseTemplate = useCallback(() => {
    openCreatePageDrawer(template?.id)
  }, [template?.id])

  const handleUpgradePlan = useCallback(() => {
    if (isPremium) {
      navigate({ to: '/plans' })
    } else if (isSpecial) {
      window.open('https://bilhon.typeform.com/to/s7sj8Onf', '_blank', 'noopener,noreferrer')
    }
  }, [isPremium, isSpecial, navigate])

  return {
    isBasic,
    isPremium,
    isSpecial,
    isLimitReached,
    canUseTemplate,
    handleUseTemplate,
    handleUpgradePlan,
  }
}
