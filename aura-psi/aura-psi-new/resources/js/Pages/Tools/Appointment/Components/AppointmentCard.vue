<script setup>
import Button from '@/Components/Button.vue';
import { update } from '@/Composables/inertiaCrud';
import { CheckCircleIcon, EyeIcon, XIcon, BellIcon } from '@heroicons/vue/outline';
import { useForm } from '@inertiajs/vue3';
import { ref } from 'vue';

const props = defineProps({
    appointment: {
        type: Object,
        default: {}
    }
})

const form = useForm({
    ...props.appointment
});

const appointmentWasDone = ref(props.appointment.presence)

const formatDate = (rawDate, withHours) => {
    const [date, hours] = rawDate.split(" ");
    const [year, month, day] = date.split("-");

    if (withHours) {
        return `${day}/${month}/${year} às ${hours.slice(0, 5)}`;
    }

    return `${day}/${month}/${year}`;
};

function getTitle(status) {
    switch (status) {
        case "processing":
            return "Mensagem de confirmação ainda não foi enviada";
        case "done":
            return "Mensagem de confirmação enviada";
        case "failed":
            return "Envio da mensagem de confirmação falhou";
        default:
            return "Status desconhecido";
    }
}

function setAppointmentToDone(){
    appointmentWasDone.value = !appointmentWasDone.value;

    return update(route('frequencies.update'), useForm({
        appointment_id: props.appointment.id,
        presence: props.appointment.presence
    }), 'Status');
}
</script>

<template>
    <div class="w-full rounded-2xl p-3 px-4 space-y-3 transition duration-300" :id="appointment.id"
    :class="{ 'bg-transparent border border-gray-300': appointmentWasDone, 'bg-white shadow-md dark:bg-gray-700': !appointmentWasDone }">
        <div class="w-full flex items-center justify-between">
            <div class="text-xs text-gray-500 dark:text-gray-400">
                #ID: {{ appointment.id }}
            </div>
            <div class="whitespace-nowrap">
                <p class="text-gray-600 dark:text-white text-sm sm:text-base font-medium">
                    <strong>{{ appointment.patient.name.split(' ')[0] }}</strong>, às {{ appointment.start_time }}
                </p>
            </div>
            <div class="flex items-center justify-end sm:justify-center">
                <span v-if="appointment.status === 'pending'" title="Sessão ainda não foi confirmada pelo paciente"
                class="p-1 px-2 bg-yellow-200 text-yellow-600 text-sm font-medium rounded-lg border border-yellow-300">
                    Não confirmada
                </span>

                <span v-if="appointment.status === 'confirmed'" title="Sessão foi confirmada pelo paciente"
                class="p-1 px-2 bg-green-200 text-green-600 text-sm font-medium rounded-lg border border-green-300">
                    Confirmada
                </span>

                <span v-if="appointment.status === 'cancelled'" title="Sessão foi cancelada"
                class="p-1 px-2 bg-red-200 text-red-600 text-sm font-medium rounded-lg border border-red-300">
                    Cancelada
                </span>
            </div>
        </div>

        <div v-if="appointment.notify_at" class="w-full p-2 rounded-2xl border border-gray-200 bg-gray-100 dark:bg-dark-eval-1 dark:border-gray-600">
            <div class="w-full text-center space-y-2 text-gray-600 dark:text-gray-300">
                <p class="w-full text-sm text-center items-center gap-3"
                :title="getTitle(appointment.notify_status)">
                    Confirmação de sessão automática:
                </p>
                <div class="w-full flex items-center">
                    <p class="w-full text-gray-600 dark:text-gray-300 text-sm font-medium flex items-center justify-center gap-2">
                        {{ formatDate(appointment.notify_at, true) }}

                        <span class="relative flex items h-3 w-3">
                            <span class="absolute inline-flex h-full w-full rounded-full opacity-75" :class="{
                                'bg-yellow-400 animate-ping': appointment.notify_status === 'processing',
                                'bg-green-400': appointment.notify_status === 'done',
                                'bg-red-400': appointment.notify_status === 'failed',
                            }">
                            </span>
                            <span class="relative inline-flex rounded-full h3 w-3" :class="{
                                'bg-yellow-400 ': appointment.notify_status === 'processing',
                                'bg-green-400': appointment.notify_status === 'done',
                                'bg-red-400': appointment.notify_status === 'failed',
                            }">
                            </span>
                        </span>
                    </p>
               
                </div>
            </div>
        </div>
        <div v-else class="w-full p-3">
            <p class="w-full text-center text-sm font-medium text-gray-600 dark:text-gray-300">
                Confirmação de sessão automática está desativada.
            </p>
        </div>

        <div class="w-full grid grid-cols-2 gap-2">
            <Button :href="route('patients.sessions', appointment.patient.id)" class="w-full shadow-none" variant="secondary" size="sm" v-slot="{ iconSizeClasses }">
                <div class="w-full flex items-center justify-center space-x-2">
                    <EyeIcon aria-hidden="true" :class="iconSizeClasses" />
                    <p class="w-auto text-center">Ver sessões</p>
                </div>
            </Button>

            <Button v-if="!appointmentWasDone" @click="setAppointmentToDone()" class="w-full" size="sm" v-slot="{ iconSizeClasses }"
            title="Ao clicar neste botão, você estará marcando esta sessão como realizada e registraremos a presença deste paciente nesta sessão">
                <div class="w-full flex items-center justify-center space-x-2">
                    <CheckCircleIcon aria-hidden="true" :class="iconSizeClasses" />
                    <p class="w-auto text-center">Realizada</p>
                </div>
            </Button>
            <Button v-else @click="setAppointmentToDone()" class="w-full" variant="danger" size="sm" v-slot="{ iconSizeClasses }"
            title="Ao clicar neste botão, você estará desmarcando esta sessão como realizada e removeremos a presença deste paciente nesta sessão">
                <div class="w-full flex items-center justify-center space-x-2">
                    <XIcon aria-hidden="true" :class="iconSizeClasses" />
                    <p class="w-auto text-center">Não realizada</p>
                </div>
            </Button>
        </div>
    </div>
</template>
