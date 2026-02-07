<script setup>
import Button from '@/Components/Button.vue';
import Dropdown from '@/Components/Dropdown.vue';
import DropdownLink from '@/Components/DropdownLink.vue';
import { DotsVerticalIcon, ClockIcon, CalendarIcon, XCircleIcon, CheckCircleIcon, PaperAirplaneIcon } from '@heroicons/vue/outline';
import { ref } from 'vue';

const today = ref(new Date().toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
const yesterday = ref(new Date(new Date().setDate(new Date().getDate() - 1)).toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));

// Dados simulados para a agenda
const appointments = ref([
    {
        id: 1,
        patient_name: 'Maria Silva',
        date: today.value,
        start_time: '09:00',
        end_time: '10:00',
        status: 'confirmed',
        notify_at: yesterday.value,
        notify_status: 'done',
        type: 'Sessão Individual',
        automatic_reminder: true
    },
    {
        id: 2,
        patient_name: 'João Santos',
        date: today.value,
        start_time: '10:30',
        end_time: '11:30',
        status: 'pending',
        notify_at: yesterday.value,
        notify_status: 'processing',
        type: 'Pacote',
        automatic_reminder: true
    },
    {
        id: 3,
        patient_name: 'Ana Oliveira',
        date: today.value,
        start_time: '12:00',
        end_time: '13:00',
        status: 'cancelled',
        notify_at: yesterday.value,
        notify_status: 'cancelled',
        type: 'Pacote'
    }
]);

const statusColors = {
    confirmed: {
        bg: 'bg-green-100 dark:bg-green-800',
        text: 'text-green-700 dark:text-green-300',
        border: 'border-green-300 dark:border-green-700'
    },
    pending: {
        bg: 'bg-yellow-100 dark:bg-yellow-800',
        text: 'text-yellow-700 dark:text-yellow-300',
        border: 'border-yellow-300 dark:border-yellow-700'
    },
    cancelled: {    
        bg: 'bg-red-100 dark:bg-red-800',
        text: 'text-red-700 dark:text-red-300',
        border: 'border-red-300 dark:border-red-700'
    },
    done: {
        bg: 'bg-green-100 dark:bg-green-800',
        text: 'text-green-700 dark:text-green-300',
        border: 'border-green-300 dark:border-green-700'
    },
};

const statusText = {
    confirmed: 'Confirmada',
    pending: 'Pendente',
    cancelled: 'Cancelada',
};

const getStatusColor = (status) => {
    return statusColors[status].bg;
};

const getStatusText = (status) => {
    return statusText[status];
};

const calculateDuration = (start_time, end_time) => {
    const startTime = new Date(`2000-01-01T${start_time}`);
    const endTime = new Date(`2000-01-01T${end_time}`);
    const duration = endTime - startTime;
    const hours = Math.floor(duration / (1000 * 60 * 60));
    const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60));
    return `${hours}h ${minutes}m`;
};

const notifyStatusText = {
    cancelled: 'Sessão cancelada',
    processing: 'Confirmação de presença aguardando para ser enviada',
    done: 'Confirmação de presença enviada',
    failed: 'Falha ao enviar notificação',
};

const getNotifyStatusTitle = (notify_status) => {
    return notifyStatusText[notify_status];
};
</script>

<template>
    <div class="h-full p-4 bg-gray-100 dark:bg-dark-eval-0 border border-gray-200 dark:border-gray-700 rounded-b-2xl">
        <!-- Header da Agenda -->
        <div class="flex items-center justify-between mb-6">
            <div>
                <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                    Hoje
                </h3>
            </div>
            <button class="px-4 py-2 bg-aura_blue-main text-white rounded-lg text-sm">
                Nova Sessão
            </button>
        </div>

        <!-- Lista de Agendamentos -->
        <div class="space-y-3">
            <div v-for="appointment in appointments" class="group relative overflow-hidden rounded-2xl transition-all duration-300"
            :class="[
                appointment.status === 'done'
                ? 'bg-transparent shadow-none border border-gray-200 dark:border-gray-700 dark:bg-dark-eval-1/50'
                : 'bg-white shadow-md dark:bg-dark-eval-1',
            ]"
            >
                <div class="p-4 space-y-5">
                    <!-- Cabeçalho da sessão -->
                    <div class="w-full space-y-5 sm:space-y-4">
                        <div class="w-full flex items-center justify-between">
                            <div>
                                <h3 class="font-semibold text-gray-900 dark:text-white">
                                    {{ appointment.patient_name }}
                                </h3>
                            </div>

                            <div class="flex items-center justify-end space-x-1">
                                <div>
                                    <p v-show="appointment.type === 'package'"
                                        class="text-xs px-2 py-1 rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300">
                                        Pacote
                                    </p>
                                    <p v-show="appointment.type === 'individual'"
                                        class="text-xs px-2 py-1 rounded-lg bg-cyan-100 text-cyan-700 dark:bg-cyan-900 dark:text-cyan-300">
                                        Avulsa
                                    </p>
                                </div>

                                <!-- DROPDOWN OF DOTSVERTICALICON -->
                                <Dropdown align="right" width="64">
                                    <template #trigger>
                                        <DotsVerticalIcon class="w-5 text-gray-700 dark:text-gray-400 cursor-pointer" />
                                    </template>

                                    <template #content>
                                        <p class="cursor-pointer hover:bg-gray-100 block w-full px-4 py-2 text-sm leading-5 text-left text-gray-700 transition 
                                        duration-300 ease-in-outhover:bg-gray-100 focus:outline-none focus:bg-gray-100 
                                        dark:focus:text-white dark:focus:bg-dark-eval-3 dark:text-gray-400 dark:hover:text-gray-200 
                                        dark:hover:bg-dark-eval-3" 
                                        v-show="appointment.status !== 'cancelled' && appointment.status !== 'done'" href="#">
                                            Cancelar sessão
                                        </p>

                                        <p class="cursor-pointer hover:bg-gray-100 block w-full px-4 py-2 text-sm leading-5 text-left text-gray-700 transition 
                                        duration-300 ease-in-outhover:bg-gray-100 focus:outline-none focus:bg-gray-100 
                                        dark:focus:text-white dark:focus:bg-dark-eval-3 dark:text-gray-400 dark:hover:text-gray-200 
                                        dark:hover:bg-dark-eval-3" href="#">
                                            Ver sessões de {{ appointment.patient_name.split(' ')[0] }}
                                        </p>

                                        <p class="cursor-pointer hover:bg-gray-100 block w-full px-4 py-2 text-sm leading-5 text-left transition duration-300 ease-in-out
                                        focus:outline-none focus:bg-gray-100 dark:focus:text-white dark:focus:bg-dark-eval-3
                                        dark:hover:bg-dark-eval-3 text-red-500 dark:hover:text-red-500 dark:text-red-400">
                                            Excluir sessão
                                        </p>
                                    </template>
                                </Dropdown>
                            </div>
                        </div>

                        <div class="w-full flex items-center justify-between">
                            <div class="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400">
                                <ClockIcon class="h-4 w-4" />
                                <span class="cursor-" title="Inicio">
                                    {{ appointment.start_time }}
                                </span>
                                <span class="text-gray-300 dark:text-gray-600">|</span>
                                <span class="cursor-" title="Duração">
                                    {{ calculateDuration(appointment.start_time, appointment.end_time) }}
                                </span>
                            </div>

                            <span class="items-center gap-1.5 rounded-lg px-3 py-1 text-sm font-medium" 
                            :class="[getStatusColor(appointment.status), getStatusText(appointment.status)]">
                                {{ getStatusText(appointment.status) }}
                            </span>
                        </div>
                    </div>

                    <div v-if="appointment.automatic_reminder" class="w-auto mb-4 rounded-xl bg-gray-100 p-3 dark:bg-gray-700 space-y-2" 
                    :class="{'border border-gray-200 dark:border-gray-500': appointment.status === 'done'}">
                        <div class="flex flex-col gap-1">
                            <p v-if="appointment.status === 'cancelled'"
                                class="w-auto text-xs font-medium text-gray-500 dark:text-gray-400">
                                Sessão cancelada
                            </p>

                            <div v-else class="gap-2 space-y-1">
                                <p class="w-auto text-xs font-medium text-gray-500 dark:text-gray-400">
                                    {{ 
                                        appointment.notify_status === 'cancelled' ? 'Sessão cancelada' :
                                        appointment.notify_status === 'processing' ? 'Confirmação de presença será enviada em:' :
                                        appointment.notify_status === 'done' ? 'Confirmação de presença entregue' :
                                        'Falha ao enviar notificação' 
                                    }}
                                </p>

                                <div class="w-full flex items-center justify-between gap-2">
                                    <div class="w-full flex items-center justify-start gap-2">
                                        <span class="text-sm text-gray-700 dark:text-gray-300">
                                            {{ appointment.notify_at }}
                                        </span>

                                        <span class="flex items-center gap-2" :title="getNotifyStatusTitle(appointment.notify_status)">
                                            <span class="relative flex h-2.5 w-2.5">
                                                <span class="absolute inline-flex h-full w-full rounded-full opacity-75" :class="{
                                                'animate-ping bg-amber-400': appointment.notify_status === 'processing',
                                                'bg-emerald-400': appointment.notify_status === 'done',
                                                'bg-red-400': appointment.notify_status === 'failed',
                                                }"></span>
                                                <span class="relative inline-flex rounded-full h-2.5 w-2.5" :class="{
                                                'bg-amber-400': appointment.notify_status === 'processing',
                                                'bg-emerald-400': appointment.notify_status === 'done',
                                                'bg-red-400': appointment.notify_status === 'failed',
                                                }"></span>
                                            </span>
                                        </span>
                                    </div>

                                    <button
                                        class="text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-gray-100 transition-all duration-300 :hover:bg-gray-200 dark:hover:bg-gray-900 rounded-md p-1"
                                        title="Enviar um lembrete de sessão para o paciente">
                                        <PaperAirplaneIcon class="size-4 rotate-90" />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Ações -->
                    <div class="w-full flex items-center sm:justify-end justify-between gap-2">
                        <button
                            v-if="appointment.status !== 'done'"
                            title="Reagendar sessão"
                            @click="showRescheduleModal = true"
                            class="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-gray-100 px-4 py-2.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-200 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-dark-eval-2"
                        >
                            <CalendarIcon class="h-4 w-4" />
                            <span>Reagendar</span>
                        </button>
                        
                        <button v-if="appointment.status !== 'done' && appointment.status !== 'cancelled'" 
                            class="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-aura_blue-main px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-aura_blue-dark"
                            title="Marcar sessão como realizada"
                        >
                            <CheckCircleIcon class="h-4 w-4" />
                            <span>Realizada</span>
                        </button>

                        <button v-show="appointment.status === 'done' && appointment.notify_status !== 'cancelled'"
                            class="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-700"
                            title="Marcar sessão como não realizada"
                        >
                            <XCircleIcon class="h-4 w-4" />
                            <span>Não realizada</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template> 