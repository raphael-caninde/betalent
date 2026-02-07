<script setup>
import { ref } from "vue";
import Modal from "@/Components/Modal.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import InputError from "@/Components/FormComponentes/InputError.vue";
import Button from "@/Components/Button.vue";
import { useForm } from "@inertiajs/vue3";
import { toast } from "vue3-toastify";
import { usePage } from "@inertiajs/vue3";
const user = usePage().props.auth.user;

const props = defineProps({
  show: Boolean,
  package: Object,
  patient: Object,
});

const emit = defineEmits(["close"]);

const form = useForm({
  package_id: props.package?.id,
  patient_id: props.patient?.id,
  patient_name: props.patient?.name,
  date: "",
  start_time: props.patient.settings.appointment_start,
  end_time: props.patient.settings.appointment_end,
  automatic_reminder: true,
  notify_at: "",
  value: props.patient.settings.value,
  google_calendar_sync_enabled: user.google_calendar_sync_enabled,
  sync_with_google_calendar: true,
  generate_google_meet_link: true,
});

const addNewSession = () => {
  form.post(route("package.addSession", props.package.id), {
    preserveScroll: true,
    preserveState: true,
    onSuccess: () => {
      emit("close");
      form.reset();
      toast("Sessão adicionada com sucesso!", {
        autoClose: 4000,
        position: toast.POSITION.TOP_RIGHT,
        type: toast.TYPE.SUCCESS,
      });
    },
  });
};
</script>

<template>
  <Modal :show="show" @close="$emit('close')">
    <div class="p-6">
      <h2 class="text-lg font-medium text-gray-900 dark:text-white">
        Adicionar Sessão
      </h2>
      <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">
        Adicione uma nova sessão para <b>{{ props.patient.name }}</b> em <b>{{ props.package.title }}</b>
      </p>



      <!--Alerta se a cobrança automática está desativada-->
      <div v-if="!props.package.automatic_billing" class="p-4 mb-4 text-sm text-blue-800 rounded-xl bg-blue-50 dark:bg-dark-eval-1 dark:text-blue-400">
        <p>
          A cobrança automática do pacote está desativada, acesse a aba detalhes para ativar.
        </p>
      </div>

      <form @submit.prevent="addNewSession" class="space-y-5">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Paciente
            </label>
            <Input :disabled="true" type="text" v-model="form.patient_name" class="mt-1 block w-full"
              :class="{ 'bg-gray-100 dark:bg-dark-eval-1 cursor-not-allowed': true }" required />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Valor da Sessão
            </label>
            <Input type="number" step="0.01" v-model="form.value" class="mt-1 block w-full" required />
            <InputError :message="form.errors.value" class="mt-2" />
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
            Data da sessão
          </label>
          <Input type="date" v-model="form.date" class="mt-1 block w-full" required />
          <InputError :message="form.errors.date" class="mt-2" />
        </div>

        <div class="grid grid-cols-2 gap-5">
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Início
            </label>
            <Input type="time" v-model="form.start_time" class="mt-1 block w-full" required />
            <InputError :message="form.errors.start_time" class="mt-2" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Término
            </label>
            <Input type="time" v-model="form.end_time" class="mt-1 block w-full" required />
            <InputError :message="form.errors.end_time" class="mt-2" />
          </div>
        </div>

        <div class="space-y-5">
          <div class="flex items-center gap-5">
            <label class="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" v-model="form.automatic_reminder" class="sr-only peer">
              <div
                class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-aura_blue-main">
              </div>
            </label>

            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
              Enviar lembrete automático
            </label>
          </div>
       
     
          <div v-if="user.google_calendar_sync_enabled">
            <div class="flex items-center gap-5">
            <label class="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" v-model="form.sync_with_google_calendar" class="sr-only peer">
              <div
                class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-aura_blue-main">
              </div>
            </label>

            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
              Sincronizar com Google Agenda
            </label>
          </div>
          <div v-if="form.sync_with_google_calendar" class="flex items-center gap-5">
            <label class="relative inline-flex items-center cursor-pointer">
              <input type="checkbox" v-model="form.generate_google_meet_link" class="sr-only peer">
              <div
                class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-aura_blue-main">
              </div>
            </label>

            <label class="text-sm font-medium text-gray-700 dark:text-gray-300">
              Gerar Link para o Google Meet
            </label>
          </div>
          </div>

          <div v-else>
            <p class="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Para sincronizar com o Google Agenda, você precisa ativar a sincronização no <a :href="route('google.calendar.redirect')" class="text-blue-500">Google Calendar</a>.
            </p>
          </div>

          <div v-if="form.automatic_reminder">
            <label class="block text-sm font-medium text-gray-700 dark:text-gray-300">
              Data do Lembrete
            </label>
            <Input type="datetime-local" v-model="form.notify_at" class="mt-1 block w-full" />
            <InputError :message="form.errors.notify_at" class="mt-2" />
          </div>
        </div>


        <div class="mt-6 flex justify-end space-x-3">
          <Button type="button" variant="secondary" class="shadow-none" @click="$emit('close')">
            Cancelar
          </Button>
          <Button @click="addNewSession" :disabled="form.processing">
            <span v-if="form.processing">Carregando...</span>
            <span v-else>Adicionar</span>
          </Button>
        </div>
      </form>
    </div>
  </Modal>
</template>
