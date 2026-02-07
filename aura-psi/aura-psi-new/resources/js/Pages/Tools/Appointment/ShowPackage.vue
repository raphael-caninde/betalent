<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import RedirectBackButton from "@/Pages/Components/RedirectBackButton.vue";
import Checkbox from "@/Components/FormComponentes/Checkbox.vue";
import { router, useForm, usePage } from "@inertiajs/vue3";
import { toast } from "vue3-toastify";
import {
  update,
  destroy,
  destroyStatus,
  destroyId,
} from "@/Composables/inertiaCrud";
import {
  BellIcon,
  TrashIcon,
  PencilIcon,
  UserIcon,
  CurrencyDollarIcon,
  CalendarIcon,
  DocumentTextIcon,
  CubeIcon,
  CreditCardIcon,
  InformationCircleIcon,
  CheckIcon,
  PlusIcon,
  PaperAirplaneIcon,
  XIcon,
  ClockIcon,
  ExclamationIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  XCircleIcon,
  BanIcon,
} from "@heroicons/vue/outline";
import { computed, ref } from "vue";
import PatientAppointmentsList from "./Components/PatientAppointmentsList.vue";
import SessionCard from "./Components/SessionCard.vue";
import Modal from "@/Components/Modal.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import InputError from "@/Components/FormComponentes/InputError.vue";
import AddSessionModal from "./Components/AddSessionModal.vue";
import { TransitionGroup } from "vue";
import { split } from "postcss/lib/list";

const props = defineProps({
  package: Object,
  patient: Object,
  appointments: Array,
  billing_follow_up: Object,
  due_follow_up: Object,
});

function destroyPackage(data) {
  if (confirm("Deseja realmente excluir o pacote?")) {
    router.delete(route("package.destroy", data), {
      method: "delete",
      data: data,
      replace: false,
      preserveState: true,
      preserveScroll: true,
      only: [],
      onSuccess: (page) => {
        if (page.props.flash.error) {
          toast(page.props.flash.error, {
            autoClose: 6000,
            position: toast.POSITION.TOP_RIGHT,
            type: toast.TYPE.ERROR,
          });
        } else {
          toast(`Pacote Excluido com sucesso!`, {
            autoClose: 4000,
            position: toast.POSITION.TOP_RIGHT,
            type: toast.TYPE.INFO,
          });
        }
      },
      onError: () => {
        toast(`${pageProps.value.errors[0]}`, {
          autoClose: 6000,
          position: toast.POSITION.TOP_RIGHT,
          type: toast.TYPE.ERROR,
        });
      },
    });
  }
}

const formatDate = (rawDate, withHours) => {
  if (!rawDate) return "";
  const [date, hours] = rawDate.split(" ");
  const [year, month, day] = date.split("-");

  if (withHours) {
    return `${day}/${month}/${year} às ${hours.slice(0, 5)}`;
  }

  return `${day}/${month}/${year}`;
};

const notificationStatus = computed(() => {
  if (!props.package.notify_payment_at) return null;

  if (props.package.notified === 'pending') {
    return {
      type: 'initial',
      status: 'pending',
      label: 'Primeira cobrança'
    };
  }
  else if (props.package.notified === 'failed') {
    return {
      type: 'initial',
      status: 'failed',
      label: 'Primeira cobrança'
    };
  }
  else if (props.package.notified === 'done') {
    if (!props.billing_follow_up) {
      if (!props.due_follow_up) {
        return {
          type: 'all_done',
          status: 'done',
          label: 'Todas as cobranças'
        };
      }
      else if (props.due_follow_up.notify_status === 'pending') {
        return {
          type: 'due_date',
          status: 'pending',
          label: 'Vencimento da cobrança'
        };
      }
      else if (props.due_follow_up.notify_status === 'failed') {
        return {
          type: 'due_date',
          status: 'failed',
          label: 'Vencimento da cobrança'
        };
      }
      else if (props.due_follow_up.notify_status === 'done') {
        return {
          type: 'all_done',
          status: 'done',
          label: 'Todas as cobranças'
        };
      }
    }
    else {
      if (props.billing_follow_up.notify_status === 'pending') {
        return {
          type: 'follow_up',
          status: 'pending',
          label: 'Reenvio da cobrança'
        };
      }
      else if (props.billing_follow_up.notify_status === 'failed') {
        return {
          type: 'follow_up',
          status: 'failed',
          label: 'Reenvio da cobrança'
        };
      }
      else if (props.billing_follow_up.notify_status === 'done') {
        if (!props.due_follow_up) {
          return {
            type: 'all_done',
            status: 'done',
            label: 'Todas as cobranças'
          };
        }
        else if (props.due_follow_up.notify_status === 'pending') {
          return {
            type: 'due_date',
            status: 'pending',
            label: 'Vencimento da cobrança'
          };
        }
        else if (props.due_follow_up.notify_status === 'failed') {
          return {
            type: 'due_date',
            status: 'failed',
            label: 'Vencimento da cobrança'
          };
        }
        else if (props.due_follow_up.notify_status === 'done') {
          return {
            type: 'all_done',
            status: 'done',
            label: 'Todas as cobranças'
          };
        }
      }
    }
  }

  return {
    type: 'unknown',
    status: props.package.notified || 'pending',
    label: 'Acesse o financeiro para criar as cobranças.'
  };
});

const getNotificationTitle = (status) => {
  if (status === 'all_done') {
    return 'Cobranças concluídas!';
  }

  const titles = {
    initial: {
      pending: 'Cobrança agendada',
      failed: 'Cobrança falhou...',
      done: 'Cobrança enviada!'
    },
    follow_up: {
      pending: 'Reenvio agendado',
      failed: 'Reenvio falhou...',
      done: 'Reenvio enviado!'
    },
    due_date: {
      pending: 'Lembrete de vencimento agendado',
      failed: 'Lembrete de vencimento falhou...',
      done: 'Lembrete de vencimento enviado!'
    }
  };

  if (notificationStatus.value) {
    const { type, status: notifStatus } = notificationStatus.value;
    return titles[type]?.[notifStatus] || 'Nenhuma cobrança criada';
  }

  const fallbackTitles = {
    pending: 'Cobrança agendada',
    failed: 'Cobrança falhou...',
    done: 'Cobrança enviada!'
  };

  return fallbackTitles[status] || 'Nenhuma cobrança criada';
};

const getNotificationDescription = (status, patientName) => {
  const firstName = patientName.split(' ')[0];

  if (notificationStatus.value) {
    const { type, status: notifStatus } = notificationStatus.value;

    if (type === 'all_done') {
      return `${firstName} recebeu todas as cobranças deste pacote.`;
    }

    const descriptions = {
      initial: {
        pending: 'Essa cobrança ainda não foi enviada.',
        failed: 'O envio da cobrança automática falhou... envie manualmente.',
        done: `${firstName} recebeu a cobrança deste pacote.`
      },
      follow_up: {
        pending: 'O reenvio da cobrança ainda não foi enviado.',
        failed: 'O reenvio da cobrança falhou... envie manualmente.',
        done: `${firstName} recebeu o reenvio da cobrança.`
      },
      due_date: {
        pending: 'O lembrete de vencimento ainda não foi enviado.',
        failed: 'O lembrete de vencimento falhou... envie manualmente.',
        done: `${firstName} recebeu o lembrete de vencimento.`
      }
    };

    return descriptions[type]?.[notifStatus] || 'Acesse o financeiro para criar as cobranças';
  }

  const fallbackDescriptions = {
    failed: 'O envio da cobrança automática falhou... envie manualmente.',
    done: `${firstName} recebeu a cobrança deste pacote.`,
    pending: 'Essa cobrança ainda não foi enviada.'
  };

  return fallbackDescriptions[status] || 'Acesse o financeiro para criar as cobranças';
};

const getNotificationIcon = (status) => {
  if (notificationStatus.value) {
    const { type, status: notifStatus } = notificationStatus.value;

    if (type === 'all_done') {
      return CheckIcon;
    }

    const icons = {
      pending: BellIcon,
      failed: ExclamationIcon,
      done: CheckIcon,
      none: BanIcon,
    };

    return icons[notifStatus] || BanIcon;
  }

  const fallbackIcons = {
    pending: BellIcon,
    failed: ExclamationIcon,
    done: CheckIcon,
    none: BanIcon,
  };

  return fallbackIcons[status] || BanIcon;
};

const getNotificationStatusClasses = (status) => {
  let effectiveStatus = status;

  if (notificationStatus.value) {
    effectiveStatus = notificationStatus.value.status;
  }

  if (props.package.automatic_billing === false) {
    effectiveStatus = 'none';
  }

  const baseClasses = {
    container: {
      'bg-red-100 dark:bg-red-900/50 border-red-400 dark:border-red-700': effectiveStatus === 'failed',
      'bg-emerald-100 dark:bg-emerald-900/50 border-emerald-400 dark:border-emerald-700': effectiveStatus === 'done',
      'bg-yellow-100 dark:bg-yellow-900/50 border-amber-300 dark:border-amber-500': effectiveStatus === 'pending',
      'bg-gray-100 dark:bg-gray-900/50 border-gray-300 dark:border-gray-700': effectiveStatus === 'none'
    },
    iconContainer: {
      'dark:bg-red-900/50 border-red-300 dark:border-red-700': effectiveStatus === 'failed',
      'dark:bg-emerald-900/50 border-emerald-300 dark:border-emerald-700': effectiveStatus === 'done',
      'dark:bg-yellow-900 border-amber-300 dark:border-amber-500': effectiveStatus === 'pending',
      'dark:bg-gray-900/50 border-gray-300 dark:border-gray-700': effectiveStatus === 'none'
    },
    text: {
      'text-red-600 dark:text-red-400': effectiveStatus === 'failed',
      'text-emerald-600 dark:text-emerald-400': effectiveStatus === 'done',
      'text-amber-600 dark:text-amber-400': effectiveStatus === 'pending',
      'text-gray-600 dark:text-gray-400': effectiveStatus === 'none'
    }
  };

  return baseClasses;
};

const firstAppointment = computed(() => {
  return props.appointments.length > 0 ? props.appointments[0].date : null;
});

const lastAppointment = computed(() => {
  return props.appointments.length > 0
    ? props.appointments[props.appointments.length - 1].date
    : null;
});

const activeTab = ref("sessions");

const toggleSessionDone = (sessionId) => {
  const session = props.appointments.find((s) => s.id === sessionId);
  if (session) session.isDone = !session.isDone;
};

const showNewSessionModal = ref(false);
const showPaymentDateModal = ref(false);

const form = useForm({
  payment_date: props.package.payment_date,
  notify_payment_at: props.package.notify_payment_at,
  automatic_billing: props.package.automatic_billing,
  paid: props.package.paid,
  //automatic_billing: props.package.notify_payment_at !== null ? true : false,
  notify_follow_up_at: props.billing_follow_up !== null ? props.billing_follow_up.notify_follow_up_at : null,
  charge_due_date: props.package.charge_due_date,
  total_price: props.package.total_price,
});

const updatePaymentStatus = (status) => {
  form.paid = status;
  router.put(route("package.paid", props.package.id), form, {
    preserveScroll: true,
    onSuccess: () => {
      toast("Status de pagamento atualizado com sucesso!", {
        autoClose: 4000,
        position: toast.POSITION.TOP_RIGHT,
        type: toast.TYPE.SUCCESS,
      });
    },
    onError: (errors) => {
      toast("Erro ao atualizar status de pagamento", {
        autoClose: 6000,
        position: toast.POSITION.TOP_RIGHT,
        type: toast.TYPE.ERROR,
      });
    },
  });
};

const updatePaymentDate = () => {
  form.put(route("package.updatePaymentDate", props.package.id), {
    preserveScroll: true,
    preserveState: true,
    onSuccess: () => {
      showPaymentDateModal.value = false;
      toast("Pacote atualizado com sucesso!", {
        autoClose: 4000,
        position: toast.POSITION.TOP_RIGHT,
        type: toast.TYPE.SUCCESS,
      });
    },
    onError: (errors) => {
      toast("Erro ao atualizar pacote", {
        autoClose: 6000,
        position: toast.POSITION.TOP_RIGHT,
        type: toast.TYPE.ERROR,
      });
    },
  });
};

const sendPaymentReminder = () => {

  let message = "Deseja realmente enviar a cobrança agora?";

  if(props.package.automatic_billing) {
    message = "A data da cobrança automática desse pacote está definida para: " + formatDate(props.package.notify_payment_at, true) + ". Deseja realmente enviar a cobrança agora?";
  }

  if (confirm(message)) {

    toast("Enviando cobrança...", {
      autoClose: 5000,
      position: toast.POSITION.TOP_RIGHT,
      type: toast.TYPE.INFO,
    });
    router.post(route("package.notify", props.package.id), null, {
      preserveScroll: true,
      onSuccess: () => {
        toast("Cobrança enviada com sucesso!", {
          autoClose: 4000,
          position: toast.POSITION.TOP_RIGHT,
          type: toast.TYPE.SUCCESS,
        });
      },
      onError: (error) => {

        toast(error.error[0], {
          autoClose: 6000,
          position: toast.POSITION.TOP_RIGHT,
          type: toast.TYPE.ERROR,
        });
      },
    });
  }
};

const config = {
  masked: false,
  prefix: '',
  suffix: '',
  thousands: ',',
  decimal: '.',
  precision: 2,
  disableNegative: false,
  disabled: false,
  min: null,
  max: null,
  allowBlank: false,
  minimumNumberOfCharacters: 0,
  shouldRound: true,
  focusOnRight: false,
}
</script>

<template>
  <AuthenticatedLayout title="Pacote de sessões">
    <template #header>
      <div class="max-w-2xl mx-auto">
        <div>
          <RedirectBackButton type="left" :outline="false" />
        </div>
        <div class="space-y-3">
          <div class="flex flex-col items-center justify-center gap-3">
            <CubeIcon class="w-10 h-10" />
            <h1 class="text-center text-2xl font-bold text-gray-900 dark:text-white">
             {{ props.package.title }}
            </h1>
            <p class="text-center text-sm text-gray-500 dark:text-gray-400"> 
              #ID: {{ props.package.id }}
            </p>
          </div>

          <p class="w-full text-center text-xl text-gray-500 dark:text-gray-400 pb-1">
            Pacote de
            <span class="text-indigo-600 dark:text-indigo-400">{{
              props.patient.name
              }}</span>
          </p>

          <div class="flex justify-center space-x-4">
            <button @click="activeTab = 'sessions'"
              class="relative px-6 py-3 rounded-xl text-sm font-medium transition-all duration-300 ease-in-out" :class="[
                activeTab === 'sessions'
                  ? 'bg-aura_blue-main text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-eval-2',
              ]">
              <div class="flex items-center gap-2">
                <CalendarIcon class="w-5 h-5" />
                <span>Sessões</span>
              </div>
            </button>
            <button @click="activeTab = 'details'"
              class="relative px-6 py-3 rounded-xl text-sm font-medium transition-all duration-300 ease-in-out" :class="[
                activeTab === 'details'
                  ? 'bg-aura_blue-main text-white shadow-lg shadow-indigo-500/30'
                  : 'bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-eval-2',
              ]">
              <div class="flex items-center gap-2">
                <InformationCircleIcon class="w-5 h-5" />
                <span>Detalhes</span>
              </div>
            </button>
          </div>
        </div>
      </div>
    </template>

    <div class="min-h-screen max-w-2xl mx-auto space-y-4">
      <!-- Cronograma de Sessões -->
      <transition enter-active-class="transition duration-300 ease-out" enter-from-class="transform opacity-0"
        enter-to-class="opacity-100" leave-active-class="transition duration-200 ease-in" leave-from-class="opacity-100"
        leave-to-class="transform opacity-0">
        <div v-if="activeTab === 'sessions'" class="w-full space-y-3">
          <div class="w-full flex items-center justify-end">
            <Button class="shadow-none" variant="secondary" title="Adicionar nova sessão ao pacote"
              @click="showNewSessionModal = true">
              <div class="w-full flex items-center justify-center gap-3">
                <PlusIcon class="size-4" />
                <p class="text-sm">Adicionar sessão</p>
              </div>
            </Button>
          </div>

          <div class="relative">
            <!-- Sessões -->
            <div class="space-y-3">
              <TransitionGroup name="list" tag="div" class="space-y-3">
                <SessionCard v-for="appointment in appointments" :key="appointment.id" :session="appointment"
                  :patient="patient" :show-date-below-name="true" @toggle-done="toggleSessionDone" />
              </TransitionGroup>
            </div>
          </div>

          <!-- Estado vazio -->
          <div v-if="!props.package" class="text-center">
            <div class="max-w-sm mx-auto">
              <CalendarIcon class="w-12 h-12 mx-auto text-gray-400" />
              <h3 class="mt-4 text-lg font-medium text-gray-900 dark:text-white">
                Nenhuma sessão agendada
              </h3>
              <p class="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Este pacote ainda não possui sessões agendadas.
              </p>
            </div>
          </div>
        </div>
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <!-- Description Card -->
          <div
            class="bg-white shadow-sm dark:bg-dark-eval-1 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 space-y-3 transition-all duration-300">
            <h2 class="text-lg font-medium text-gray-900 dark:text-white">
              Informações
            </h2>

            <div class="space-y-3">
              <div class="flex items-center justify-start gap-3">
                <UserIcon class="h-5 w-5 text-gray-400" />
                <div>
                  <p class="text-sm text-gray-500 dark:text-gray-400">
                    <span class="text-indigo-600 dark:text-indigo-400">{{
                      props.patient.name
                      }}</span>
                  </p>
                </div>
              </div>
            </div>

            <div class="flex items-center justify-start gap-3">
              <DocumentTextIcon class="h-5 w-5 text-gray-400" />
              <div>
                <p class="text-center text-sm text-gray-600 dark:text-gray-400">
                  {{ props.package.description }}
                </p>
              </div>
            </div>
          </div>

          <!-- Period Card -->
          <div
            class="bg-white shadow-sm dark:bg-dark-eval-1 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 space-y-3 transition-all duration-300">
            <h2 class="text-lg font-medium text-gray-900 dark:text-white">
              Período
            </h2>
            <div class="space-y-3">
              <div class="flex items-center gap-3">
                <CalendarIcon class="h-4 w-4 text-gray-400" />
                <div>
                  <p class="text-gray-600 dark:text-gray-400 text-sm">
                    De: {{ formatDate(firstAppointment) }}
                  </p>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <CalendarIcon class="h-4 w-4 text-gray-400" />
                <div>
                  <p class="text-gray-600 dark:text-gray-400 text-sm">
                    Até: {{ formatDate(lastAppointment) }}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <!-- Status Card -->
          <div
            class="sm:col-span-2 bg-white shadow-sm dark:bg-dark-eval-1 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 space-y-4 transition-all duration-300">
            <div class="w-full flex items-center justify-between">
              <h2 class="text-lg font-medium text-gray-900 dark:text-white">
                Sobre o pagamento
              </h2>

              <span class="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium" :class="{
                'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300':
                  props.package.paid === true,
                'bg-yellow-200 text-yellow-700 dark:bg-amber-900/50 dark:text-amber-300':
                  props.package.paid === false && props.package.notified !== 'cancelled' && props.package.total_price > 0,
                'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300':
                  props.package.notified === 'cancelled' || props.package.total_price <= 0
              }">
                <div class="flex items-center gap-1.5">
                  <div class="w-2 h-2 rounded-full" :class="{
                    'bg-emerald-500': props.package.paid === true,
                    'bg-yellow-500': props.package.paid === false && props.package.notified !== 'cancelled' && props.package.total_price > 0,
                    'bg-red-500': props.package.notified === 'cancelled' || props.package.total_price <= 0
                  }"></div>
                  {{
                    props.package.notified === 'cancelled' || props.package.total_price <= 0 ? "Cancelado" :
                      props.package.paid === true ? "Pago" : "Pendente" }} </div>
              </span>
            </div>

            <div v-if="props.package.notified !== 'cancelled' && props.package.total_price > 0" class="space-y-4">
              <div class="space-y-2">
                <div class="flex items-center gap-2">
                  <CurrencyDollarIcon class="size-4 text-gray-400" />
                  <p class="text-sm text-gray-500 dark:text-gray-400">Valor do pacote:</p>
                </div>
                <div
                  class="px-2 pl-3 py-2 bg-gray-100 dark:bg-dark-eval-0 border border-gray-200 dark:border-gray-700 rounded-xl">
                  <span class="text-sm font-medium text-gray-600 dark:text-white">R$ {{ props.package.total_price
                    }}</span>
                </div>
              </div>

              <div v-if="!props.package.paid" class="space-y-2">
                <div class="flex items-center justify-between">
                  <div class="flex items-center gap-2">
                    <InformationCircleIcon class="size-4 text-gray-400" />
                    <p class="text-sm text-gray-500 dark:text-gray-400">Cobrança</p>
                  </div>
                  <button v-if="props.package.sync_with_finance && props.package.notified !== 'no_finance'"
                    @click="showPaymentDateModal = true"
                    :disabled="props.package.paid || props.package.notified === 'cancelled' || props.package.total_price <= 0"
                    class="text-indigo-600 hover:text-indigo-500 p-1.5 rounded-full hover:bg-indigo-50 dark:hover:bg-indigo-900/30 dark:text-indigo-400 dark:hover:text-indigo-300 transition duration-200">
                    <PencilIcon class="size-4" />
                  </button>
                </div>

                <div v-if="props.package.notify_payment_at && notificationStatus"
                  class="border rounded-xl p-3 space-y-4"
                  :class="getNotificationStatusClasses(notificationStatus.status).container">
                  <div class="flex items-center gap-2">
                    <div v-if="props.package.automatic_billing" class="rounded-lg border p-1"
                      :class="getNotificationStatusClasses(notificationStatus.status).iconContainer">
                      <component :is="getNotificationIcon(notificationStatus.status)" class="size-6"
                        :class="getNotificationStatusClasses(notificationStatus.status).text" />

                    </div>
                    <div v-if="props.package.automatic_billing" class="w-full flex flex-col">
                      <p class="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {{ getNotificationTitle(notificationStatus.type) }}
                      </p>
                      <p class="w-full text-xs" :class="getNotificationStatusClasses(notificationStatus.status).text">
                        {{ getNotificationDescription(notificationStatus.status, props.patient.name) }}
                      </p>
                    </div>
                    <div v-else class="w-full flex flex-col">
                      <div class="flex items-center gap-2">
                        <svg class="size-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path
                            d="M3 3L21 21M9.37747 3.56325C10.1871 3.19604 11.0827 3 12 3C13.5913 3 15.1174 3.59 16.2426 4.6402C17.3679 5.69041 18 7.11479 18 8.6C18 10.3566 18.2892 11.7759 18.712 12.9122M17 17H15M6.45339 6.46451C6.15686 7.13542 6 7.86016 6 8.6C6 11.2862 5.3238 13.1835 4.52745 14.4866C3.75616 15.7486 3.37051 16.3797 3.38485 16.5436C3.40095 16.7277 3.43729 16.7925 3.58603 16.9023C3.71841 17 4.34762 17 5.60605 17H9M9 17V18C9 19.6569 10.3431 21 12 21C13.6569 21 15 19.6569 15 18V17M9 17H15"
                            stroke="#e6af19" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                        <p class="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Cobrança automática desativada
                        </p>
                      </div>
                      <p class="w-full text-xs" :class="getNotificationStatusClasses(notificationStatus.status).text">
                        Os lembretes de cobrança automática não serão enviados.
                      </p>
                    </div>
                  </div>

                  <Button v-if="getNotificationTitle(notificationStatus.type) === 'Nenhuma cobrança criada'"
                    class="mt-2 w-full shadow-none border border-gray-300 dark:border-gray-600" variant="secondary"
                    :href="route('finances.index')">
                    <div class="w-full flex items-center justify-center space-x-2">
                      <PlusIcon class="size-4" />
                      <p class="text-center text-sm font-medium">Adicionar cobranças</p>
                    </div>
                  </Button>
                </div>

                <div
                  v-if="props.package.sync_with_finance && props.package.notified !== 'no_finance' && props.package.automatic_billing"
                  class="p-3 bg-gray-100 dark:bg-dark-eval-0 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm">
                  <div class="space-y-2">
                    <div class="flex items-start gap-2 p-2 rounded-md transition-colors">
                      <div class="flex flex-col gap-1">
                        <div class="w-full flex items-center justify-start gap-2">
                          <CalendarIcon class="size-4 text-gray-500 dark:text-gray-400" />
                          <p class="text-sm font-medium text-gray-500 dark:text-gray-400">Data combinada de pagamento
                          </p>
                        </div>
                        <p class="ml-6 text-sm font-medium text-gray-700 dark:text-white">
                          {{ formatDate(props.package.payment_date) }}
                        </p>
                      </div>
                    </div>

                    <template v-if="props.package.notify_payment_at !== null">
                      <div class="flex items-start gap-3 p-2 rounded-md transition-colors">
                        <div class="flex flex-col gap-1">
                          <div class="w-full flex items-center justify-start gap-2">
                            <BellIcon class="size-4 text-gray-500 dark:text-gray-400" />
                            <div class="flex items-center">
                              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Envio da cobrança automática
                              </p>
                              <span v-if="props.package.notify_payment_at !== null && props.package.notified === 'done'"
                                class="ml-2" title="A cobrança automática foi enviada">
                                <CheckCircleIcon class="size-4 text-green-500 dark:text-green-400" />
                              </span>
                              <span
                                v-if="props.package.notify_payment_at !== null && props.package.notified === 'pending'"
                                class="ml-2" title="A cobrança automática ainda não foi enviada">
                                <ExclamationCircleIcon class="size-4 text-yellow-500 dark:text-yellow-400" />
                              </span>
                            </div>
                          </div>
                          <p class="ml-6 text-sm font-medium text-gray-700 dark:text-white">
                            {{ formatDate(props.package.notify_payment_at, true) }}
                          </p>
                        </div>
                      </div>

                      <div v-if="props.billing_follow_up !== null"
                        class="flex items-start gap-3 p-2 rounded-md transition-colors">
                        <div class="flex flex-col gap-1">
                          <div class="w-full flex items-center justify-start gap-2">
                            <BellIcon class="size-4 text-gray-500 dark:text-gray-400" />
                            <div class="flex items-center">
                              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Reenvio da cobrança
                              </p>
                              <span
                                v-if="props.billing_follow_up !== null && props.billing_follow_up.notify_status === 'done'"
                                class="ml-2" title="A cobrança foi reenviada">
                                <CheckCircleIcon class="size-4 text-green-500 dark:text-green-400" />
                              </span>
                              <span
                                v-if="props.billing_follow_up !== null && props.billing_follow_up.notify_status === 'pending'"
                                class="ml-2" title="A cobrança ainda não foi reenviada">
                                <ExclamationCircleIcon class="size-4 text-yellow-500 dark:text-yellow-400" />
                              </span>
                            </div>
                          </div>
                          <p class="ml-6 text-sm font-medium text-gray-700 dark:text-white">
                            {{ formatDate(props.billing_follow_up.notify_follow_up_at, true) }}
                          </p>
                        </div>
                      </div>

                      <div v-if="props.due_follow_up" class="flex items-start gap-3 p-2 rounded-md transition-colors">
                        <div class="flex flex-col gap-1">
                          <div class="w-full flex items-center justify-start gap-2">
                            <ClockIcon class="size-4 text-gray-500 dark:text-gray-400" />
                            <div class="flex items-center">
                              <p class="text-sm font-medium text-gray-500 dark:text-gray-400">
                                Vencimento da cobrança
                              </p>
                              <span v-if="props.due_follow_up !== null && props.due_follow_up.notify_status === 'done'"
                                class="ml-2" title="O vencimento da cobrança foi enviado">
                                <CheckCircleIcon class="size-4 text-green-500 dark:text-green-400" />
                              </span>
                              <span
                                v-if="props.due_follow_up !== null && props.due_follow_up.notify_status === 'pending'"
                                class="ml-2" title="O vencimento da cobrança ainda não foi enviado">
                                <ExclamationCircleIcon class="size-4 text-yellow-500 dark:text-yellow-400" />
                              </span>
                            </div>
                          </div>
                          <p class="ml-6 text-sm font-medium text-gray-700 dark:text-white">
                            {{ props.package.charge_due_date ? formatDate(props.package.charge_due_date, true) : 'Vencimento indefinido' }}
                          </p>
                        </div>
                      </div>
                    </template>
                  </div>


                </div>
                <Button v-if="props.package.paid === false"
                  class="mt-2 w-full shadow-none border border-gray-300 dark:border-gray-600" variant="secondary"
                  @click="sendPaymentReminder"
                  :disabled="props.package.paid || props.package.notified === 'cancelled' || props.package.total_price <= 0"
                  :title="props.package.paid ? 'Pacote já está pago' : 'Enviar cobrança'
                    ">
                  <div class="w-full flex items-center justify-center space-x-2">
                    <BellIcon class="w-5 h-5" />
                    <p class="text-center text-sm font-medium">Cobrar Agora</p>
                  </div>
                </Button>
              </div>
            </div>
            <div v-else>
              <p class="text-sm text-center text-gray-500 dark:text-gray-400">
                Este pacote não possui nenhuma sessão ou está cancelado.
              </p>
            </div>
            <div
              class="w-full flex items-center justify-between space-x-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">


              <Button v-if="props.package.paid" class="w-full shadow-sm" variant="danger"
                @click="updatePaymentStatus(!props.package.paid)">
                <div class="w-full flex items-center justify-center space-x-2">
                  <XIcon class="w-5 h-5" />
                  <p class="text-center text-sm font-medium">
                    {{ props.package.paid ? 'Marcar como pendente' : 'Marcar como pago' }}
                  </p>
                </div>
              </Button>

              <Button v-else class="w-full shadow-sm" variant="primary"
                :disabled="props.package.notified === 'cancelled' || props.package.total_price <= 0"
                @click="updatePaymentStatus(props.package.paid)">
                <div class="w-full flex items-center justify-center space-x-2">
                  <CheckIcon class="w-5 h-5" />
                  <p class="text-center text-sm font-medium">
                    {{ props.package.paid ? 'Marcar como pendente' : 'Marcar como pago' }}
                  </p>
                </div>
              </Button>
            </div>
          </div>

          <div
            class="sm:col-span-2 bg-white shadow-sm dark:bg-dark-eval-1 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 space-y-4 transition-all duration-300">
            <div>
              <p class="text-lg font-medium text-gray-900 dark:text-white">
                Excluir o pacote?
              </p>

            </div>
            <div>
              <p class="text-sm text-gray-500 dark:text-gray-400">
                Esta ação é irreversível. ao excluir o pacote, todas as sessões
                relacionadas a ele e lançamentos financeiros serão excluídas.
              </p>
            </div>
            <div class="flex justify-end">
              <Button @click="destroyPackage(props.package)" variant="danger" class="items-center gap-2 max-w-xs">
                <TrashIcon aria-hidden="true" class="size-5" />

                <p class="text-center text-sm font-medium">
                  Excluir
                </p>
              </Button>
            </div>
          </div>
        </div>
      </transition>
    </div>


    <transition enter-active-class="transition duration-300 ease-out" enter-from-class="transform opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100" leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100 scale-100" leave-to-class="transform opacity-0 scale-95">
      <AddSessionModal v-if="showNewSessionModal" :show="showNewSessionModal" :package="props.package"
        :patient="props.patient" @close="showNewSessionModal = false" />
    </transition>

    <!-- Modal de Alteração de Data de Cobrança -->
    <Modal :show="showPaymentDateModal" @close="showPaymentDateModal = false">
      <div class="p-5">
        <h2 class="text-lg font-medium text-gray-900 dark:text-gray-100 mb-4">
          Atualizar Pacote
        </h2>

        <div>
          <div class="p-4 mb-4 text-sm text-blue-800 rounded-xl bg-blue-50 dark:bg-dark-eval-1 dark:text-blue-400"
            role="alert">
            Se a data do pagamento for antes do dia 15 do mês, será cobrado todas as sessões. Se a data do pagamento for
            após o dia 15, será cobrado apenas as sessões que foram realizadas.
            <br>
            <span class="font-medium">*Sessões canceladas não serão cobradas.</span>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="mb-4 space-y-1">
            <label for="total_price" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Valor do
              pacote</label>
            <!-- <Input id="total_price" type="number" v-model="form.total_price" class="w-full" required />
          <InputError :message="form.errors.total_price" class="mt-2" /> -->
            <money3 v-model="form.total_price" v-bind="config" class="border border-gray-300 text-gray-900
                                text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5
                                dark:bg-transparent dark:border-gray-600 dark:placeholder-gray-400 dark:text-white
                                dark:focus:ring-blue-500 dark:focus:border-blue-500"></money3>
          </div>


          <div class="mb-4 space-y-1">
            <label for="payment_date" class="block text-sm font-medium text-gray-700 dark:text-gray-300">Data do
              pagamento</label>
            <Input type="date" v-model="form.payment_date" class="w-full" required />
            <InputError :message="form.errors.payment_date" class="mt-2" />
          </div>
        </div>



        <div class="mb-4">
          <div class="flex items-center gap-2 mt-2">
            <input type="checkbox" v-model="form.automatic_billing"
              class="rounded border-gray-300 text-indigo-600 shadow-sm focus:ring-indigo-500" />
            <span class="text-sm text-gray-600 dark:text-gray-400">Ativar cobrança automática</span>
          </div>
          <p>{{ form.errors.automatic_billing }}</p>
        </div>

        <div v-if="form.automatic_billing" class="mb-4 space-y-1">
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Data da cobrança automática</label>
          <Input type="datetime-local" v-model="form.notify_payment_at" class="w-full" required />
          <InputError :message="form.errors.notify_payment_at" class="mt-2" />
        </div>

        <div v-if="form.automatic_billing" class="mb-4 space-y-1">
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Data do 2º lembrete de
            cobrança</label>
          <Input type="datetime-local" v-model="form.notify_follow_up_at" class="w-full" required />
          <InputError :message="form.errors.notify_follow_up_at" class="mt-2" />
        </div>

        <div v-if="form.automatic_billing" class="mb-4 space-y-1">
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">Data de vencimento da
            cobrança</label>
          <Input type="datetime-local" v-model="form.charge_due_date" class="w-full" required />
          <InputError :message="form.errors.charge_due_date" class="mt-2" />
        </div>

        <div class="flex justify-end gap-3">
          <Button variant="secondary" @click="showPaymentDateModal = false">
            Cancelar
          </Button>
          <Button @click="updatePaymentDate" :disabled="form.processing">
            Salvar
          </Button>
        </div>
      </div>
    </Modal>
  </AuthenticatedLayout>
</template>

<style scoped>
.list-enter-active,
.list-leave-active {
  transition: all 0.5s ease;
}

.list-enter-from,
.list-leave-to {
  opacity: 0;
  transform: translateX(30px);
}

/* Melhoria na aparência dos cards */
.card-hover {
  transition: all 0.3s ease;
}

.card-hover:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
}
</style>
