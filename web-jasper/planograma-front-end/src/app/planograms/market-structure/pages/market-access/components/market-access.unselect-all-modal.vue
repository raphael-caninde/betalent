<script setup lang="tsx">
const unselectAllModal = defineModel<boolean>('unselectAll')
const selectedProductsMap = defineModel<Map<string, any>>('selectedProductsMap', {
  default: () => new Map()
})

function handleUnselectAll() {
  selectedProductsMap.value.clear()
  unselectAllModal.value = false
}
</script>

<template>
  <Dialog class="w-[480px]" v-model:visible="unselectAllModal" modal header="Edit Profile">
    <template #header>Confirmação</template>

    <div class="flex gap-3 mb-10">
      <i class="pi pi-exclamation-circle text-danger-400 !text-xl" />
      <p>Deseja desselecionar todas as opções que foram selecionadas?</p>
    </div>

    <div class="flex gap-4 justify-end i">
      <Button
        @click="unselectAllModal = false"
        class="h-10 w-[120px]"
        label="Cancelar"
        severity="contrast"
        rounded
      />
      <Button @click="handleUnselectAll" class="h-10 w-[120px]" label="Confirmar" rounded />
    </div>
  </Dialog>
</template>
