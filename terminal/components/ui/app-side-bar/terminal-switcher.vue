<script setup lang="ts">
import { ChevronsUpDown, Building2 } from 'lucide-vue-next'
import { useSidebar } from '../sidebar'
import { useWorkspacesApi } from '~/composables/api/use-workspaces-api'

const { isMobile } = useSidebar()

interface workspace {
  id: string
  slug: string
  name: string
}

const { getUsersWorkspaces } = useWorkspacesApi()

const route = useRoute()
const workspaceSlug = computed(() => {
  return route.params.workspace as string
})

const { data: userWorkspace, refresh } = getUsersWorkspaces()

const terminals = computed<workspace[]>(() => (Array.isArray(userWorkspace.value) ? userWorkspace.value : []))

const activeWorkspace = computed(() => {
  return terminals.value.find((team) => team.slug === workspaceSlug.value)
})

const handleSwitchTerminal = (newSlug: string) => {
  navigateTo({
    path: route.path.replace(`/${route.params.workspace}`, `/${newSlug}`),
  })
}

onMounted(async () => {
  await refresh()
})
</script>

<template>
  <UiSidebarMenu v-if="activeWorkspace">
    <UiSidebarMenuItem>
      <UiDropdownMenu>
        <UiDropdownMenuTrigger as-child>
          <UiSidebarMenuButton
            size="lg"
            class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <Building2 :size="64" />
            <div class="grid flex-1 text-left text-sm leading-tight">
              <span class="truncate font-normal">
                {{ activeWorkspace ? activeWorkspace.name : 'Nenhum terminal ativo' }}
              </span>
              <span class="truncate text-xs">{{ activeWorkspace ? activeWorkspace.slug : 'NA' }}</span>
            </div>
            <ChevronsUpDown class="ml-auto" />
          </UiSidebarMenuButton>
        </UiDropdownMenuTrigger>
        <UiDropdownMenuContent
          class="w-[--reka-dropdown-menu-trigger-width] min-w-56 rounded-lg"
          align="start"
          :side="isMobile ? 'bottom' : 'right'"
          :side-offset="4"
        >
          <UiDropdownMenuLabel class="text-muted-foreground text-xs"> Terminais </UiDropdownMenuLabel>
          <UiDropdownMenuItem
            v-for="(team, index) in terminals"
            :key="team.name"
            class="gap-2 p-2"
            @click="handleSwitchTerminal(team.slug)"
          >
            {{ team.name }}
            <UiDropdownMenuShortcut>⌘{{ index + 1 }}</UiDropdownMenuShortcut>
          </UiDropdownMenuItem>
        </UiDropdownMenuContent>
      </UiDropdownMenu>
    </UiSidebarMenuItem>
  </UiSidebarMenu>
  <div v-else class="text-muted-foreground px-4 py-2 text-xs">Nenhum terminal disponível</div>
</template>
