<script setup lang="tsx">
import type { RequestedVisitsAdmin } from '../../../../../../infra/models/planogram/scheduled-visits/requested-visits-models'

interface Props {
  componentAction?: (data: unknown) => void
  data?: RequestedVisitsAdmin
}

const { componentAction, data } = defineProps<Props>()

function handleSend() {
  if (!componentAction) return
  componentAction(data)
}
</script>

<template>
  <p class="font-semibold text-success-500 text-sm text-center" v-if="data?.isEmailSent">Enviado</p>
  <Button v-else label="Enviar" class="!px-8 !h-10" rounded @click="handleSend" />
</template>
