<script setup lang="ts">
import { XIcon } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { cn } from '@/lib/utils'
import type { HTMLAttributes } from 'vue'
import type { Attachment } from '~/types/service-order'
import { formatterDate } from '~/composables/utils/use-formatter-date'
import { RemoveAttachmentInService } from '~/composables/api/use-attachments'

const props = defineProps<{
  class?: HTMLAttributes['class']
  attachment: Attachment
  disabled?: boolean
}>()

const open = defineModel<boolean>()
const emit = defineEmits(['confirmDelete'])

async function onSubmit() {
  try {
    const response = await RemoveAttachmentInService(props.attachment.id)

    if (response.success) {
      emit('confirmDelete')
      toast.success('Anexo excluído com sucesso!')
      open.value = false
    } else {
      toast.error(response.error?.message || 'Falha ao excluir o anexo.')
    }
  } catch {
    toast.error('Ocorreu um erro inesperado.')
  }
}
</script>

<template>
  <UiDialog v-model:open="open">
    <UiDialogTrigger v-if="!props.disabled" as-child>
      <UiButton
        variant="destructive"
        size="icon"
        :class="cn('max-h-4 max-w-4 cursor-pointer p-3 transition-colors hover:bg-red-700', props.class)"
        @click.prevent
      >
        <XIcon class="size-3" />
      </UiButton>
    </UiDialogTrigger>
    <UiDialogContent class="sm:max-w-[425px]">
      <UiDialogHeader>
        <UiDialogTitle>Deseja Realmente Excluir?</UiDialogTitle>
        <UiDialogDescription> Se excluir não voltará a ver este anexo! </UiDialogDescription>
      </UiDialogHeader>
      <div class="flex justify-center gap-2">
        <p class="font-bold">{{ props.attachment.type }}</p>
        <p>{{ formatterDate.format(new Date(attachment.expirationDate)) }}</p>
      </div>
      <form class="flex justify-end space-x-2" @submit.prevent="onSubmit">
        <UiDialogFooter>
          <UiButton type="submit" variant="destructive">Sim, excluir anexo!</UiButton>
          <UiButton type="button" variant="outline" @click="open = false">Cancelar</UiButton>
        </UiDialogFooter>
      </form>
    </UiDialogContent>
  </UiDialog>
</template>
