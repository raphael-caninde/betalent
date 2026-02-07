<script setup lang="ts">
import { ChevronRight, type LucideIcon } from 'lucide-vue-next'
import { useRoute } from 'vue-router'

defineProps<{
  items: {
    title: string
    url: string
    icon?: LucideIcon
    isActive?: boolean
    items?: {
      title: string
      url: string
      isActive?: boolean
    }[]
  }[]
}>()

const route = useRoute()

const colorsMenu: Record<string, string> = {
  dashboard: 'text-chart-1',
  servicos: 'text-primary',
  usuarios: 'text-violet-500',
  ferramentas: 'text-chart-2',
  empresas: 'text-violet-500',
  funcionarios: 'text-red-500',
  areas: 'text-secondary',
  'espacos-confinados': 'text-fuchsia-500',
}

function colorFromUrl(url: string) {
  const key = url.replace('/terminal/', '').toLowerCase()

  return colorsMenu[key]
}
</script>

<template>
  <UiSidebarGroup>
    <UiSidebarMenu>
      <UiCollapsible
        v-for="item in items"
        :key="item.title"
        as-child
        :default-open="route.path.startsWith(item.url) && item.items && item.items.length > 0"
        class="group/collapsible"
      >
        <UiSidebarMenuItem>
          <template v-if="item.items && item.items.length > 0">
            <UiCollapsibleTrigger as-child>
              <UiSidebarMenuButton :tooltip="item.title" :is-active="route.path.startsWith(item.url)">
                <component
                  :is="item.icon"
                  v-if="item.icon"
                  :class="route.path === item.url ? colorFromUrl(item.url) : 'text-black'"
                />
                <NuxtLink :to="item.url">
                  <span>{{ item.title }}</span>
                </NuxtLink>
                <ChevronRight
                  class="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"
                />
              </UiSidebarMenuButton>
            </UiCollapsibleTrigger>
            <UiCollapsibleContent>
              <UiSidebarMenuSub>
                <UiSidebarMenuSubItem v-for="subItem in item.items" :key="subItem.title">
                  <UiSidebarMenuSubButton as-child :is-active="route.path === subItem.url">
                    <NuxtLink :to="subItem.url">
                      <span>{{ subItem.title }}</span>
                    </NuxtLink>
                  </UiSidebarMenuSubButton>
                </UiSidebarMenuSubItem>
              </UiSidebarMenuSub>
            </UiCollapsibleContent>
          </template>
          <template v-else>
            <UiSidebarMenuButton :tooltip="item.title" as-child :is-active="route.path.startsWith(item.url)">
              <NuxtLink :to="item.url">
                <component
                  :is="item.icon"
                  v-if="item.icon"
                  :class="route.path.startsWith(item.url) ? colorFromUrl(item.url) : 'text-black'"
                />
                <span>{{ item.title }}</span>
              </NuxtLink>
            </UiSidebarMenuButton>
          </template>
        </UiSidebarMenuItem>
      </UiCollapsible>
    </UiSidebarMenu>
  </UiSidebarGroup>
</template>
