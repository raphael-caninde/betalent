<script setup lang="ts">
import type { SidebarProps } from '@/components/ui/sidebar'
import type { Component } from 'vue'
import { reactive, computed, ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useLoggedUserInfo } from '~/composables/user/use-logged-user-info'
import { authClient } from '~/lib/auth'
import {
  Map,
  SquareTerminal,
  UserPlus,
  ClipboardList,
  Building2,
  Wrench,
  ShieldAlert,
  UserCircle,
} from 'lucide-vue-next'
import NavSidebar from './nav-sidebar.vue'

const props = withDefaults(defineProps<SidebarProps>(), { collapsible: 'icon' })

const session = authClient.useSession()

const { role } = useLoggedUserInfo()

const isUserLoading = computed(() => {
  const sessLoading = 'status' in session ? session.status === 'loading' : false
  const roleMissing = !role?.value || String(role.value).trim() === ''
  return sessLoading || roleMissing
})

const isPrivileged = computed(() => {
  const r = (role?.value ?? '').toString().toUpperCase()
  return r === 'ADMINISTRATOR' || r === 'MAINTENANCE'
})

const route = useRoute()
const workspaceSlug = computed(() => route.params.workspace as string)

type NavItem = { title: string; url?: string; icon?: Component; isActive?: boolean; items?: NavItem[] }

function prefixWorkspaceSlug(items: NavItem[], slug: string) {
  return items
    .filter((item) => !!item.url)
    .map((item) => {
      const url = `/${slug}${item.url!.startsWith('/') ? item.url : `/${item.url}`}`
      const newItem: NavItem = { ...item, url }
      if (item.items?.length) newItem.items = prefixWorkspaceSlug(item.items, slug)
      return newItem
    })
}

const adminData = reactive({
  navMain: [
    { title: 'Dashboard', url: '/dashboard', icon: SquareTerminal },
    { title: 'Serviços', url: '/servicos', icon: ClipboardList },
    { title: 'Usuários', url: '/usuarios', icon: UserPlus },
  ],
  navItems: [
    { name: 'Ferramentas', url: '/ferramentas', icon: Wrench },
    { name: 'Empresas', url: '/empresas', icon: Building2 },
    { name: 'Funcionários', url: '/funcionarios', icon: UserCircle },
    { name: 'Áreas / Equipamentos', url: '/areas', icon: Map },
    { name: 'Espaços Confinados', url: '/espacos-confinados', icon: ShieldAlert },
  ],
})

const userData = reactive({
  navMain: [
    { title: 'Dashboard', url: '/dashboard', icon: SquareTerminal },
    { title: 'Serviços', url: '/servicos', icon: ClipboardList },
  ],
  navItems: [] as Array<{ name: string; url: string; icon?: Component }>,
})

const data = computed(() => (isPrivileged.value ? adminData : userData))

const allNavigations = computed<NavItem[]>(() => {
  const slug = workspaceSlug.value
  return [
    ...prefixWorkspaceSlug(data.value.navMain, slug),
    ...prefixWorkspaceSlug(
      data.value.navItems.map((item) => ({
        title: item.name,
        url: item.url,
        icon: item.icon,
        isActive: false,
        items: [],
      })),
      slug,
    ),
  ]
})
</script>

<template>
  <UiSidebar v-bind="props" class="no-print">
    <UiSidebarHeader>
      <UiTerminalSwitcher />
    </UiSidebarHeader>

    <UiSidebarContent>
      <!-- Enquanto usuário/role carrega, mostra um placeholder ou nada -->
      <template v-if="!isUserLoading">
        <NavSidebar :items="allNavigations" />
      </template>
      <template v-else>
        <div class="space-y-2 p-4">
          <div class="bg-muted/50 h-5 w-3/4 animate-pulse rounded" />
          <div class="bg-muted/50 h-5 w-2/3 animate-pulse rounded" />
          <div class="bg-muted/50 h-5 w-1/2 animate-pulse rounded" />
        </div>
      </template>
    </UiSidebarContent>

    <UiSidebarFooter>
      <UiNavUser
        :user="{
          name: session.data?.user?.name || '',
          email: session.data?.user?.email || '',
          image: session.data?.user?.image ?? '',
        }"
      />
    </UiSidebarFooter>

    <UiSidebarRail />
  </UiSidebar>
</template>

<style scoped>
@media print {
  .no-print {
    display: none !important;
  }
}
</style>
