import type { GetAllocatedWhatsAppInstances2xxItem } from '@clickmax/hermes-sdk'

export function getWhatsappInstanceById(
  id: string,
  instances: GetAllocatedWhatsAppInstances2xxItem[] = [],
) {
  return instances.find((instance) => instance.id === id)
}
