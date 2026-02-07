<script setup lang="ts">
import { ReMailSendLine, ReMailSettingsLine } from '@kalimahapps/vue-icons'
import { computed } from 'vue'
import { useRoute } from 'vue-router'

import EmptyFilter from '@/core/components/empty-filter.vue'
import TopSection from '@/core/components/top-section.vue'
import { useFormatQueries } from '@/core/model/hooks/use-format-queries'
import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import StockoutEmailTable from './components/configuration-email/email-setting-table.vue'
import StockoutEmailFilter, {
  type EmailManagementFilters
} from './components/email-management-filter.vue'
import ReceveingEmailTable from './components/receveing-email/receveing-email-table.vue'

const route = useRoute()
const { isTenant } = useVerifyUserGroup()

const hasFilter = computed(() => {
  const queries = route.query
  const { companyId } = useFormatQueries(queries) as EmailManagementFilters

  return !!companyId || isTenant.value
})
</script>

<template>
  <div class="over-x-hidden">
    <ConfirmDialog
      pt:content:class=""
      pt:icon:class="!text-danger-500 !text-2xl"
      pt:title:class="!text-base "
      pt:footer:class="flex flex-1 !items-end "
      class="!rounded-xl w-[30rem] h-60"
    />
    <TopSection title="Gerenciamento de E-mails" subtitle="E-mail" :filter="StockoutEmailFilter" />

    <EmptyFilter
      title="Selecione uma empresa para começar"
      subtitle="Inicie clicando em filtros e comece escolhendo uma empresa"
      :icon="ReMailSettingsLine"
      v-if="!hasFilter"
    />

    <div v-else>
      <Tabs value="1">
        <TabList>
          <Tab value="1" class="flex items-center gap-2"
            ><ReMailSendLine />Recebimento de e-mails</Tab
          >
          <Tab value="2" class="flex items-center gap-2" v-if="isTenant"
            ><ReMailSettingsLine />Configuração de e-mails</Tab
          >
        </TabList>

        <TabPanels>
          <TabPanel value="1">
            <ReceveingEmailTable />
          </TabPanel>
          <TabPanel value="2">
            <StockoutEmailTable />
          </TabPanel>
        </TabPanels>
      </Tabs>
    </div>
  </div>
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
