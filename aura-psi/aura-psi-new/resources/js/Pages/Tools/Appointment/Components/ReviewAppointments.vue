<script setup>
import { ref, computed, watch, onMounted, onUpdated } from 'vue';
import Button from "@/Components/Button.vue";
import { router } from '@inertiajs/vue3'
import { toast } from "vue3-toastify";
import Label from '@/Components/FormComponentes/Label.vue';
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue';
import { CalendarIcon, ClockIcon, CubeIcon } from '@heroicons/vue/outline';
import Input from '@/Components/FormComponentes/Input.vue';
import Checkbox from '@/Components/FormComponentes/Checkbox.vue';
import LoadingSpinner from '@/../../public/img/loading-spinner.svg';
import InputError from '@/Components/FormComponentes/InputError.vue';

const props = defineProps({
  form: {
    type: Object,
    required: true
  },
  selectedPatientName: {
    type: String,
  },
  generatedAppointments: {
    type: Array,
    required: true
  },
  loadingSaveAppointments: {
    type: Boolean,
    default: false
  },
  hasGoogleCalendarIntegration: {
    type: Boolean,
    default: true
  }
});

const generatedAppointmentsRefProp = ref(props.generatedAppointments);
onUpdated(() => {
  generatedAppointmentsRefProp.value = props.generatedAppointments;
})

const emit = defineEmits([
  'back', 
  'save', 
  'add-appointment', 
  'remove-appointment', 
  'update-form',
  'change-patient',
  'change-recurrence'
]);

function formatDate(dateStr) {
    if (!dateStr) return '';

    try {
        // Abordagem usando manipulação direta da string
        const [year, month, day] = dateStr.split('-').map(Number);
        
        // Meses em português
        const months = [
            'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
            'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'
        ];
        
        // Formatação da data em formato pt-BR (dia de mês de ano)
        return `${day} de ${months[month-1]} de ${year}`;
    } catch (e) {
        console.error("Erro ao formatar data:", e);
        return dateStr;
    }
}

// function goBack() {
//   emit('back');
// }

function saveAppointments() {
  emit('save');
}

function addNewAppointment() {
  emit('add-appointment', props.form.recurrence);
}

function removeAppointment(index) {
  emit('remove-appointment', index);
}

function toggleAppointmentDetails(index) {
  generatedAppointmentsRefProp.value[index].showDetails = !generatedAppointmentsRefProp.value[index].showDetails;
}

function changePatient(index){
  emit('change-patient', index)
}

function changeRecurrence(recurrence){
  emit('change-recurrence', recurrence)
}

// Watch para a recorrência de agendamento
watch(() => props.form.recurrence, () => {
  changeRecurrence(props.form.recurrence);
})

// Watch para a opção global de Google Calendar Sync
watch(() => props.form.google_calendar_sync_enabled, (newVal) => {
  if (!newVal) {
    // Notificar o componente pai para atualizar o form
    emit('update-form', {
      property: 'meet_conference',
      value: false
    });
  }
});

// Watch para a opção global de Meet Conference
watch(() => props.form.meet_conference, (newVal) => {
  if (props.form.google_calendar_sync_enabled) {
    // Notificar o componente pai para atualizar os agendamentos
    emit('update-form', {
      property: 'appointments_meet',
      value: newVal
    });
  }
});

const loadingCancelReview = ref(false);
function cancelReview() {
  loadingCancelReview.value = true;
  router.visit(route('cancel.review'), {
    method: 'post',
    onSuccess: page => {
      toast.success('Revisão cancelada com sucesso');
    },
    onError: errors => {
      toast.error('Erro ao cancelar revisão');
    },
    onFinish: () => {
      loadingCancelReview.value = false;
    }
  })
}

// Configurações do campo v-money para o valor da sessão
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

watch(() => props.form.errors, (errors) => {
  Object.keys(errors).forEach(key => {
    let splittedKey = key.split('.');
    let errorContext = splittedKey[0];
    let index = splittedKey[1];
    let errorField = splittedKey[2];

    if (errorContext == 'appointments') {
      generatedAppointmentsRefProp.value[index].errors[errorField] = errors[key];
    }
  });
});

onMounted(() => {
  // Inicializar os erros dos agendamentos
  generatedAppointmentsRefProp.value.forEach(appointment => {
    appointment.errors = {};
    Object.keys(appointment).forEach(key => {
      appointment.errors[key] = null;
    });
  });
});
</script>

<template>
  <div class="space-y-6">
    <div class="bg-white dark:bg-dark-eval-2 p-4 pb-6 px-5 rounded-2xl space-y-4 shadow-md">
      <h4 class="text-lg font-medium text-gray-900 dark:text-gray-100">Configurações gerais</h4>

      <!-- Paciente Selecionado -->
      <div class="border border-gray-200 dark:border-gray-700 rounded-2xl p-3">
        <div class="flex items-center">
          <div class="size-10 bg-gray-100 dark:bg-dark-eval-1 rounded-lg 
          flex items-center justify-center text-gray-600 dark:text-gray-300">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none"
              viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <div class="ml-3">
              <p class="text-sm text-gray-600 dark:text-gray-400">Paciente:</p>
              <p class="font-medium text-gray-900 dark:text-gray-100">{{ selectedPatientName }}
              </p>
          </div>
          <button @click="changePatient"
            class="ml-auto mr-2 text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300">
            Alterar
          </button>
        </div>
      </div>

      <!-- Configurações dos agendamentos -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
        <div class="space-y-2">
          <Label>Tipo de agendamento</Label>
          <select v-model="form.appointment_type" class="w-full p-3 text-sm text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-eval-1 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
            <option value="individual">Individual</option>
            <option value="package">Pacote</option>
          </select>
        </div>
        <div class="space-y-2">
          <Label>Recorrência</Label>
          <select v-model="form.recurrence" class="w-full p-3 text-sm text-gray-900 dark:text-white border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-dark-eval-1 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
            <option value="custom">Livre</option>
            <option value="weekly">Semanal</option>
            <option value="biweekly">Quinzenal</option>
            <option value="monthly">Mensal</option>
          </select>
        </div>
        <div v-if="form.appointment_type == 'individual'" class="space-y-2">
          <Label>Valor de cada sessão (R$)</Label>
          <money3 v-model="form.session_price" v-bind="config"
            class="bg-white dark:bg-transparent border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-3 dark:placeholder-gray-400 dark:focus:ring-blue-500 dark:focus:border-blue-500">
          </money3>
        </div>

        <div v-if="form.appointment_type == 'package'" class="space-y-2">
          <Label>Valor do pacote (R$)</Label>
          <money3 v-model="form.package_price" v-bind="config"
            class="bg-white dark:bg-dark-eval-1 border border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-3 dark:placeholder-gray-400 dark:focus:ring-blue-500 dark:focus:border-blue-500">
          </money3>
        </div>
      </div>

      <!-- Informações do pacote -->
      <div v-if="form.appointment_type == 'package' && form.sync_with_finance" class="w-full grid grid-cols-1 md:grid-cols-3 gap-4">
        <div class="space-y-2">
          <Label>Cobrança do pacote</Label>
          <Input type="datetime-local" class="w-full" shadow="none" v-model="form.package_charge_date"/>
        </div>

        <div class="space-y-2">
          <Label>Reenvio da cobrança</Label>
          <Input type="datetime-local" class="w-full" shadow="none" v-model="form.package_charge_follow_up_date"/>
        </div>

        <div class="space-y-2">
          <Label>Vencimento da cobrança</Label>
          <Input type="datetime-local" class="w-full" shadow="none" v-model="form.package_charge_due_date"/>
        </div>
      </div>

      <!-- Divider -->
      <div class="w-full border-t border-gray-200 dark:border-gray-700"></div>

      <!-- Configurações extras -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">

        <!-- Sincronizar com Google Agenda -->
        <div class="relative flex flex-col items-start space-y-2">
          <div class="flex items-center space-x-2">
           
            <Checkbox
              v-model="props.form.google_calendar_sync_enabled" 
              :checked="props.form.google_calendar_sync_enabled"
              id="google_calendar_sync_enabled" 
              aria-describedby="google_calendar_sync_enabled-description"
              name="google_calendar_sync_enabled" 
              :disabled="!hasGoogleCalendarIntegration"
            />
            <Label for="google_calendar_sync_enabled"
              :class="{'opacity-50': !hasGoogleCalendarIntegration}">Sincronizar com Google Agenda
            </Label>
          </div>
          <div class="text-sm">
            <p v-if="hasGoogleCalendarIntegration" id="google_calendar_sync_enabled-description" class="text-gray-400 dark:text-gray-500">
              Cria os eventos automaticamente no seu calendário do Google.
            </p>
            <p v-else id="google_calendar_sync_enabled-description" class="text-yellow-600 dark:text-yellow-400">
              Você precisa integrar sua conta com o Google Agenda para usar este recurso.
            </p>
          </div>
        </div>

        <!-- Google Meet -->
        <div class="relative flex flex-col items-start space-y-2">
          <div class="flex items-center space-x-2">
            <Checkbox 
              v-model="form.meet_conference" 
              :checked="form.meet_conference"
              id="meet_conference" 
              aria-describedby="meet_conference-description"
              name="meet_conference" 
              :disabled="!hasGoogleCalendarIntegration || !form.google_calendar_sync_enabled"
            />
            <Label for="meet_conference"
              :class="{'opacity-50': !hasGoogleCalendarIntegration || !form.google_calendar_sync_enabled}">
              Link do Google Meet
            </Label>
          </div>

          <div class="text-sm">
            <p v-if="hasGoogleCalendarIntegration" id="meet_conference-description" class="text-gray-400 dark:text-gray-500">
              Gera automaticamente o link do Google Meet para as sessões.
            </p>
            <p v-else id="meet_conference-description" class="text-yellow-600 dark:text-yellow-400">
              Você precisa integrar sua conta com o Google Agenda para usar este recurso.
            </p>
          </div>
        </div>
        
        <!-- Mensagens automáticas -->
        <div class="flex flex-col space-y-2">
          <div class="flex items-center space-x-2">
            <Checkbox 
              v-model="form.automatic_reminder" 
              :checked="form.automatic_reminder"
              id="automatic_reminder" 
              type="checkbox"
            />
            <Label for="automatic_reminder">
              Confirmar presença automaticamente
            </Label>
          </div>
          <p class="text-sm text-gray-400 dark:text-gray-500">
            Envia mensagens automáticas de confirmação de presença e cobrança de pagamento.
          </p>
        </div>

        <!-- Sincronizar com o Financeiro da Aura -->
        <div class="flex flex-col items-start space-y-2">
          <div class="flex items-center space-x-2">
            <Checkbox 
              v-model="form.sync_with_finance" 
              :checked="form.sync_with_finance"
              id="sync_with_finance" 
              type="checkbox"
            />
            <Label for="sync_with_finance">
              Sincronizar com o Financeiro da Aura
            </Label>
          </div>
          <p class="text-sm text-gray-400 dark:text-gray-500">
            Cria automaticamente os registros de pagamento no Financeiro da Aura.
          </p>
        </div>
      </div>
    </div>

    <!-- Sessões Geradas -->
    <div class="space-y-4">
      <div class="flex justify-between items-center">
        <h4 class="text-lg font-medium text-gray-900 dark:text-gray-100">Sessões Geradas</h4>
        <Button v-if="generatedAppointmentsRefProp.length === 0" @click="addNewAppointment" class="text-sm bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 transition-all duration-200">
          <span class="flex items-center">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
            </svg>
            Adicionar Sessão
          </span>
        </Button>
      </div>

      <div v-if="generatedAppointmentsRefProp.length === 0" class="text-center p-8 bg-gray-50 dark:bg-gray-800 rounded-lg border border-dashed border-gray-300 dark:border-gray-600">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-gray-400 dark:text-gray-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p class="text-gray-500 dark:text-gray-400 text-lg mb-1">Nenhuma sessão gerada</p>
        <p class="text-gray-400 dark:text-gray-500 text-sm">Adicione manualmente ou volte para gerar com IA</p>
      </div>

      <div v-else class="space-y-6">
        <!-- Timeline para conectar visualmente os agendamentos -->
        <div class="relative space-y-4">
          <div v-for="(appointment, index) in generatedAppointmentsRefProp" :key="index" class="relative">
            <!-- Conectores de timeline (não aparecem no último item) -->
            <div v-if="index < generatedAppointmentsRefProp.length - 1" class="absolute left-8 top-16 bottom-0 w-0.5 bg-gray-200 dark:bg-gray-700 z-0"></div>

            <!-- Card do agendamento -->
            <div class="relative z-10 bg-white dark:bg-dark-eval-1 rounded-xl shadow-md transition-shadow duration-200">
              <!-- Cabeçalho do card -->
              <div class="flex items-center p-4 bg-gray-50 dark:bg-dark-eval-2 border-b border-gray-200 dark:border-gray-700"
              :class="{'rounded-xl': !appointment.showDetails, 'rounded-t-xl': appointment.showDetails}">
                <div class="flex items-center flex-1">
                  <div class="w-10 h-10 flex items-center justify-center rounded-lg bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300">
                    <span class="font-semibold">{{ index + 1 }}</span>
                  </div>
                  <div class="ml-3">
                    <h5 class="font-medium text-gray-900 dark:text-gray-100">Sessão {{ index + 1 }}</h5>
                    <p class="block text-sm text-gray-500 dark:text-gray-400">
                      {{ formatDate(appointment.date) }} <span class="hidden sm:inline">
                        • {{ appointment.start_time }} - {{ appointment.end_time }}
                      </span>
                    </p>
                  </div>
                </div>

                <div class="flex space-x-2">
                  <button @click="toggleAppointmentDetails(index)" class="p-1.5 rounded-md hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" :class="appointment.showDetails ? 'transform rotate-180' : ''" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  <button @click="removeAppointment(index)" class="p-1.5 rounded-md hover:bg-red-100 dark:hover:bg-red-900 text-red-500 dark:text-red-400">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Corpo do card (expansível) -->
              <div v-show="appointment.showDetails !== false" class="p-4 transition-all duration-200 space-y-4">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div class="space-y-2">
                    <Label>Data</Label>
                    <Input 
                        type="date" 
                        class="w-full" 
                        :class="{'border-red-500 dark:border-red-500': appointment.errors != undefined ? appointment.errors.date != null : false}"
                        shadow="none" 
                        v-model="appointment.date"
                    />
                    <InputError :message="appointment.errors != undefined ? appointment.errors.date : ''" />
                  </div>

                  <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-2">
                      <Label>Início</Label>
                      <Input 
                          type="time" 
                          class="w-full" 
                          :class="{'border-red-500 dark:border-red-500': appointment.errors != undefined ? appointment.errors.start_time != null : false}"
                          shadow="none" 
                          v-model="appointment.start_time"
                      />
                    </div>
                    <div class="space-y-2">
                      <Label>Fim</Label>
                      <Input 
                          type="time" 
                          class="w-full" 
                          :class="{'border-red-500 dark:border-red-500': appointment.errors != undefined ? appointment.errors.end_time != null : false}"
                          shadow="none" 
                          v-model="appointment.end_time"
                      />
                    </div>
                  </div>
                </div>

                <InputError :message="appointment.errors != undefined ? appointment.errors.start_time : ''" />
                <InputError :message="appointment.errors != undefined ? appointment.errors.end_time : ''" />

                <!-- Opção de Google Meet por sessão - Exibida apenas se Google Calendar estiver ativo -->
                <div v-if="form.google_calendar_sync_enabled" class="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div class="flex items-center mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14v-4z"></path>
                      <rect x="3" y="6" width="12" height="12" rx="2" ry="2"></rect>
                    </svg>
                    <h5 class="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Link do Google Meet
                    </h5>
                  </div>
                  
                  <div class="flex items-center">
                    <Checkbox
                      :id="`meet_conference_${index}`" 
                      v-model="appointment.meet" 
                      shadow="none"
                      :checked="appointment.meet"
                    />
                    <label :for="`meet_conference_${index}`" class="ml-2 text-sm text-gray-700 dark:text-gray-300">
                      Criar videoconferência para esta sessão
                    </label>
                  </div>
                </div>

                <div v-else class="pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div class="flex items-center mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-blue-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                      <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14v-4z"></path>
                      <rect x="3" y="6" width="12" height="12" rx="2" ry="2"></rect>
                    </svg>
                    <h5 class="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Link do Google Meet (Desativado)
                    </h5>
                  </div>

                  <div class="text-sm text-gray-500 dark:text-gray-400">
                    Habilite a sincronização com o Google Agenda para usar este recurso.
                  </div>
                </div>
                
                <!-- Seção de lembretes - Modificada para exibir condicionalmente -->
                <div class="pt-4 border-t border-gray-200 dark:border-gray-700 space-y-5">
                  <div class="flex items-center mb-3">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                    </svg>
                    <h5 class="ml-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                      Confirmar presença automaticamente
                    </h5>
                  </div>

                  <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <!-- Lembrete automático - Exibido apenas se a opção estiver ativa -->
                    <div v-if="form.automatic_reminder" class="space-y-2">
                      <Label>
                        Confirmação de presença automática
                      </Label>
                      <Input 
                        class="w-full" 
                        :class="{'border-red-500 dark:border-red-500': appointment.errors != undefined ? appointment.errors.automatic_reminder_datetime != null : false}"
                        type="datetime-local" 
                        shadow="none" 
                        v-model="appointment.automatic_reminder_datetime" 
                      />
                      <InputError :message="appointment.errors != undefined ? appointment.errors.automatic_reminder_datetime : ''" />
                    </div>
                    <!-- Mensagem quando lembretes automáticos estão desativados -->
                    <div v-else class="flex items-center text-gray-500 dark:text-gray-400">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <span class="text-sm">Ative as mensagens automáticas nas configurações para usar esta opção</span>
                    </div>
                    
                    <!-- Lembrete financeiro - Exibido apenas se a opção de finanças estiver ativa -->
                    <div v-if="form.sync_with_finance">
                      <div class="space-y-2">
                        <Label>
                          Cobrança de pagamento automática
                        </Label>
                        <Input 
                            v-if="form.appointment_type == 'individual'" 
                            class="w-full" 
                            :class="{'border-red-500 dark:border-red-500': appointment.errors != undefined ? appointment.errors.finance_reminder_datetime != null : false}"
                            type="datetime-local" 
                            shadow="none" 
                            v-model="appointment.finance_reminder_datetime" 
                        />
                        <div v-else class="flex items-center text-gray-500 dark:text-gray-400">
                          <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span class="text-sm">Esta sessão pertence à um pacote. Portanto, será cobrada apenas no dia da cobrança do pacote.</span>
                        </div>
                        <InputError :message="appointment.errors != undefined ? appointment.errors.finance_reminder_datetime : ''" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Botão adicionar sessão ao final da lista -->
        <div class="flex justify-center">
          <button @click="addNewAppointment" class="px-4 py-2 border border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 dark:hover:border-indigo-700 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 transition-all duration-200">
            <span class="flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Adicionar outra sessão
            </span>
          </button>
        </div>
      </div>
    </div>

    <div class="flex items-center flex-row justify-end gap-4">
      <div class="flex items-center gap-5">
        <!-- <Button variant="danger" @click="cancelReview" class="bg-red-500 hover:bg-red-600 w-full sm:w-auto" :disabled="loadingCancelReview">
          <span v-if="!loadingCancelReview">Cancelar Revisão</span>
          <span v-else>Cancelando...</span>
          <span v-if="loadingCancelReview" class="animate-spin ml-2">⟳</span>
        </Button> -->
        <Button @click="saveAppointments" class="bg-green-500 hover:bg-green-600 w-full sm:w-auto" :disabled="loadingSaveAppointments || generatedAppointmentsRefProp.length === 0">
          <span v-if="!loadingSaveAppointments">Salvar Agendamentos</span>
          <span v-else>Salvando...</span>
          <span v-if="loadingSaveAppointments" class="animate-spin ml-2">
            <img :src="LoadingSpinner" alt="Loading..." class="w-5 h-5" />
          </span>
        </Button>
      </div>
    </div>
  </div>
</template>
