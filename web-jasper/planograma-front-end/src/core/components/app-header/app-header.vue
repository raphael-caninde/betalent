<script setup lang="tsx">
import { FlDocumentPercent, IoOutlineNotifications } from '@kalimahapps/vue-icons'
import useVuelidate from '@vuelidate/core'
import type { MenuItem } from 'primevue/menuitem'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

import { useGetMe } from '@/app/planograms/identity/model/hooks/use-get-me'
import { useLogout } from '@/app/planograms/identity/model/hooks/use-logout'
import { useUpdatePassword } from '@/app/planograms/identity/model/hooks/use-update-password'
import { IdentityValidators } from '@/app/planograms/identity/model/validators'
import { NotificationsHooksFactory } from '@/app/planograms/notification/model/hooks/notifications-hooks-factory'
import type { Notification } from '@/app/planograms/notification/model/models/notification'
import ValidityControlImage from '@/assets/images/web-jasper-black.png'
import TradeImage from '@/assets/images/web-jasper-orange.png'
import PlanogramsImage from '@/assets/images/web-jasper-white.png'
import AiChatIcon from '@/core/components/icons/ai-chat-icon.vue'
import ApplicationMenuIcon from '@/core/components/icons/application-menu-icon.vue'
import LogoIcon from '@/core/components/icons/logo-icon.vue'
import WhatsappIcon from '@/core/components/icons/whatsapp-icon.vue'
import { getTheme } from '@/core/infra/helpers/get-theme'
import { toggleTheme } from '@/core/infra/helpers/toggle-theme'
import { useAppSideMenuStore } from '@/core/stores/app-side-menu-store'

import { useVerifyUserGroup } from '../../model/hooks/use-verify-user-group'
import { Validators } from '../../model/validators'
import FormInputText from '../news/form-input-text.vue'
import RejectedPlanogramNotification, {
  type RejectedPlanogramParams
} from './rejected-planogram-notification.vue'

const router = useRouter()

const appSideMenuStore = useAppSideMenuStore()

const NotificationsTenant = NotificationsHooksFactory().tenant
const NotificationsWebjasper = NotificationsHooksFactory().webjasper

const { mutateAsync: updateNotifications } = NotificationsTenant.useUpdateNotifications()
const { mutateAsync: updateNotificationsWebjasper } =
  NotificationsWebjasper.useUpdateNotifications()

const { data: me, isLoading } = useGetMe()
const { isWebjasper } = useVerifyUserGroup()

const darkMode = ref(getTheme() === 'dark')
const modeLabel = () => {
  const text = darkMode.value ? 'Modo Claro' : 'Modo Escuro'
  return text
}

const { mutate: logout } = useLogout()
const itemsMenuUser = computed<MenuItem[]>(() => {
  return [
    {
      label: 'Usuário',
      icon: 'pi pi-user',
      command: () => router.push('/planogramas/usuario'),
      class: 'text-neutral-800 dark:text-neutral-200 font-medium text-base leading-6'
    },
    {
      label: 'Perfis de Acesso',
      icon: 'pi pi-users',
      command: () => router.push('/planogramas/perfis-de-acesso'),
      visible: () => {
        return me.value?.group.name === 'Admin' || me.value?.group.name === 'Admin Master'
      },
      class: 'text-neutral-800 dark:text-neutral-200 font-medium text-base leading-6'
    },
    {
      label: 'Empresa',
      icon: 'pi pi-building',
      command: () => {
        isWebjasper.value
          ? router.push('/planogramas/empresa')
          : router.push(`/planogramas/empresa/${me.value?.tenantId}`)
      },
      visible: () => {
        return me.value?.group.name === 'Admin' || me.value?.group.name === 'Admin Master'
      },
      class: 'text-neutral-800 dark:text-neutral-200 font-medium text-base leading-6'
    },
    {
      label: 'E-mails de Ruptura',
      icon: 'pi pi-envelope',
      command: () => router.push('/planogramas/email-ruptura'),
      visible: () => {
        return me.value?.group.name === 'Admin' || me.value?.group.name === 'Admin Master'
      },
      class: 'text-neutral-800 dark:text-neutral-200 font-medium text-base leading-6'
    },
    {
      label: 'Refazer senha',
      icon: 'pi pi-lock',
      command: () => {
        visible.value = true
      },
      visible: !me.value?.screens?.['Usuário']?.includes('Bloquear Redefinição de Senha'),
      class: 'text-neutral-800 dark:text-neutral-200 font-medium text-base leading-6'
    },
    {
      label: 'Sair',
      icon: 'pi pi-sign-out',
      command: () => logout(),
      class: 'text-neutral-800 dark:text-neutral-200 font-medium text-base leading-6'
    },
    {
      separator: true
    },
    {
      label: modeLabel,
      icon: darkMode.value
        ? 'pi pi-sun rounded-md border border-neutral-50 p-[3px]'
        : 'pi pi-moon rounded-md border border-neutral-400 p-[3px]',
      command: () => toggleTheme(darkMode),
      class: 'text-neutral-800 dark:text-neutral-200 font-medium text-base leading-6'
    }
  ]
})

const itemsMenuApps = ref([
  {
    label: 'SEUS APLICATIVOS',
    items: [
      {
        label: 'Planograma',
        srcImage: PlanogramsImage,
        command: () => {
          router.push('/planogramas/dashboard')
        }
      },
      {
        label: 'Trade Marketing',
        srcImage: TradeImage,
        command: () => {
          router.push('/trade/painel-de-desempenho')
        }
      },
      {
        label: 'Controle Validade',
        srcImage: ValidityControlImage,
        command: () => {
          router.push('/controle-validade/dashboard')
        }
      }
    ]
  }
])
const menuUser = ref()
const menuApps = ref()
const toggleMenuUser = (event: Event) => {
  menuUser.value.toggle(event)
}
const toggleMenuApps = (event: Event) => {
  menuApps.value.toggle(event)
}

const { data: notifications } = NotificationsTenant.useGetNotifications()
const { data: notificationsWebjasper } = NotificationsWebjasper.useGetNotifications()

watch([notifications, notificationsWebjasper], () => {
  let unreadMessagesNumber = 0

  const not = isWebjasper.value ? notificationsWebjasper.value : notifications.value

  not?.forEach(({ isRead }) => {
    if (isRead) return
    unreadMessagesNumber = unreadMessagesNumber + 1
  })

  unreadNotifications.value = unreadMessagesNumber
})

const notificationsModal = ref(false)
const markAsRead = ref(false)
const unreadNotifications = ref(0)
const readNotification = ref<number[]>()

onMounted(() => {
  document.addEventListener('click', (event) => {
    if ((event.target as HTMLElement).closest('.notification')) return
    notificationsModal.value = false
  })
})

async function handleUpdateNotifications(checkAll: boolean) {
  let notificationsRead

  if (!checkAll) {
    notificationsRead = readNotification!.value!.map((id) => {
      return { id }
    })

    if (isWebjasper.value) {
      await updateNotificationsWebjasper(notificationsRead)

      return
    }
    await updateNotifications(notificationsRead)
    return
  }

  notificationsRead = notifications!.value!.filter(({ isRead, id }) => {
    if (isRead) return
    return { id }
  })

  if (isWebjasper.value) {
    await updateNotificationsWebjasper(notificationsRead)
    return
  }

  await updateNotifications(notificationsRead)
}

function handleAI() {
  const script = document.createElement('script')
  script.id = 'chatbase-script'
  script.src = 'https://www.chatbase.co/embed.min.js'
  script.setAttribute('chatbotid', 'iRdmF1-QYy6N-3yM5HTSX')
  script.setAttribute('domain', 'www.chatbase.co')
  script.defer = true
  document.body.appendChild(script)

  setTimeout(() => {
    document.getElementById('chatbase-bubble-button')?.click()
  }, 1000)
}

const visible = ref(false)

const formState = ref({
  currentPassword: '',
  newPassword: '',
  confirmNewPassword: ''
})

const rules = computed(() => ({
  currentPassword: {
    required: Validators.required('Senha atual é necessário')
  },
  newPassword: {
    required: Validators.required('Nova senha é necessária'),
    minLength: IdentityValidators.passwordMinLength
  },
  confirmNewPassword: {
    required: Validators.required('Confirmação de nova senha é necessária'),
    minLength: IdentityValidators.passwordMinLength,
    sameAsNewPassword: IdentityValidators.sameAs(formState.value.newPassword)
  }
}))

const validateForm = useVuelidate(rules, formState)
const { mutateAsync: updatePassword } = useUpdatePassword()

async function onSubmit(e: Event) {
  e.preventDefault()
  const valid = await validateForm.value.$validate()
  if (!valid) return
  await updatePassword({
    actualPassword: formState.value.currentPassword,
    passwodConfirmation: formState.value.confirmNewPassword,
    password: formState.value.newPassword
  })
  visible.value = false
}

function resetDataDialog() {
  formState.value.currentPassword = ''
  formState.value.newPassword = ''
  formState.value.confirmNewPassword = ''
  validateForm.value.$reset()
}

const validatePlanogramVisible = ref(false)

function viewRejectedPlanogram(notification: Notification) {
  rejectedPlanogramParams.value = {
    companyId: notification.tenantId,
    planogramId: Number(notification.tenantEntityId),
    storeId: Number(notification.tenantStoreId),
    title: notification.title,
    message: notification.message
  }

  validatePlanogramVisible.value = true
}

const rejectedPlanogramParams = ref<RejectedPlanogramParams>({
  companyId: undefined,
  planogramId: undefined,
  storeId: undefined,
  title: undefined,
  message: undefined
})
</script>

<template>
  <header
    class="h-[102px] fixed top-0 w-full border-b border-b-neutral-200 bg-neutral-50 dark:bg-neutral-950 dark:border-b-neutral-800 px-6 flex items-center justify-between z-[999]"
  >
    <div v-if="!appSideMenuStore.isAppSideMenuHidden" class="flex items-center gap-2">
      <Button unstyled @click="appSideMenuStore.showAppSideMenu" class="md:hidden">
        <ApplicationMenuIcon height="30" class="fill-neutral-950 dark:fill-neutral-50" />
      </Button>
      <Button unstyled @click="toggleMenuApps" class="max-md:hidden z-[99999999]">
        <ApplicationMenuIcon height="30" class="fill-neutral-950 dark:fill-neutral-50" />
        <Menu ref="menuApps" id="overlay_tmenuapps" :model="itemsMenuApps" popup>
          <template #item="{ label, item }">
            <div class="flex items-center justify-start gap-6 cursor-pointer p-2">
              <img :src="item.srcImage" alt="Icon" class="h-8 w-8" />
              <span
                class="text-neutral-800 dark:text-neutral-200 font-medium text-base leading-6"
                >{{ label }}</span
              >
            </div>
          </template>
        </Menu>
      </Button>
      <LogoIcon class="h-[29px] max-md:h-[23px]" />
    </div>

    <div v-if="!appSideMenuStore.isAppSideMenuHidden" class="flex items-center gap-[22px]">
      <AiChatIcon
        height="36"
        class="dark:stroke-neutral-50 max-md:hidden cursor-pointer"
        @click="handleAI"
      />

      <WhatsappIcon
        height="25"
        class="stroke-neutral-950 fill-black dark:stroke-neutral-50 dark:fill-white max-md:hidden cursor-pointer"
      />

      <div class="relative flex notification">
        <button @click="notificationsModal = !notificationsModal" class="relative">
          <IoOutlineNotifications
            class="stroke-neutral-950 dark:stroke-neutral-50 cursor-pointer text-3xl"
          />
          <div
            v-if="unreadNotifications > 0"
            class="bg-danger-500 border border-neutral-200 absolute -top-1 -right-1 w-5 h-5 text-[8px] rounded-full flex items-center justify-center"
          >
            {{ unreadNotifications }}
          </div>
        </button>

        <div
          class="absolute bottom-0 w-[438px] h-[500px] !rounded-xl bg-neutral-50 dark:bg-neutral-950 translate-y-[105%] left-1/2 -translate-x-1/2 overflow-hidden !shadow-[2px_-1px_10px_0_rgba(255,255,255,0.1)] notification"
          v-if="notificationsModal"
        >
          <div class="h-full relative rounded-lg">
            <div class="px-6 py-9 flex justify-between">
              <p class="font-bold text-lg text-neutral-400">Notificações</p>

              <button
                v-if="!markAsRead"
                @click="markAsRead = true"
                class="text-orange-400 text-sm underline notification"
              >
                Marcar como lida
              </button>
              <button
                v-if="markAsRead"
                @click="markAsRead = false"
                class="text-orange-400 text-sm underline notification"
              >
                Cancelar
              </button>
            </div>

            <div class="h-[80%] overflow-auto" :class="[markAsRead && 'pb-20']">
              <div
                class="flex relative px-8 gap-2 items-center py-5 border-b border-neutral-400 dark:border-neutral-900"
                :class="[!notification.isRead && 'bg-orange-500 bg-opacity-10']"
                v-for="notification in isWebjasper ? notificationsWebjasper : notifications"
                :key="notification.id"
                @click="() => viewRejectedPlanogram(notification)"
              >
                <Checkbox
                  v-if="markAsRead && !notification.isRead"
                  v-model="readNotification"
                  :value="notification.id"
                />

                <div
                  class="min-w-11 min-h-11 rounded-full border border-neutral-200 dark:bg-neutral-950 dark:border-neutral-900 flex items-center justify-center"
                >
                  <FlDocumentPercent class="text-2xl text-orange-500" />
                </div>

                <div class="w-full">
                  <p class="text-neutral-600 font-semibold text-sm mb-1">
                    {{ notification.title }}
                  </p>
                  <div class="flex text-neutral-500 text-sm gap-2 justify-between w-full">
                    <p class="line-clamp-2">
                      {{ notification.message }}
                    </p>
                    <p>{{ notification.time }}</p>
                  </div>
                </div>

                <div
                  v-if="!notification.isRead"
                  class="w-3 h-3 rounded-full bg-orange-500 absolute left-2"
                />
              </div>
            </div>

            <div
              class="absolute w-full h-20 dark:!bg-neutral-950 bottom-0 flex justify-center items-center gap-10 px-6 py-4"
              v-if="markAsRead"
            >
              <Button
                label="Marcar como lidas"
                class="!rounded-full !px-5 font-medium h-10"
                @click="() => handleUpdateNotifications(false)"
              />

              <Button
                unstyled
                class="!px-5 text-primary-500 font-medium"
                @click="() => handleUpdateNotifications(true)"
                >Marcar todas<br />
                como lidas</Button
              >
            </div>
          </div>
        </div>
      </div>

      <div class="flex">
        <Button class="flex items-center gap-2" unstyled @click="toggleMenuUser">
          <Avatar
            icon="pi pi-user "
            class="mr-2 text-neutral-50 dark:text-neutral-950 w-20 h-20"
            size="large"
            shape="circle"
          />
          <Menu ref="menuUser" id="overlay_tmenu" :model="itemsMenuUser" popup />
          <p class="font-medium max-md:hidden">{{ isLoading ? '' : me?.name }}</p>
          <span class="max-md:hidden">
            <i class="pi pi-angle-down"></i>
          </span>
        </Button>
      </div>
    </div>

    <div
      v-if="appSideMenuStore.isAppSideMenuHidden"
      class="flex items-center justify-between w-full"
    >
      <Button icon="pi pi-times" unstyled @click="appSideMenuStore.hideAppSideMenu" />
      <LogoIcon class="h-[29px] max-md:h-[23px]" />
    </div>
  </header>
  <Popover ref="notificationsRef">
    <div class="w-[438px]">Notificações</div>
  </Popover>

  <Dialog v-model:visible="visible" modal class="!rounded-lg w-[480px]" @hide="resetDataDialog">
    <template #header>
      <p class="font-semibold">Redefinir Senha</p>
    </template>

    <form @submit="onSubmit">
      <FormInputText
        label="Senha Atual"
        placeholder="Digite a senha..."
        type="password"
        v-model="validateForm.currentPassword.$model"
        :error-message="validateForm?.currentPassword?.$errors[0]?.$message?.toString()"
      />

      <FormInputText
        label="Nova Senha"
        placeholder="Digite a senha..."
        type="password"
        v-model="validateForm.newPassword.$model"
        :error-message="validateForm?.newPassword?.$errors[0]?.$message?.toString()"
      />

      <FormInputText
        label="Confirmar Nova Senha"
        placeholder="Digite a senha..."
        type="password"
        v-model="validateForm.confirmNewPassword.$model"
        :error-message="validateForm?.confirmNewPassword?.$errors[0]?.$message?.toString()"
      />

      <div class="flex gap-8 h-10 mt-10">
        <Button
          label="Cancelar"
          @click="visible = false"
          class="!rounded-full w-full !bg-transparent textColor !border-neutral-500"
        />
        <Button label="Redefinir senha" class="!rounded-full w-full" type="submit" />
      </div>
    </form>
  </Dialog>

  <RejectedPlanogramNotification
    v-model:validate-planogram-visible="validatePlanogramVisible"
    v-model:rejected-planogram-params="rejectedPlanogramParams"
  />
</template>
