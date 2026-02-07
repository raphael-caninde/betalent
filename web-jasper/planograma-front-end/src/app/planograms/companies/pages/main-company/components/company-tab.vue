<script setup lang="ts">
import { BxBuilding, CaDataStructured, ChFlag, ClUsers, UnPadlock } from '@kalimahapps/vue-icons'

import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import Company from './company/company.vue'
import Flags from './flags/flags.vue'
import Permissions from './permissions/permissions.vue'
import Stores from './store/stores.vue'
import Users from './users/users.vue'
import UsersTotal from './users/users-total.vue'

const { isTenant } = useVerifyUserGroup()

const sections = [
  { label: 'Empresa', icon: BxBuilding, component: Company, value: '0' },
  { label: 'Bandeiras', icon: ChFlag, component: Flags, value: '1' },
  { label: 'Lojas', icon: CaDataStructured, component: Stores, value: '2' },
  { label: 'Usuários', icon: ClUsers, component: Users, value: '3' },
  { label: 'Permissões', icon: UnPadlock, component: Permissions, value: '4' }
]
</script>
<template>
  <Tabs value="0">
    <div class="flex items-center justify-between mb-8">
      <TabList>
        <Tab
          v-for="{ value, icon, label } in sections"
          :key="value"
          :value="value"
          class="flex items-center gap-2"
          ><component :is="icon" />{{ label }}</Tab
        >
      </TabList>

      <UsersTotal class="ml-auto" v-if="isTenant" />
    </div>

    <TabPanels>
      <TabPanel v-for="{ value, component } in sections" :key="value" :value="value">
        <component :is="component" />
      </TabPanel>
    </TabPanels>
  </Tabs>
</template>

<style>
.p-tablist-tab-list,
.p-tabpanels {
  background-color: transparent !important;
  padding-left: 0 !important;
  padding-right: 0 !important;
  border-radius: 10px !important;
}
.p-tablist-tab-list {
  border-color: transparent !important;
}

.app-dark .p-tabs .p-tabpanels,
.app-dark .p-tablist-tab-list {
  background-color: #252627 !important;
}

.p-tabpanel {
  background-color: transparent !important;
  border: none !important;
  margin-top: -25px !important;
}
</style>
