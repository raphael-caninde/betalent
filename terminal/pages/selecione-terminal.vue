<script setup lang="ts">
import { useWorkspacesApi } from '~/composables/api/use-workspaces-api'

definePageMeta({
  layout: false,
})

interface workspace {
  id: string
  slug: string
  name: string
}

const { getUsersWorkspaces } = useWorkspacesApi()

const { data: userWorkspace, pending, refresh } = getUsersWorkspaces()

const workspaces = computed<workspace[]>(() => (Array.isArray(userWorkspace.value) ? userWorkspace.value : []))

const handleSetActiveWorkspace = (slug: string) => {
  navigateTo(`/${slug}/servicos`)
}

onMounted(async () => {
  await refresh()
})
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-100">
    <UiCard class="min-w-md">
      <UiCardHeader>
        <h2 class="text-lg font-semibold">Selecione um Terminal</h2>
      </UiCardHeader>
      <UiCardContent>
        <p class="text-sm text-gray-600">Selecione um terminal para continuar.</p>
      </UiCardContent>
      <template v-if="pending">
        <UiCardContent>
          <UiButton disabled>
            <span
              class="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-gray-400 border-t-transparent align-middle"
            ></span>
            Carregando...
          </UiButton>
        </UiCardContent>
      </template>
      <template v-else>
        <UiCardFooter>
          <UiDropdownMenu>
            <UiDropdownMenuTrigger as-child>
              <UiButton variant="outline"> Selecione o terminal </UiButton>
            </UiDropdownMenuTrigger>
            <UiDropdownMenuContent class="w-56">
              <UiDropdownMenuLabel>Terminais disponiveis</UiDropdownMenuLabel>
              <UiDropdownMenuSeparator />
              <UiDropdownMenuItem
                v-for="spaces in workspaces"
                :key="spaces.id"
                class="gap-2 p-2"
                @click="() => handleSetActiveWorkspace(spaces.slug)"
              >
                <span class="flex-1">{{ spaces.name }}</span>
              </UiDropdownMenuItem>
            </UiDropdownMenuContent>
          </UiDropdownMenu>
        </UiCardFooter>
      </template>
    </UiCard>
  </div>
</template>
