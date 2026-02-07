import { computed } from 'vue'

export function useVerifyUserGroup() {
  const isWebjasper = computed(() => {
    return localStorage.getItem('isWebjasper') === 'true'
  })

  const isTenant = computed(() => {
    return !isWebjasper.value
  })

  return {
    isWebjasper,
    isTenant
  }
}
