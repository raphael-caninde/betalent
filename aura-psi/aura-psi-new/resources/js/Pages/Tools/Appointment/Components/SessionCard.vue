<script setup>
import {
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  DotsVerticalIcon,
  CalendarIcon,
  PaperAirplaneIcon,
} from "@heroicons/vue/outline";
import Dropdown from "@/Components/Dropdown.vue";
import DropdownLink from "@/Components/DropdownLink.vue";
import { ref, computed } from "vue";
import { router } from "@inertiajs/vue3";
import { toast } from "vue3-toastify";
import RescheduleModal from "./RescheduleModal.vue";
import { calculateDuration, complexFormatDate } from "@/Composables/AuraUtils";

const props = defineProps({
  session: {
    type: Object,
    required: true,
  },
  patient: {
    type: Object,
    default: {},
  },
  showDateBelowName: {
    type: Boolean,
    default: false
  },
  selected: {
    type: Boolean,
    default: false
  }
});

const showRescheduleModal = ref(false);

const emit = defineEmits(["toggleDone"]);

const statusColors = {
  pending: {
    bg: "bg-yellow-200 dark:bg-yellow-600 ",
    text: "text-yellow-600 dark:text-white",
    border: "border border-yellow-200 dark:border-yellow-800",
    icon: "text-yellow-500 dark:text-white",
  },
  confirmed: {
    bg: "bg-emerald-100 dark:bg-emerald-700 ",
    text: "text-emerald-600 dark:text-white",
    border: "border border-emerald-200 dark:border-emerald-800",
    icon: "text-emerald-500 dark:text-white",
  },
  cancelled: {
    bg: "bg-red-200 dark:bg-red-300 ",
    text: "text-red-600 dark:text-white",
    border: "border border-red-200 dark:border-red-800",
    icon: "text-red-500 dark:text-white",
  },
  done: {
    bg: "bg-indigo-100 dark:bg-indigo-800",
    text: "text-indigo-600 dark:text-white",
    border: "border border-indigo-200 dark:border-indigo-400",
    icon: "text-indigo-500 dark:text-white",
  },
};

const statusText = computed(() =>
({
  pending: "Aguardando confirmação",
  confirmed: "Confirmada",
  cancelled: "Cancelada",
  done: "Realizada",
}[props.session.status])
);

const getNotifyStatusTitle = (status) => {
  switch (status) {
    case "processing":
      return "Confirmação de presença aguardando para ser enviada";
    case "done":
      return "Confirmação de presença enviada com sucesso";
    case "failed":
      return "Falha ao enviar confirmação de presença";
    default:
      return "";
  }
};

const handleConfirmAction = (message, action) => {
  if (confirm(message)) {
    const loading = toast.loading("Processando...");
    return action(loading);
  }
};

const handleCancel = () => {
  handleConfirmAction(
    "Tem certeza que deseja cancelar a sessão?",
    (loading) => {
      router.visit(route("sessions.cancel", props.session.id), {
        method: "put",
        preserveScroll: true,
        preserveState: true,
        onSuccess: () => {
          toast.remove(loading);
          toast.success("Sessão cancelada com sucesso!");
        },
        onError: () => {
          toast.remove(loading);
          toast.error(
            "Erro ao cancelar a sessão, se o problema persistir, contate o suporte."
          );
        },
      });
    }
  );
};

const processingToggleDone = ref(false);

const toggleSessionDone = (sessionId, status) => {
  processingToggleDone.value = true;
  router.visit(route("sessions.toggleDone", sessionId), {
    method: "put",
    data: {
      status: status,
    },
    preserveScroll: true,
    preserveState: true,
    onSuccess: () => {
      processingToggleDone.value = false;
    },
    onError: () => {
      toast.error(
        "Erro ao atualizar a sessão, se o problema persistir, contate o suporte."
      );
      processingToggleDone.value = false;
    },
  });
};

const handleDeleteSession = () => {
  handleConfirmAction("Tem certeza que deseja excluir a sessão? O pagamento atrelado à ela também será excluído.", (loading) => {
    router.visit(route("sessions.destroy", props.session), {
      method: "delete",
      replace: true,
      preserveScroll: true,
      preserveState: true,
      onSuccess: () => {
        toast.remove(loading);
        toast.success("Sessão excluída com sucesso!");
      },
      onError: () => {
        toast.remove(loading);
        toast.error(
          "Erro ao excluir a sessão, se o problema persistir, contate o suporte."
        );
      },
    });
  });
};

const sessionType = computed(() => {
  if (props.session.type === "individual") {
    return {
      label: "Avulsa",
      isPackage: false,
    };
  }
  return {
    label: "Pacote",
    isPackage: true,
    packageId: props.session.id,
  };
});

function getFirstAndLastName(name) {
  const parts = name.trim().split(/\s+/);
  const toTitleCase = (word) =>
    word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
  if (parts.length === 1) {
    return toTitleCase(parts[0]);
  }
  return `${toTitleCase(parts[0])} ${toTitleCase(parts[parts.length - 1])}`;
}

const notifySessionProcessing = ref(false);
function notifySession() {
  notifySessionProcessing.value = true;

  if (confirm("O lembrete dessa sessão está programado para ser enviado: " + complexFormatDate(props.session.notify_at, true) + ".\nTem certeza que deseja enviar o lembrete agora?")) {
    router.visit(route('sessions.notify', props.session), {
      method: 'post',
      preserveScroll: true,
      preserveState: true,
      onSuccess: () => {
        toast.info("Lembrete enviado com sucesso!");
        notifySessionProcessing.value = false;
      },
      onError: () => {
        toast.error("Erro ao enviar lembrete, se o problema persistir entre em contato com o suporte.");
        notifySessionProcessing.value = false;
      },
      onFinally: () => {
        notifySessionProcessing.value = false;
      }
    });
  } else {
    notifySessionProcessing.value = false;
  }
}

const isAppointmentDone = computed(() => {
  return props.session.presence == true;
})

const hasPackage = computed(() => {
  return (props.session.type === 'package' && props.session.packages) 

})

</script>

<template>
  <div class="group relative overflow-hidden rounded-2xl transition-all duration-300" :class="[
    isAppointmentDone
      ? 'bg-transparent shadow-none border border-gray-200 dark:border-gray-700'
      : 'bg-white shadow-md dark:bg-dark-eval-1',
  ]">
    <div class="p-4 space-y-5">
      <!-- Cabeçalho da sessão -->
      <div class="w-full space-y-5 sm:space-y-4">
        <div class="text-xs text-gray-500 dark:text-gray-400">
                #ID: {{ props.session.id }}
        </div>
        <div class="w-full flex items-center justify-between">
          
          <div class="flex items-center gap-3">
       
            <div>
              <h3 class="font-semibold text-gray-900 dark:text-white">
                {{ getFirstAndLastName(props.session.patient.name) }}
              </h3>
              <small v-if="props.showDateBelowName" class="text-gray-500 dark:text-gray-400">{{
                complexFormatDate(props.session.date)
              }}</small>
            </div>
          </div>

          <div class="flex items-center justify-end space-x-1">
            <div>
              <p v-show="props.session.type === 'package'"
                class="text-xs px-2 py-1 rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-white">
                Pacote
              </p>
              <p v-show="props.session.type === 'individual'"
                class="text-xs px-2 py-1 rounded-lg bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-white">
                Avulsa
              </p>

            </div>
           

       

            <!-- DROPDOWN OF DOTSVERTICALICON -->
            <Dropdown align="right" width="64">
              <template #trigger>
                <DotsVerticalIcon class="w-5 text-gray-700 dark:text-gray-400 cursor-pointer" />
              </template>

              <template #content>
                <DropdownLink v-show="props.session.status !== 'cancelled' &&
                  props.session.status !== 'done'
                  " @click="handleCancel()" :href="''">
                  Cancelar sessão
                </DropdownLink>

                <DropdownLink v-if="hasPackage" :href="route('package.show', props.session.packages[0].id)">
                  Ver {{ props.session.packages[0].title }}
                </DropdownLink>

                <DropdownLink :href="route('patients.sessions', props.session.patient.id)">
                  Ver todas as sessões de {{ props.session.patient.name.split(' ')[0] }}
                </DropdownLink>

                <DropdownLink href="#" @click="handleDeleteSession()" method="get" as="button"
                  class="text-red-500 dark:hover:text-red-500 dark:text-red-400">
                  Excluir sessão
                </DropdownLink>
              </template>
            </Dropdown>
          </div>
        </div>

        <div class="w-full flex items-center justify-between">
          <div class="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
            <ClockIcon class="h-4 w-4" />
            <span class="cursor-" title="Inicio">
              {{ props.session.start_time }}
            </span>
            <span class="text-gray-300 dark:text-gray-600">|</span>
            <span class="cursor-" title="Duração">{{
              calculateDuration(
                props.session.start_time,
                props.session.end_time
              )
            }}</span>
          </div>

          <span class="items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-medium inline-flex" :class="[
            statusColors[props.session.status].bg,
            statusColors[props.session.status].text,
            statusColors[props.session.status].border,
          ]">
            {{ statusText }}
          </span>
        </div>
      </div>

      <div v-if="props.session.automatic_reminder"
        class="w-auto mb-4 rounded-xl bg-gray-100 p-3 dark:bg-dark-eval-3 dark:border dark:border-gray-600 space-y-2"
        :class="{
          'bg-transparent dark:bg-transparent border border-gray-200 dark:border-gray-500': props.session.status === 'done',
        }">
        <div class="flex flex-col gap-1">
          <p v-if="props.session.status === 'cancelled'"
            class="w-auto text-xs font-medium text-gray-500 dark:text-gray-400">
            Sessão cancelada
          </p>

          <div v-else class="gap-2 space-y-1">
            <p class="w-auto text-xs font-medium text-gray-500 dark:text-gray-400">
              {{ session.notify_status === 'cancelled' ? 'Lembrete cancelado' :
                session.notify_status === 'processing' ? 'Confirmação de presença será enviada em:' :
                  session.notify_status === 'done' ? 'Confirmação de presença entregue' :
                    'Falha ao enviar notificação' }}
            </p>

            <div class="w-full flex items-center justify-between gap-2">
              <div class="w-full flex items-center justify-start gap-2">
                <span class="text-sm text-gray-700 dark:text-gray-300">
                  {{ complexFormatDate(props.session.notify_at, true) }}
                </span>

                <span class="flex items-center gap-2" :title="getNotifyStatusTitle(props.session.notify_status)">
                  <span class="relative flex h-2.5 w-2.5">
                    <span class="absolute inline-flex h-full w-full rounded-full opacity-75" :class="{
                      'animate-ping bg-amber-400':
                        props.session.notify_status === 'processing',
                      'bg-emerald-400': props.session.notify_status === 'done',
                      'bg-red-400': props.session.notify_status === 'failed',
                    }"></span>
                    <span class="relative inline-flex rounded-full h-2.5 w-2.5" :class="{
                      'bg-amber-400':
                        props.session.notify_status === 'processing',
                      'bg-emerald-400': props.session.notify_status === 'done',
                      'bg-red-400': props.session.notify_status === 'failed',
                    }"></span>
                  </span>
                </span>
              </div>

              <button @click="notifySession()" :disabled="notifySessionProcessing"
                class="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-all duration-300 :hover:bg-gray-200 dark:hover:bg-gray-900 rounded-md p-1"
                title="Enviar um lembrete de sessão para o paciente">
                <!--exibir loading se estiver processando-->
                <div v-if="notifySessionProcessing" class="flex items-center justify-center gap-2">
                  <div class="w-4 h-4 border-t-2 border-b-2 border-primary-500 rounded-full animate-spin"></div>
                </div>
                <PaperAirplaneIcon v-else class="size-4 rotate-90" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <div v-else class="w-auto mb-4 rounded-xl p-3 border-2 border-gray-200 border-dashed dark:border-gray-500">
        <p class="w-full text-start text-sm text-gray-500 dark:text-gray-400">
          Confirmação de presença desativada
        </p>
      </div>

      <!-- Ações -->
      <div class="w-full flex items-center sm:justify-end justify-between gap-2">
        <button v-if="props.session.status !== 'done'" title="Reagendar sessão" @click="showRescheduleModal = true"
          :disabled="processingToggleDone" :class="{ 'opacity-50 cursor-not-allowed': processingToggleDone }"
          class="w-auto flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-dark-eval-2 duration-300">
          <CalendarIcon class="h-4 w-4" />
          <span>Reagendar</span>
        </button>

        <div v-if="props.session.status !== 'cancelled'">
          <button v-if="!isAppointmentDone" @click="toggleSessionDone(props.session.id, 'done')"
            :disabled="processingToggleDone" :class="{ 'opacity-50 cursor-not-allowed': processingToggleDone }"
            class="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-aura_blue-main px-4 py-2.5 text-sm font-medium text-white transition-colors duration-300 hover:bg-aura_blue-dark"
            title="Marcar sessão como realizada">
            <img src="/img/icon-loading-white.svg" v-show="processingToggleDone" class="w-4 h-4" />
            <CheckCircleIcon v-show="!processingToggleDone" class="h-4 w-4" />
            <span v-show="!processingToggleDone">Marcar como realizada</span>
            <span v-show="processingToggleDone">Aguarde...</span>
          </button>

          <button v-else @click="
            toggleSessionDone(
              props.session.id,
              props.session.status === 'done' ? 'pending' : props.session.status
            )
            " :disabled="processingToggleDone" :class="{ 'opacity-50 cursor-not-allowed': processingToggleDone }"
            class="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-700"
            title="Marcar sessão como não realizada">
            <img src="/img/icon-loading-white.svg" v-show="processingToggleDone" class="w-4 h-4" />
            <XCircleIcon v-show="!processingToggleDone" class="h-4 w-4" />
            <span v-show="!processingToggleDone">Marcar como não realizada</span>
            <span v-show="processingToggleDone">Aguarde...</span>
          </button>
        </div>
      </div>
    </div>

    <RescheduleModal :show="showRescheduleModal" :session="props.session" @close="showRescheduleModal = false" />
  </div>
</template>
