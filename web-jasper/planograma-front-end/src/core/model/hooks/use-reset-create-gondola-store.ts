import { useCreateGondolaStore } from '@/core/stores/create-gondola-store'

export default function useResetCreateGondolaStore() {
  const store = useCreateGondolaStore()
  store.$reset()
}
