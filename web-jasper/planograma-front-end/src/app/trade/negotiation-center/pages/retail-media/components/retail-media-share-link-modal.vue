<script setup lang="tsx">
import { storeToRefs } from 'pinia'

import { useWebjasperToast } from '@/core/infra/helpers/toast'
import { useRetailMediaStore } from '@/core/stores/retail-media-store'

const { showShareDialog } = storeToRefs(useRetailMediaStore())

const { success } = useWebjasperToast()

const shareLink = defineModel<string>('shareLink')

const copyShareLink = () => {
  if (!shareLink.value) return

  navigator.clipboard
    .writeText(shareLink.value)
    .then(() => {
      success('Link copiado para a área de transferência')
    })
    .catch(() => {
      const textarea = document.createElement('textarea')
      textarea.value = String(shareLink.value)
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)

      success('Link copiado')
    })
}
</script>
<template>
  <Dialog
    v-model:visible="showShareDialog"
    header="Compartilhar Negociação"
    :modal="true"
    class="w-[500px]"
  >
    <div class="flex flex-col gap-4">
      <p>Copie o link abaixo para compartilhar esta negociação:</p>

      <div class="flex gap-2">
        <InputText
          v-model="shareLink"
          class="flex-grow"
          readonly
          placeholder="Link de compartilhamento"
        />
        <Button icon="pi pi-copy" @click="copyShareLink" label="Copiar" severity="secondary" />
      </div>

      <small class="text-neutral-500">
        Este link fornece acesso público à visualização da negociação
      </small>
    </div>

    <template #footer>
      <Button label="Fechar" @click="showShareDialog = false" class="p-button-text" />
    </template>
  </Dialog>
</template>
