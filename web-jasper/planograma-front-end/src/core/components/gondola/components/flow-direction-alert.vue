<script setup lang="tsx">
import { storeToRefs } from 'pinia'

import { useCreateGondolaStore } from '../../../stores/create-gondola-store'

const { flowDirection, flowDirectionAlert } = storeToRefs(useCreateGondolaStore())

function handleFlowDirection() {
  if (flowDirection.value === 'left_to_right') {
    flowDirection.value = 'right_to_left'
  } else {
    flowDirection.value = 'left_to_right'
  }

  flowDirectionAlert.value = false
}
</script>

<template>
  <Dialog
    class="!rounded-lg max-w-[480px]"
    v-model:visible="flowDirectionAlert"
    header="Atenção! Deseja mudar o fluxo de visualização do planograma?"
    modal
  >
    <div class="flex items-center gap-3 pb-10">
      <i class="pi pi-exclamation-circle !text-xl text-danger-500" />
      <p class="text-sm text-neutral-600 dark:text-neutral-400">
        Essa ação altera o fluxo de visualização do planograna, passando
        {{
          flowDirection === 'left_to_right'
            ? 'de esquerda para direita'
            : 'de direita para esquerda'
        }}
        para o sentido contrário,
        {{
          flowDirection === 'left_to_right' ? 'da direta para esquerda' : 'da esquerda para direita'
        }}
      </p>
    </div>

    <template #footer>
      <div class="flex gap-8 w-full">
        <Button
          class="!rounded-full w-full !h-10"
          label="Cancelar"
          @click="flowDirectionAlert = false"
          severity="contrast"
        />

        <Button class="!rounded-full !w-full !h-10" label="Salvar" @click="handleFlowDirection" />
      </div>
    </template>
  </Dialog>
</template>
