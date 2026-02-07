<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import RedirectBackButton from "@/Pages/Components/RedirectBackButton.vue";
import { ref, computed, onMounted, onBeforeUnmount } from "vue";
import { router, usePage } from "@inertiajs/vue3";
import { toast } from "vue3-toastify";
import { CalendarIcon } from "@heroicons/vue/outline";
import PatientAppointmentsList from "./Components/PatientAppointmentsList.vue";
import Button from "@/Components/Button.vue";

const page = usePage();
const user = computed(() => page.props.auth.user);
const pageProps = computed(() => page.props);

const props = defineProps({
  patient: Object,
  appointments: Object,
  packages: Object,
});

// Função para enviar lembrete manualmente
function sendReminder(appointment) {
  appointment.isProcessing = true;
  router.visit(route("sessions.notify"), {
    method: "post",
    data: appointment,
    preserveState: true,
    preserveScroll: true,
    onSuccess: () => {
      appointment.isProcessing = true;
      toast(`Lembrete da sessão de ${formatDate(appointment.date)} foi enviado!`, {
        autoClose: 4000,
        position: toast.POSITION.TOP_RIGHT,
        type: toast.TYPE.INFO,
      });
    },
    onError: () => {
      appointment.isProcessing = false;
      toast(`${pageProps.value.errors[0]}`, {
        autoClose: 6000,
        position: toast.POSITION.TOP_RIGHT,
        type: toast.TYPE.ERROR,
      });
    },
  });
}

// Configuração do WebSocket
const listenForEvent = () => {
  window.Echo.private(`Processed.Notify.Whatsapp.${user.value.id}`).listen(
    "ProcessedNotifyWhatsapp",
    (e) => {
      const appointment = props.appointments.data.find(
        (a) => a.id === e.appointment_id
      );
      if (appointment) {
        appointment.isProcessing = false;
        const message = e.status
          ? `O lembrete de sessão foi entregue com sucesso para o(a) paciente ${props.patient.name}`
          : `Não foi possível entregar o lembrete de sessão. Se o problema persistir, entre em contato com o suporte.`;

        toast(message, {
          autoClose: 4000,
          position: toast.POSITION.TOP_RIGHT,
          type: e.status ? toast.TYPE.SUCCESS : toast.TYPE.ERROR,
        });
      }
    }
  );
};

onMounted(() => listenForEvent());
onBeforeUnmount(() => {
  window.Echo.private(`Processed.Notify.Whatsapp.${user.value.id}`)
    .stopListening("ProcessedNotifyWhatsapp");
});

const formatDate = (rawDate, withHours) => {
  const [date, hours] = rawDate.split(" ");
  const [year, month, day] = date.split("-");
  return withHours
    ? `${day}/${month}/${year} às ${hours.slice(0, 5)}`
    : `${day}/${month}/${year}`;
};

const hasContent = computed(() => {
    if(props.appointments.length > 0) {
        return true;
    }

    if (props.packages.length > 0){
        return true
    }

    return false;
});
</script>

<template>
  <AuthenticatedLayout :title="'Sessões de ' + props.patient.name.split(' ')[0]">
    <div class="max-w-2xl mx-auto space-y-4">
      <div class="w-full flex items-center justify-between">
        <RedirectBackButton
            type="left"
            :outline="false"
            :default-previous-route="route('sessions.index')"
        />

        <Button

            :href="route('sessions.create')"
            variant="primary"
            class="items-center gap-2 max-w-xs"
            v-slot="{ iconSizeClasses }"
            >
            <CalendarIcon aria-hidden="true" :class="iconSizeClasses" />
            <span>Nova Sessão</span>
        </Button>
      </div>

      <div v-if="hasContent">
        <h1 class="text-center text-3xl font-bold text-gray-900 dark:text-white">
          {{ patient.name }}
        </h1>
      </div>

      <div v-if="hasContent" class="w-full rounded-2xl">
        <div class="w-full">
          <PatientAppointmentsList
            :appointments="props.appointments"
            :packages="props.packages"
            :use-search="true"
            :list-order="'desc'"
            :patient="patient"
          />
        </div>
      </div>

      <div
        v-else
        class="text-center py-12 bg-white shadow-md dark:bg-dark-eval-1 rounded-2xl"
      >
        <div class="max-w-sm mx-auto">
          <svg
            class="w-12 h-12 mx-auto text-gray-400"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            />
          </svg>
          <h3 class="mt-4 text-lg font-medium text-gray-900 dark:text-white">
            Nenhuma informação disponível
          </h3>
          <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Não existem sessões cadastradas para
            {{ props.patient.name.split(" ")[0] }}.
          </p>
        </div>
      </div>
    </div>
  </AuthenticatedLayout>
</template>
