import { useEditor } from '@grapesjs/react'
import { useDebounce } from '@uidotdev/usehooks'
import { useContext, useEffect, useMemo } from 'react'
import { useSnapshot } from 'valtio'
import { PaymentHttpClient } from '@/shared/api/http-client'
import { PaymentRepositoryImpl } from '@/shared/api/payment-repository'
import { getCurrentQueryParams } from '@/shared/lib/location-helpers'
import { CheckoutContext } from './provider'

export function useCheckoutContext() {
  const { state, actions } = useContext(CheckoutContext)
  const snapshot = useSnapshot(state)

  const editor = useEditor()
  const selectedCheckout = editor.getSelected()

  const debouncedSnapshot = useDebounce(snapshot, 1000)

  const repo = useMemo(() => new PaymentRepositoryImpl({ httpClient: PaymentHttpClient }), [])

  useEffect(() => {
    if (debouncedSnapshot?.opt.pageId) {
      const queryParams = getCurrentQueryParams()
      const pageId = queryParams.get('pageId')!
      if (!pageId) return

      const updateCheckoutStyle = async () => {
        await repo
          .updateCheckoutStyle({
            configs: debouncedSnapshot,
            pageId: pageId,
          })
          .then(() => {
            if (selectedCheckout) {
              const checkoutClasses = ['cm-checkout-info', 'cm-summary-info']
              const iframeCheckout = selectedCheckout.getEl() as HTMLIFrameElement
              if (
                iframeCheckout?.contentWindow &&
                checkoutClasses.some((cls) => selectedCheckout.getEl()?.classList.contains(cls))
              ) {
                iframeCheckout.contentWindow.postMessage('preview', '*')
              }
            }
          })
      }

      void updateCheckoutStyle()
    }
  }, [repo, debouncedSnapshot])

  return {
    state,
    actions,
    snapshot,
  }
}
