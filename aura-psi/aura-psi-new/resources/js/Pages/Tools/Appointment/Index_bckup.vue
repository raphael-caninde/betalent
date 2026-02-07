<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import CardNoPatientsCreated from "@/Pages/Components/CardNoPatientsCreated.vue";
import { CalendarIcon, CheckIcon } from "@heroicons/vue/outline";
import { usePage, router } from "@inertiajs/vue3";
import { computed, onMounted, onUnmounted, ref, watchEffect } from "vue";
import SessionCard from "./Components/SessionCard.vue";
import { toast } from "vue3-toastify";
import RescheduleModal from "./Components/RescheduleModal.vue";
import AllAppointmentsList from "./Components/AllAppointmentsList.vue";
import { isDark } from "@/Composables";
import ShowTutorial from "@/Pages/Components/ShowTutorial.vue";

const page = usePage();
const user = computed(() => page.props.auth.user);

const props = defineProps({
  todaysAppointments: {
    type: Array,
    default: [],
  },
  allAppointments: {
    type: Object,
    default: {},
  },
  calendarAppointments: {
    type: Array,
    default: [],
  },
  dateNow: String,
  activeView: {
    type: String,
    default: "daily_appointments",
  },
  allAppointments: {
    type: Object,
    default: {},
  },
  patients: {
    type: Array,
    default: [],
  },
});

const today = () => {
  let today = new Date();

  let formattedToday = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long", // Nome completo do dia da semana
    day: "2-digit", // Dois dígitos para o dia
    month: "2-digit", // Dois dígitos para o mês
    year: "numeric", // Ano completo
    timeZone: "America/Sao_Paulo", // Fuso horário brasileiro
  }).format(today);

  formattedToday =
    formattedToday.charAt(0).toUpperCase() + formattedToday.slice(1);
  return formattedToday;
};

const visibleSessionsCount = ref(3); // Defina quantas sessões mostrar inicialmente

const remainingSessions = computed(() => {
  return Math.max(
    props.todaysAppointments.length - visibleSessionsCount.value,
    0
  );
});

const showAllSessions = () => {
  visibleSessionsCount.value = props.todaysAppointments.length;
};

// Views
const views = {
  DAILY: "daily_appointments",
  CALENDAR: "calendar_appointments",
  MONTHLY: "monthly_appointments",
  ALL: "all_appointments",
};

// Iniciar com a view semanal
const currentView = ref(views.CALENDAR);

const goToView = (view) => {
  currentView.value = view;
};

// Atualizar sessão do calendário
const handleUpdateSession = async (event) => {
  //const loadingToast = toast.loading("Atualizando sessão...");

  // Formata a data e hora do evento
  const eventDate = new Date(event.start);
  const formattedDate = eventDate.toISOString().split("T")[0];
  const startTime = event.start.split(" ")[1].slice(0, 5);
  const endTime = event.end.split(" ")[1].slice(0, 5);

  if(confirm('Tem certeza que deseja reagendar a sessão? seu paciente será notificado sobre a nova data e horário.')){
    router.visit(route("sessions.reschedule.calendar.week", event.id), {
    method: "put",
    preserveScroll: true,
    preserveState: false, // Mudado para true para manter o estado
    data: {
      date: formattedDate,
      start_time: startTime,
      end_time: endTime,
    },

    onSuccess: () => {
      toast("Sessão atualizada com sucesso!", {
        position: toast.POSITION.TOP_RIGHT,
        type: toast.TYPE.SUCCESS,
      });

      // Recarregar apenas os dados necessários
      router.reload({
        only: ["daysOfWeek", "appointmentsThisWeek"],
        preserveScroll: true,
      });

    },
    onError: () => {
      toast("Erro ao atualizar sessão!", {
        position: toast.POSITION.TOP_RIGHT,
        type: toast.TYPE.ERROR,
      });
    },
 
  });
  }


};

//ScheduleX
const plugins = [
  createDragAndDropPlugin(),
  createResizePlugin(),
  createCurrentTimePlugin(),
//   createEventModalPlugin(),
];

// const statusText = (status) =>
//   ({
//     pending: "Presença não confirmada",
//     confirmed: "Confirmada",
//     cancelled: "Cancelada",
//     done: "Realizada",
// }[status]);

const formatEvents = (appointments) => {
  return appointments.map((appointment) => ({
    id: appointment.id,
    // title: statusText(appointment.status),
    title: appointment.patient.name,
    start: `${appointment.date} ${appointment.start_time}`,
    end: `${appointment.date} ${appointment.end_time}`,
    calendarId: appointment.status === "done" ? "done" : appointment.status,
    people: [],
    // people: [appointment.patient.name],
    patientName: appointment.patient.name,
    patient: appointment.patient,
    payment: appointment.payment,
    has_payment: (appointment.payment) ? true : false,
    notify_payment_at: (appointment.payment) ? appointment.payment.notify_payment_at : null,
    payment_automatic_reminder: (appointment.payment) ? appointment.payment.automatic_reminder : false,
    payment_id: (appointment.payment) ? appointment.payment.id : null,
    payment_status: (appointment.payment) ? appointment.payment.status : null,
    type: appointment.type,
    package: appointment.packages,
    date: appointment.date,
    status: appointment.status,
    start_time: appointment.start_time,
    calendar: true,
    end_time: appointment.end_time,
    notify_at: appointment.notify_at,
    notify_status: appointment.notify_status,
    automatic_reminder: appointment.automatic_reminder,
    observation: appointment.observation,
    // Dados adicionais que podem ser úteis
    description: (() => {
      switch (appointment.status) {
        case "pending":
          return "Aguardando confirmação";
        case "confirmed":
          return "Confirmada";
        case "cancelled":
          return "Sessão Cancelada";
        default:
          return "Pendente";
      }
    })(),
    phone: appointment.phone,
  }));
};

const rescheduleSessionData = ref({});

const isResponsive = ref(window.innerWidth <= 768);

const updateResponsive = () => {
  isResponsive.value = window.innerWidth <= 768;
};

onMounted(() => {
  updateResponsive(); // Chama a função ao montar o componente
  window.addEventListener("resize", updateResponsive);
});

onUnmounted(() => {
  window.removeEventListener("resize", updateResponsive);
});

const calendarApp = computed(() => {
    return createCalendar({
        views: [
            createViewWeek(),
            createViewMonthGrid(),
            createViewMonthAgenda(),
        ],
        defaultView: "week",
        dayBoundaries: {
            start: "06:00",
            end: "23:00",
        },
        locale: "pt-BR",
        isResponsive: isResponsive.value,
        isDark: isDark.value,
        weekOptions: {
            gridHeight: 1000,
        },
        events: formatEvents(props.calendarAppointments),
        calendars: {
            pending: {
                colorName: "pending",
                lightColors: {
                    main: "#FFAE00FB",
                    container: "#FFEE8FFF",
                    onContainer: "#806b00",
                },
                darkColors: {
                    main: "#FFCF68FB",
                    onContainer: "#131313FF",
                    container: "#FCD601FF",
                },
            },
            cancelled: {
                colorName: "cancelled",
                lightColors: {
                    main: "#ff4d4d",
                    container: "#ffe6e6",
                    onContainer: "#800000",
                },
                darkColors: {
                    main: "#ff8080",
                    onContainer: "#ffe6e6",
                    container: "#cc0000",
                },
            },
            confirmed: {
                colorName: "confirmed",
                lightColors: {
                    main: "#1cf9b0",
                    container: "#dafff0",
                    onContainer: "#004d3d",
                },
                darkColors: {
                    main: "#c0fff5",
                    onContainer: "#e6fff5",
                    container: "#42a297",
                },
            },
            done: {
                colorName: "done",
                lightColors: {
                    main: "#4f46e5",
                    container: "#eef2ff",
                    onContainer: "#312e81",
                },
                darkColors: {
                    main: "#6366f1",
                    onContainer: "#eef2ff",
                    container: "#4338ca",
                },
            },
        },
        callbacks: {
            onEventClick: (event) => {
                showRescheduleModal.value = true;
                rescheduleSessionData.value = event;
            },
            onEventUpdate: (event) => {
                handleUpdateSession(event);
            },
            onEventDrop: (event) => {
                handleUpdateSession(event);
            },
            onEventResize: (event) => {
                handleUpdateSession(event);
            },
            // onClickDateTime(dateTime) {
            //     console.log('onClickDateTime', dateTime) // e.g. 2024-01-01 12:37
            // },
        },
    }, plugins);
});

const showRescheduleModal = ref(false);

const reloadSessions = () => {
  router.reload({
    only: ["todaysAppointments", "allAppointments"],
  });
};
</script>

<template>
  <AuthenticatedLayout title="Sessões">
    <template #header>
      <div
        class="max-w-6xl mx-auto gap-4 flex flex-row items-center justify-between"
      >
        <h2 class="text-xl font-semibold leading-tight">Sessões</h2>

        <div class="flex items-center justify-end space-x-2">
          <ShowTutorial :video-url="null"/>

          <a :href="route('google.calendar.redirect')" class="dark:bg-dark-eval-1 dark:hover:bg-dark-eval-2 hover:bg-gray-100 hover:shadow-none cursor-pointer transition-colors duration-300 relative bg-white rounded-xl p-2 shadow-md" :title="user.google_calendar_access_token ? 'Google Calendar Conectado' : 'Conectar Google Calendar'">
            <svg xmlns="http://www.w3.org/2000/svg" class="size-6" preserveAspectRatio="xMidYMid" viewBox="0 0 256 262" id="google">
              <path fill="#4285F4" d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"></path>
              <path fill="#34A853" d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"></path>
              <path fill="#FBBC05" d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782"></path>
              <path fill="#EB4335" d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"></path>
            </svg>
            <div class="rounded-full absolute -top-1 -right-1.5">
              <svg v-if="user.google_calendar_access_token" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-5 text-green-500">
                <path fill-rule="evenodd" d="M8.603 3.799A4.49 4.49 0 0 1 12 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 0 1 3.498 1.307 4.491 4.491 0 0 1 1.307 3.497A4.49 4.49 0 0 1 21.75 12a4.49 4.49 0 0 1-1.549 3.397 4.491 4.491 0 0 1-1.307 3.497 4.491 4.491 0 0 1-3.497 1.307A4.49 4.49 0 0 1 12 21.75a4.49 4.49 0 0 1-3.397-1.549 4.49 4.49 0 0 1-3.498-1.306 4.491 4.491 0 0 1-1.307-3.498A4.49 4.49 0 0 1 2.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 0 1 1.307-3.497 4.49 4.49 0 0 1 3.497-1.307Zm7.007 6.387a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z" clip-rule="evenodd" />
              </svg>

              <svg v-else xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-5 text-red-500">
                <path fill-rule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25Zm-1.72 6.97a.75.75 0 1 0-1.06 1.06L10.94 12l-1.72 1.72a.75.75 0 1 0 1.06 1.06L12 13.06l1.72 1.72a.75.75 0 1 0 1.06-1.06L13.06 12l1.72-1.72a.75.75 0 1 0-1.06-1.06L12 10.94l-1.72-1.72Z" clip-rule="evenodd" />
              </svg>

            </div>
          </a>

          <Button
            v-if="props.patients.length > 0"
            :href="route('sessions.create')"
            variant="primary"
            class="items-center gap-2 max-w-xs"
            v-slot="{ iconSizeClasses }"
          >
            <CalendarIcon aria-hidden="true" :class="iconSizeClasses" />
            <span>Nova Sessão</span>
          </Button>
        </div>
      </div>
    </template>

    

    
    <div v-if="props.patients.length > 0" class="max-w-6xl mx-auto">
      <div v-if="Object.values(props.allAppointments).length > 0" class="w-full space-y-5">
        <div class="w-full">
          <div class="w-full grid grid-cols-3 gap-1 sm:gap-3">
            <button
              @click="goToView(views.DAILY)"
              :class="[
                'w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-2xl transition-all duration-300',
                currentView === views.DAILY
                  ? 'bg-aura_blue-main text-white shadow-md hover:bg-indigo-500 hover:shadow-none'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200 dark:text-gray-300 dark:hover:text-white dark:hover:bg-dark-eval-2',
              ]"
            >
              <span>Hoje</span>
            </button>

            <button
              @click="goToView(views.CALENDAR)"
              :class="[
                'w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-2xl transition-all duration-300',
                currentView === views.CALENDAR
                  ? 'bg-aura_blue-main text-white shadow-md hover:bg-indigo-500 hover:shadow-none'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200 dark:text-gray-300 dark:hover:text-white dark:hover:bg-dark-eval-2',
              ]"
            >
              <span>Calendário</span>
            </button>

            <button
              @click="goToView(views.ALL)"
              :class="[
                'w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-2xl transition-all duration-300',
                currentView === views.ALL
                  ? 'bg-aura_blue-main text-white shadow-md hover:bg-indigo-500 hover:shadow-none'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-200 dark:text-gray-300 dark:hover:text-white dark:hover:bg-dark-eval-2',
              ]"
            >
              <span>Todas</span>
            </button>
          </div>
        </div>

        <div class="w-full space-y-5">
          <!-- DAILY APPOINTMENTS -->
          <div v-show="currentView === views.DAILY" class="w-full space-y-3">
            <div class="w-full flex items-center justify-between">
              <p class="text-gray-600 font-semibold dark:text-gray-400">Hoje</p>
              <p class="text-gray-600 dark:text-gray-400">
                {{ today() }}
              </p>
            </div>

            <div
              v-if="props.todaysAppointments.length > 0"
              class="w-full space-y-3"
            >
              <!--SESSÕES DE HOJE-->
              <SessionCard
                v-for="(session, index) in props.todaysAppointments.slice(
                  0,
                  visibleSessionsCount
                )"
                :key="index.id"
                :session="session"
              />

              <!-- Botão Ver Mais -->
              <div v-if="remainingSessions > 0" class="text-center">
                <button
                  @click="showAllSessions"
                  class="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-transparent dark:bg-transparent hover:bg-gray-200 dark:hover:bg-dark-eval-2 rounded-xl transition-colors duration-200 border border-gray-200 dark:border-gray-700"
                >
                  <span class="font-semibold">Mais sessões</span>
                  <span
                    class="inline-flex items-center justify-center px-2 py-0.5 text-xs font-medium bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 rounded-full"
                  >
                    +{{ remainingSessions }}
                  </span>
                </button>
              </div>
            </div>

            <div v-else class="w-full">
              <div
                class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1"
              >
                <p class="text-center text-gray-600 dark:text-gray-400">
                  Sem sessões hoje 😎
                </p>
              </div>
            </div>
          </div>

          <!-- CALENDAR APPOINTMENTS -->
          <div v-show="currentView === views.CALENDAR" class="w-full space-y-2">
            <p class="text-gray-600 font-semibold dark:text-gray-400">
                Calendário
            </p>
      
            <div v-if="props.calendarAppointments.length > 0">
              <!--START COMPONENTE CALENDARIO-->
              <ScheduleXCalendar :calendar-app="calendarApp" :key="[isResponsive, isDark]"/>
          
              <RescheduleModal
                :show="showRescheduleModal"
                :session="rescheduleSessionData"
                @close="showRescheduleModal = false"
                @session-updated="reloadSessions"
              />
            </div>

            <div v-else class="max-w-5xl mx-auto">
              <div
                class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1"
              >
                <p class="text-center text-gray-600 dark:text-gray-400">
                  Não temos sessões agendadas para essa semana...
                </p>
              </div>
            </div>
          </div>

          <!-- MONTHLY APPOINTMENTS -->
          <div v-show="currentView === views.MONTHLY" class="w-full space-y-2">
            <p class="text-gray-600 font-semibold dark:text-gray-400">
                Sessões do mês
            </p>

            <!-- <ScheduleXCalendar :calendar-app="monthlyCalendarApp"/> -->
          </div>

          <!-- YEARLY APPOINTMENTS -->
          <div v-show="currentView === views.ALL" class="w-full space-y-3">
            <p class="text-gray-600 font-semibold dark:text-gray-400">
                Todas as suas sessões
            </p>
            <AllAppointmentsList :appointments="props.allAppointments" />
          </div>
        </div>
      </div>

      <div v-else class="w-full">
        <div
          class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1"
        >
          <p class="text-center text-gray-600 dark:text-gray-400">
            Você ainda não criou uma sessão. Clique no botão acima para fazer
            isso!
          </p>
        </div>
      </div>
    </div>
    <!-- <div v-if="false">
    </div> -->

    <div v-else class="max-w-6xl mx-auto">
      <CardNoPatientsCreated />
    </div>
    <!-- </div> -->
  </AuthenticatedLayout>
</template>

<style>
:root {
  --sx-color-primary: #4f46e5;
  --sx-color-on-primary: #fff;
}
</style>
