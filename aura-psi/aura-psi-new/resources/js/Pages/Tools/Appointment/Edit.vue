<script setup>
import Button from '@/Components/Button.vue';
import Input from '@/Components/FormComponentes/Input.vue';
import InputError from '@/Components/FormComponentes/InputError.vue';
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue';
import Label from '@/Components/FormComponentes/Label.vue';
import { update } from '@/Composables/inertiaCrud';
import AuthenticatedLayout from '@/Layouts/Authenticated.vue';
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import { CheckIcon } from '@heroicons/vue/outline';
import { useForm } from '@inertiajs/vue3';

const props = defineProps({
    appointment: Object,
    patient: Object,
    notify: Boolean,
});

const form = useForm({
    appointment_id: props.appointment.id,
    appointment_date: props.appointment.date,
    appointment_start: props.appointment.start_time,
    appointment_end: props.appointment.end_time,
    automatic_reminder: props.appointment.automatic_reminder == 1 ? true : false,
    notify_at: props.appointment.notify_at,
});

const formatDate = (rawDate, withHours) => {
    const [date, hours] = rawDate.split(' ');
    const [year, month, day] = date.split('-');

    if (withHours) {
        return `${day}/${month}/${year} - ${hours.slice(0, 5)}`;
    }

    return `${day}/${month}/${year}`;
};
</script>

<template>
<AuthenticatedLayout title="Editar Sessão">
    <template #header>
        <div class="max-w-2xl mx-auto space-y-4">
            <RedirectBackButton :default-previous-route="route('patients.sessions', props.patient.id)"/>
            <p class="w-full text-center font-semibold text-gray-600 dark:text-gray-400 text-lg">
                Sessão do dia <span class="font-bold text-indigo-600">{{ formatDate(props.appointment.date) }}</span>, às {{ props.appointment.start_time }}.
            </p>
        </div>
    </template>

    <div class="max-w-2xl mx-auto p-5 overflow-hidden bg-white rounded-2xl shadow-md dark:bg-dark-eval-1">
        <div class="grid grid-cols-1 gap-4 flex items-center">
            <!-- Patient Name -->
            <div class="flex flex-col w-full space-y-2">
                <Label for="patient_name" value="Paciente" class="text-lg font-semibold"/>
                <p class="bg-gray-200 border border-gray-300 text-gray-900 text-sm p-2.5 rounded-lg
                    dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white cursor-blocked">
                    {{ props.patient.name }}
                </p>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 w-full gap-4">
                <!-- Date -->
                <div class="flex flex-col w-full space-y-2">
                    <Label for="appointment_date" value="Data da Sessão" class="text-lg font-semibold"/>
                    <input v-model="form.appointment_date" type="date" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm
                        rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full
                        p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400
                        dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" required />
                    <span class="text-sm text-red-500">{{ form.errors.appointment_date }}</span>
                </div>

                <!-- Start & End Time -->
                <div class="flex flex-col w-full space-y-2">
                    <Label for="appointment_time" value="Horário de início/término" class="text-lg font-semibold"/>
                    <div class="flex w-full">
                        <input v-model="form.appointment_start" type="time" class="border-r-0 border-b rounded-r-none bg-gray-50 border leading-none border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" required />
                        <input v-model="form.appointment_end" type="time" class="border-l-0 rounded-l-none bg-gray-50 border leading-none border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500" required />
                    </div>

                    <div class="flex flex-col">
                        <span class="text-sm text-red-500">{{ form.errors.appointment_start }}</span>
                        <span class="text-sm text-red-500">{{ form.errors.appointment_end }}</span>
                    </div>
                </div>
            </div>

            <!-- Automatic Reminder Toggle -->
            <div v-show="props.notify" class="flex flex-col w-full space-y-2">
                <Label for="automatic_reminder" value="Lembrete automático" class="text-lg font-semibold"/>
                <label class="inline-flex items-center cursor-pointer">
                    <input v-model="form.automatic_reminder" type="checkbox" class="sr-only peer">
                    <div class="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    <span class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">
                        {{ form.automatic_reminder == true ? 'Ativado' : 'Desativado' }}
                    </span>
                </label>
                <span class="text-sm text-red-500">{{ form.errors.automatic_reminder }}</span>
            </div>



            <!-- Reminder Datetime -->
            <div v-show="props.notify && form.automatic_reminder" class="flex flex-col w-full space-y-2">
                <Label for="notify_at" value="Data do lembrete de confirmação" class="text-lg font-semibold"/>
                <input v-model="form.notify_at" type="datetime-local" class="bg-gray-50 border border-gray-300 text-gray-900
                    text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500
                    block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600
                    dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500
                    dark:focus:border-blue-500" required />
                <span class="text-sm text-red-500">{{ form.errors.notify_at }}</span>
            </div>

            <!-- Botão para salvar a sessão -->
            <Button @click="update(route('sessions.update', props.appointment), form, 'Sessão')" :disabled="form.processing" variant="primary"
            class="w-full flex flex-row items-center justify-center text-center">
                <CheckIcon v-show="!form.processing" aria-hidden="true" class="w-6" />
                <img v-show="form.processing" src="/img/icon-loading-white.svg" alt="">
                <span>{{ (form.processing) ? 'Aguarde...' : 'Editar Sessão' }}</span>
            </Button>
        </div>
    </div>
</AuthenticatedLayout>
</template>
