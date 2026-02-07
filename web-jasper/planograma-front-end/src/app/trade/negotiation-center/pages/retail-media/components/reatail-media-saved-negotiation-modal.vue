<script setup lang="ts">
import { storeToRefs } from 'pinia'

import { useRetailMediaStore } from '@/core/stores/retail-media-store'

const { savedNegotiationModal } = storeToRefs(useRetailMediaStore())
</script>

<template>
  <Button
    class="w-[160px] h-10"
    rounded
    severity="contrast"
    label="Cancelar"
    @click="savedNegotiationModal = false"
  />
</template>
