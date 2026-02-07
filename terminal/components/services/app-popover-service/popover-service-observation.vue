<script setup lang="ts">
import { ref } from 'vue'

const emit = defineEmits(['reject'])
const observation = ref('')

function handleReject() {
  emit('reject', observation.value)
}
</script>

<template>
  <UiPopover>
    <UiPopoverTrigger as-child>
      <UiButton variant="destructive"> Rejeitar </UiButton>
    </UiPopoverTrigger>
    <UiPopoverContent class="w-80">
      <div class="grid gap-4">
        <div class="space-y-2">
          <h4 class="leading-none font-medium">Adicione uma observação</h4>
          <p class="text-muted-foreground text-sm">Por favor, adicione uma observação.</p>
        </div>
        <div>
          <div class="flex flex-col items-start gap-2">
            <UiLabel for="observation">Observação:</UiLabel>
            <UiTextarea id="observation" v-model="observation" />
            <UiButton class="mt-2 w-full" @click="handleReject"> Salvar Observação e Rejeitar </UiButton>
          </div>
        </div>
      </div>
    </UiPopoverContent>
  </UiPopover>
</template>
