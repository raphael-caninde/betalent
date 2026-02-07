import { debounce } from 'lodash'
import { ref, watch } from 'vue'

export default function useDebouncedInput(delay: number) {
  const input = ref()
  const debouncedInput = ref()
  const debouncedUpdateSearch = debounce(() => {
    debouncedInput.value = input.value
  }, delay)
  watch(input, () => {
    debouncedUpdateSearch()
  })

  return { input, debouncedInput }
}
