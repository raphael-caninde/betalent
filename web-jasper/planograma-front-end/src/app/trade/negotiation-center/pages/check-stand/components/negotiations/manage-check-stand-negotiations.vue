<script setup lang="tsx">
import { storeToRefs } from 'pinia'

import { useCheckStandStore } from '@/core/stores/check-stand-store'

import CreateNegotiation from './create-negotiation.vue'
import DuplicateNegotiation from './duplicate-negotiation.vue'
import EditNegotiation from './edit-negotiation.vue'
import ExecuteNegotiation from './execute-negotiation.vue'
import LatestNegotiations from './latest-negotiations.vue'

const { createNegotiationModal, editNegotiation, editNegotiationId, tabValue, shelfId } =
  storeToRefs(useCheckStandStore())

function handleResetData() {
  editNegotiationId.value = undefined
  editNegotiation.value = false
  shelfId.value = undefined
  tabValue.value = '0'
}
</script>

<template>
  <Dialog
    v-model:visible="createNegotiationModal"
    modal
    class="w-full h-dvh !min-w-[0px] lg:mx-5 lg:max-w-[1400px] lg:!max-h-[90dvh] modal-mobile"
    @hide="handleResetData"
  >
    <template #header
      ><div class="text-2xl font-bold text-center w-full">Negociações</div></template
    >

    <div v-if="!editNegotiation">
      <Tabs :value="tabValue">
        <TabList class="tab-phyisical-spaces">
          <Tab value="0">Cadastrar Nova Negociação</Tab>
          <Tab value="1">Últimas Negociações</Tab>
        </TabList>
        <TabPanels>
          <CreateNegotiation />
          <LatestNegotiations />
        </TabPanels>
      </Tabs>
    </div>

    <div v-else>
      <ExecuteNegotiation />
      <EditNegotiation />
    </div>
  </Dialog>

  <DuplicateNegotiation />
</template>

<style lang="css">
.tab-phyisical-spaces .p-tablist-tab-list {
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
