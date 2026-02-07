<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import {usePage } from "@inertiajs/vue3";
import { computed } from "vue";
import {
  ClipboardCheckIcon,
  CurrencyDollarIcon,
  CubeIcon,
  PencilIcon,
  BellIcon,
} from "@heroicons/vue/outline";
import { Link } from "@inertiajs/vue3";
import IphoneMockup from "@/Pages/Components/IphoneMockup.vue";

const props = defineProps({
  notifications: {
    type: Array,
    default: [],
  },
})

const page = usePage();
const user = computed(() => page.props.auth.user);

//valores precisam ser igual aos definidos no Enum ToolNotificationEnum
const notificationIcons = {
  "Confirmação de Sessão": ClipboardCheckIcon,
  "Cobrança da Sessão": CurrencyDollarIcon,
  "Cobrança do Pacote": CubeIcon,
};

const replacePlaceholders = (message) => {
  const sampleData = {
    patient: "Maria",
    name: user.value.name,
    date: "15/02/2035",
    start_time: "14:30",
    appointment_value: "150.00",
    package_value: "350,00", // Valor formatado
    dates: "01/03, 08/03, 15/03", // Formato simplificado
    meet_conference_link: "https://meet.google.com/abc123",
  };

  return (
    message
      ?.replace(
        /\*\{(\w+)\}\*/g,
        (_, key) => `*${sampleData[key] || `{${key}}`}*`
      ) // Mantém asteriscos para negrito
      ?.replace(/\{(\w+)\}/g, (_, key) => sampleData[key] || `{${key}}`) // Substitui variáveis sem asteriscos
      ?.replace(/\*(.*?)\*/g, "<strong>$1</strong>") || ""
  ); // Converte asteriscos para negrito
};


</script>

<template>
  <AuthenticatedLayout title="Avisos">
    <div class="max-w-6xl mx-auto space-y-4">
      <div class="w-full rounded-2xl  p-4 space-y-2 dark:bg-dark-900">
        <div class="w-full flex items-center justify-center gap-2">
          <BellIcon class="w-8 h-8 text-primary-600 dark:text-primary-400" />
          <h1 class="text-2xl font-bold text-gray-900 dark:text-white">
            Avisos e Lembretes
          </h1>
        </div>

        <div class="text-center space-y-4">
          <p class="w-full text-center text-md text-gray-600 dark:text-gray-400">
            Personalize as mensagens automáticas que enviaremos aos seus pacientes
          </p>
        </div>
      </div>

      <!-- Notifications Grid -->
      <ul class="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <li
          v-for="notification in props.notifications"
          :key="notification.id"
        >
          <Link
            :href="route('notifications.edit', notification.id)"
            class="flex flex-col h-full p-6 dark:bg-dark-900"
            :aria-label="`Editar ${notification.description}`"
          >
            <component :is="notificationIcons[notification.description]" class="w-8 h-8 mx-auto mb-4 text-black dark:text-white"/>

            <h3
              class="text-lg text-gray-500 dark:text-gray-400 mb-4 text-center"
            >
              {{ notification.description }}
            </h3>

            <div class="w-auto flex items-center justify-center">
                <Button class="flex items-center justify-center space-x-2 rounded-xl shadow-lg" variant="primary">
                    <PencilIcon class="w-4" />
                    <p>Customizar</p>
                </Button>
            </div>

            <div class="mt-6">
              <div class="flex items-center justify-center hover:scale-105 transition-all duration-200">
               <IphoneMockup time="14:00" :message="replacePlaceholders(notification.message)" :notification="notification" />
              </div>
            </div>
          </Link>
        </li>
      </ul>
    </div>
  </AuthenticatedLayout>
</template>
