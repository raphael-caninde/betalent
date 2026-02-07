<script setup lang="ts">
import { toast } from 'vue-sonner'
import type { HTMLAttributes } from 'vue'
import { useServiceOrdersApi } from '~/composables/api/use-service-orders-api'
import type { ServiceOrderEquipment } from '~/types/service-order'

const props = defineProps<{
  class?: HTMLAttributes['class']
  tool: ServiceOrderEquipment
}>()

const open = defineModel<boolean>()
const emit = defineEmits(['confirm-delete'])

const { removeEquipamentToServiceOrder } = useServiceOrdersApi()

async function onSubmit() {
  try {
    const response = await removeEquipamentToServiceOrder(props.tool.id || '')
    if (response.statusCode === 200) {
      toast[response.statusCode === 200 ? 'success' : 'error'](
        response.statusCode === 200 ? 'Ferramentas removida com sucesso!' : 'Erro ao salvar ferramentas.',
      )
      emit('confirm-delete')
      open.value = false
    }
  } catch (error) {
    console.error('Failed to delete tool:', error)
    toast.error('Erro ao remover ferramenta.')
  }
}
</script>

<template>
  <UiDialog v-model:open="open">
    <UiDialogContent class="sm:max-w-[425px]">
      <UiDialogHeader>
        <UiDialogTitle>Deseja Realmente Excluir?</UiDialogTitle>
        <UiDialogDescription> Se excluir não voltará a ver esta ferramenta ! </UiDialogDescription>
      </UiDialogHeader>
      <div class="flex justify-center gap-2">
        <p class="font-bold">{{ props.tool.equipment.name }}</p>
        <span v-if="props.tool.equipment.code">{{ props.tool.equipment.code }}</span>
      </div>

      <form @submit.prevent="onSubmit">
        <UiDialogFooter class="flex justify-end space-x-2">
          <UiButton type="submit" variant="destructive">Sim, excluir ferramenta !</UiButton>
          <UiDialogClose as-child>
            <UiButton type="button" variant="outline" @click="open = false">Cancelar</UiButton>
          </UiDialogClose>
        </UiDialogFooter>
      </form>
    </UiDialogContent>
  </UiDialog>
</template>
