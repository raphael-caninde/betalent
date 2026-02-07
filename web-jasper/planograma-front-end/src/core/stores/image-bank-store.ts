import { defineStore } from 'pinia'
import { ref } from 'vue'

import type { ImageBank } from '@/app/planograms/image-bank/model/models/image-library'

export const useImageBankStore = defineStore('imageBankStore', () => {
  const imageBankUploadedFile = ref<ImageBank[] | null>(null)

  return { imageBankUploadedFile }
})
