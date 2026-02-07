<script setup lang="ts">
type StatusKey = 'approved' | 'rejected' | 'pending'

const statusStyles: Record<StatusKey, { label: string; class: string }> = {
  approved: {
    label: 'Aprovado',
    class: 'text-success-500 bg-success-500 bg-opacity-20'
  },
  rejected: {
    label: 'Reprovado',
    class: 'text-danger-500 bg-danger-500 bg-opacity-20'
  },
  pending: {
    label: 'Pendente',
    class: 'text-primary-500 bg-primary-500 bg-opacity-20'
  }
}

const getStatusKey = (status: boolean | null): StatusKey => {
  if (status === true) return 'approved'
  if (status === false) return 'rejected'
  return 'pending'
}

defineProps<{
  status: boolean | null
}>()
</script>

<template>
  <span
    v-if="status !== undefined"
    :class="`rounded-full px-3 py-1 font-semibold ${statusStyles[getStatusKey(status)].class}`"
  >
    {{ statusStyles[getStatusKey(status)].label }}
  </span>
  <span v-else>-</span>
</template>
