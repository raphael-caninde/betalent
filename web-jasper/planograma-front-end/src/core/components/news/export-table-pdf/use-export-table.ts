import { type Ref, ref } from 'vue'
import { useVueToPrint } from 'vue-to-print'

export function useExportTablePDF(
  title: string,
  enableFetchData: Ref<boolean>,
  isFetched: Ref<boolean>
) {
  const componentRef = ref()

  const { handlePrint: print } = useVueToPrint({
    content: componentRef,
    documentTitle: title
  })

  function handlePrint() {
    enableFetchData.value = true

    const intervalId = setInterval(() => {
      if (isFetched.value) {
        print()
        clearInterval(intervalId)
      }
    }, 1000)
  }

  return { handlePrint, componentRef, enableFetchData }
}
