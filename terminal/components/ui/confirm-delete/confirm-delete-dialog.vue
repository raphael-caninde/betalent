<script setup lang="ts">
defineProps<{
  open: boolean
  name: string
  loading?: boolean
}>()

defineEmits(['update:open', 'cancel', 'confirm'])
</script>

<template>
  <UiDialog :open="open" @update:open="$emit('update:open', $event)">
    <UiDialogContent class="my-2">
      <UiDialogHeader>
        <UiDialogTitle class="text-xl font-bold">Tem certeza?</UiDialogTitle>
        <UiDialogDescription>
          Você tem certeza que deseja deletar <strong>{{ name }}</strong
          >? Esta ação não pode ser desfeita.
        </UiDialogDescription>
      </UiDialogHeader>

      <UiDialogFooter>
        <UiButton variant="outline" @click="$emit('cancel')">Cancelar</UiButton>
        <UiButton variant="destructive" :disabled="loading" @click="$emit('confirm')">
          <span v-if="loading">Deletando...</span>
          <span v-else>Deletar</span>
        </UiButton>
      </UiDialogFooter>
    </UiDialogContent>
  </UiDialog>
</template>
