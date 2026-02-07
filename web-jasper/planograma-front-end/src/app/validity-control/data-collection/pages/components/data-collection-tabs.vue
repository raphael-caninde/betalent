<script setup lang="tsx">
import { ClListCheck, FlArchiveSettings } from '@kalimahapps/vue-icons'

import CollectProducts from './collect-products.vue'
import ListProductsCollectedTable from './list-products-collected-table.vue'

const activeTab = defineModel<string>('activeTab')
</script>

<template>
  <Tabs :value="activeTab || '0'" @update:value="activeTab = String($event)">
    <TabList>
      <div class="flex justify-start gap-2 bg-neutral-100 dark:bg-neutral-900 w-full mb-0">
        <Tab value="0" class="flex items-center gap-2">
          <FlArchiveSettings class="size-5" /> Coletar Produtos
        </Tab>
        <Tab value="1" class="flex items-center gap-2">
          <ClListCheck class="size-5" /> Lista da Coleta
        </Tab>
      </div>
    </TabList>

    <TabPanels class="mt-1">
      <TabPanel value="0">
        <CollectProducts />
      </TabPanel>
      <TabPanel value="1">
        <ListProductsCollectedTable />
      </TabPanel>
    </TabPanels>
  </Tabs>
</template>
<style lang="css">
.p-tablist-tab-list,
.p-tabpanels {
  background-color: transparent !important;
}

.p-tabpanels {
  padding-left: 0 !important;
  padding-right: 0 !important;
}

.p-tablist-tab-list {
  border-color: transparent !important;
}
</style>
