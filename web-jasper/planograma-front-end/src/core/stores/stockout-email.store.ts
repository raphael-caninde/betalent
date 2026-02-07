import { defineStore } from 'pinia'
import { ref } from 'vue'

import type { EmailSetting } from '@/app/planograms/email-management/infra/models/email-settings-models'
import type { ReceveingEmailtList } from '@/app/planograms/email-management/infra/models/receveing-email-models'

export const useStockoutEmailStore = defineStore('tradeControlStore', () => {
  const createReceveingtEmailModal = ref(false)

  const selectReceveingEmail = ref<ReceveingEmailtList>()

  const createSettingEmailModal = ref(false)

  const selectEmailSetting = ref<EmailSetting>()

  return {
    createReceveingtEmailModal,
    selectReceveingEmail,
    createSettingEmailModal,
    selectEmailSetting
  }
})
