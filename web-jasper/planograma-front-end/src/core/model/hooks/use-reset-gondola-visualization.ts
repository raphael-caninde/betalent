import { useGondolaVisualizationStore } from '@/core/stores/gondola-store'

export default function useResetCreateGondolaVisualization() {
  const store = useGondolaVisualizationStore()
  store.$reset()
}
