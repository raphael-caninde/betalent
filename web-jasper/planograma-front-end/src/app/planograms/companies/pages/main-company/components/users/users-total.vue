<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'

import { UsersHooksFactory } from '@/infra/hooks/HTTP/planograms/users-hooks'

const { useQuantity } = UsersHooksFactory()
const router = useRouter()
const { companyId } = router.currentRoute.value.params

const params = computed(() => {
  return Number(companyId)
})

const { data: usersTotal } = useQuantity(params)
</script>

<template>
  <div
    class="w-[250px] h-[43px] flex items-center bg-neutral-50 dark:bg-neutral-950 rounded-lg shadow-sm"
  >
    <div class="flex justify-between items-center w-full px-4">
      <div class="text-sm font-medium text-gray-500">USUÁRIOS</div>
      <div class="text-sm font-medium">
        <span class="font-bold text-orange-500">{{ usersTotal?.data.totalUserActive }}</span>
        <span class="text-gray-700 mx-1">/</span>
        <span class="text-neutral-500 font-bold">{{ usersTotal?.data.tenantUserPermitted }}</span>
      </div>
    </div>
  </div>
</template>
