import type { ComputedRef } from 'vue'

export function usePermissions(
  permissions: ComputedRef<Record<string, any> | undefined>,
  session?: string,
  screen?: string
) {
  if (!permissions?.value) return

  if (session && screen) {
    return permissions.value?.[session]?.includes(screen) ?? false
  }

  if (session) {
    return !!permissions.value?.[session]
  }

  return false
}
