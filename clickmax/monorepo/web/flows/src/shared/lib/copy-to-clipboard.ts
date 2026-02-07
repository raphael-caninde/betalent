import copy from 'copy-to-clipboard'
import i18n from '@/shared/lib/i18n'
import { appToast } from '../ui/toast'

const tCopy = i18n.t('shared.copyToClipboard')

export const copyToClipboard = (
  text: string | undefined,
  successMsg = tCopy.success,
  errorMsg = tCopy.error,
) => {
  if (!text) {
    return
  }

  const success = copy(text)
  if (!success) {
    appToast.error({ title: errorMsg })
    return
  }
  appToast.success({
    title: successMsg,
  })
}
