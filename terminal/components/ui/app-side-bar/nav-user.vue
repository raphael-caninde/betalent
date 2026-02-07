<script setup lang="ts">
import { useSidebar } from '../sidebar'
import { BadgeCheck, Bell, ChevronsUpDown, LogOut } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { authClient } from '@/lib/auth'

const { isMobile } = useSidebar()

const router = useRouter()

const props = defineProps<{
  user: {
    name: string
    email: string
    image: string
  }
}>()

const userInitials = computed(() => {
  return props.user.name
    .split(' ')
    .map((name) => name[0])
    .join('')
})

async function handleLogout() {
  await authClient.signOut({
    fetchOptions: {
      onSuccess: () => {
        toast('Você foi desconectado com sucesso.', {
          description: `Você será redirecionado para a página de login.`,
          duration: 5000,
        })
        router.push('/entrar')
      },
    },
  })
}
</script>
<template>
  <UiSidebarMenu>
    <UiSidebarMenuItem>
      <UiDropdownMenu>
        <UiDropdownMenuTrigger as-child>
          <UiSidebarMenuButton
            size="lg"
            class="data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
          >
            <UiAvatar class="h-8 w-8 rounded-lg">
              <UiAvatarImage :src="props.user.image" :alt="props.user.name" />
              <UiAvatarFallback class="rounded-lg">
                {{ userInitials }}
              </UiAvatarFallback>
            </UiAvatar>
            <div class="grid flex-1 text-left text-sm leading-tight">
              <span class="truncate font-medium">{{ props.user.name }}</span>
              <span class="truncate text-xs">{{ props.user.email }}</span>
            </div>
            <ChevronsUpDown class="ml-auto size-4" />
          </UiSidebarMenuButton>
        </UiDropdownMenuTrigger>
        <UiDropdownMenuContent
          class="w-[--reka-dropdown-menu-trigger-width] min-w-56 rounded-lg"
          :side="isMobile ? 'bottom' : 'right'"
          align="end"
          :side-offset="4"
        >
          <UiDropdownMenuLabel class="p-0 font-normal">
            <div class="flex items-center gap-2 px-1 py-1.5 text-left text-sm">
              <UiAvatar class="h-8 w-8 rounded-lg">
                <UiAvatarImage :src="props.user.image" :alt="props.user.name" />
                <UiAvatarFallback class="rounded-lg"> CN </UiAvatarFallback>
              </UiAvatar>
              <div class="grid flex-1 text-left text-sm leading-tight">
                <span class="truncate font-semibold">{{ props.user.name }}</span>
                <span class="truncate text-xs">{{ props.user.email }}</span>
              </div>
            </div>
          </UiDropdownMenuLabel>
          <UiDropdownMenuSeparator />
          <UiDropdownMenuGroup>
            <!-- <UiDropdownMenuItem>
              <BadgeCheck />
              Conta
            </UiDropdownMenuItem>
            <UiDropdownMenuItem>
              <Bell />
              Notificações
            </UiDropdownMenuItem> -->
          </UiDropdownMenuGroup>
          <UiDropdownMenuSeparator />
          <UiDropdownMenuItem class="cursor-pointer" variant="destructive" @click="handleLogout">
            <LogOut />
            Sair
          </UiDropdownMenuItem>
        </UiDropdownMenuContent>
      </UiDropdownMenu>
    </UiSidebarMenuItem>
  </UiSidebarMenu>
</template>
