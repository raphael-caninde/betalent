<script setup lang="tsx">
import { ApprovedAndRefusedVisitsHooksFactory } from '@/infra/hooks/HTTP/planograms/scheduled-visits/approved-and-refused-visits-hooks'

import type { ApprovedAndRefusedVisits } from '../../../../../../infra/models/planogram/scheduled-visits/approved-and-refused-visits-models'

const { useGenerateLink } = ApprovedAndRefusedVisitsHooksFactory()
interface Props {
  data: ApprovedAndRefusedVisits
}

const { data } = defineProps<Props>()

defineModel()

const { mutate: generateLink } = useGenerateLink()
</script>

<template>
  <div v-if="data.link" class="flex gap-2">
    <RouterLink :to="`/visitas-programadas/${data.link.split('=')[1]}`">
      <Button unstyled class="text-success-500 underline">Link Gerado</Button>
    </RouterLink>
  </div>

  <div v-else-if="data.status === 'budget_rejected'" class="flex gap-2">
    <Button
      disabled
      class="!border-none !h-9 !w-24 !rounded-full text-neutral-400 dark:text-neutral-600 dark:bg-neutral-800 bg-neutral-200"
      label="Gerar Link"
      unstyled
    />
  </div>

  <div v-else class="flex items-center gap-2">
    <Button
      label="Gerar Link"
      unstyled
      @click="() => generateLink(data.id)"
      class="h-9 w-24 rounded-full text-neutral-50 dark:text-neutral-950 bg-primary-500"
    />
  </div>
</template>
