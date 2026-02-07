<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { useVerifyUserGroup } from '@/core/model/hooks/use-verify-user-group'

import { useGetCompanyTenant } from '../../model/hooks/use-get-company-tenant'
import { useGetCompanyWebjasper } from '../../model/hooks/use-get-company-webjasper'
import CompanyTabs from './components/company-tab.vue'

const { isTenant, isWebjasper } = useVerifyUserGroup()

const router = useRouter()
const { companyId } = router.currentRoute.value.params
const { data: companyTentantData } = useGetCompanyTenant(isTenant)
const { data: companyWebjasperData } = useGetCompanyWebjasper(Number(companyId), isWebjasper)

const companyData = computed(() => {
  return companyTentantData.value || companyWebjasperData.value
})
</script>

<template>
  <div class="over-x-hidden">
    <div class="flex justify-between mb-6 max-md:flex-col max-md:gap-8 over-x-hidden">
      <div>
        <h1 class="text-neutral-600 dark:text-neutral-400 font-semibold text-[32px]">
          {{ companyData?.data.name }}
        </h1>
      </div>
    </div>
    <CompanyTabs />
  </div>
</template>
