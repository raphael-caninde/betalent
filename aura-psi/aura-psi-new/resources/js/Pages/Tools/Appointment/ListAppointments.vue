<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import Button from '@/Components/Button.vue';
import {
    handleClose
} from '@/Composables/modal.js'
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import { router, usePage } from '@inertiajs/vue3';
import {
    destroy
} from "@/Composables/inertiaCrud";
import {
    BellIcon,
    XCircleIcon,
    TrashIcon,
    PencilIcon
} from "@heroicons/vue/outline";
import {
    toast
} from "vue3-toastify";

const page = usePage();

const user = computed(() => page.props.auth.user);
const pageProps = computed(() => page.props);

const props = defineProps({
    patient: {
        type: Object,
        default: () => ({
            appointments: []
        })
    },
    notify: Boolean
});

// Estado de paginação
const currentPage = ref(1);
const perPage = ref(10); // Número de itens por página

// Computed para calcular os appointments paginados
const paginatedAppointments = computed(() => {
    const start = (currentPage.value - 1) * perPage.value;
    const end = start + perPage.value;
    return props.patient.appointments.slice(start, end);
});

// Número total de páginas
const totalPages = computed(() => {
    return Math.ceil(props.patient.appointments.length / perPage.value);
});

const formatDate = (rawDate, withHours) => {
    const [date, hours] = rawDate.split(' ');
    const [year, month, day] = date.split('-');

    if(withHours){
        return `${day}/${month}/${year} às ${hours.slice(0, 5)}`;
    }

    return `${day}/${month}/${year}`;
};

// Funções para navegar entre as páginas
const goToPreviousPage = () => {
    if (currentPage.value > 1) {
        currentPage.value--;
    }
};

const goToNextPage = () => {
    if (currentPage.value < totalPages.value) {
        currentPage.value++;
    }
};

// Função para enviar lembrete manualmente
function sendReminder(appointment) {
    appointment.isProcessing = true;
    router.visit(route('sessions.notify'), {
        method: 'post',
        data: appointment,
        replace: false,
        preserveState: true,
        preserveScroll: true,
        only: [],
        onSuccess:() => {
            appointment.isProcessing = true;
            toast(`Lembrete da sessão Nº ${appointment.id} foi enviado!`, {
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
        }
    });
}

// Função para registrar o listener do WebSocket
const listenForEvent = () => {
    window.Echo.private(`Processed.Notify.Whatsapp.${user.value.id}`)
        .listen('ProcessedNotifyWhatsapp', (e) => {
            console.log(e);
            const appointment = props.patient.appointments.find(a => a.id === e.appointment_id);
            if (appointment) {
                appointment.isProcessing = false;

                if (e.status) {
                    toast(`O lembrete da sessão Nº${e.appointment_id} foi entregue com sucesso para o(a) paciente ${props.patient.name}`, {
                        autoClose: 4000,
                        position: toast.POSITION.TOP_RIGHT,
                        type: toast.TYPE.SUCCESS,
                    });
                } else {
                    toast(`Não foi possível entregar o lembrete da sessão Nº${e.appointment_id}. Se o problema persistir, entre em contato com o suporte.`, {
                        autoClose: 4000,
                        position: toast.POSITION.TOP_RIGHT,
                        type: toast.TYPE.ERROR,
                    });
                }
            }
        });
};

// Registrar o listener ao montar o componente e removê-lo ao desmontar
onMounted(() => {
    listenForEvent();
});

onBeforeUnmount(() => {
    window.Echo.private(`Processed.Notify.Whatsapp.${user.value.id}`).stopListening('ProcessedNotifyWhatsapp');
});

function getTitle(status) {
    switch (status) {
        case 'processing':
            return 'Lembrete pendente';
        case 'done':
            return 'Lembrete enviado';
        case 'failed':
            return 'Lembrete falhou';
        default:
            return 'Status desconhecido';
    }
}
</script>

<template>
    <div v-if="props.patient.appointments.length">
        <div class="max-w-5xl mx-auto space-y-3">
            <div class="w-ful flex justify-center items-center">
                <p class="font-semibold text-gray-600 dark:text-gray-400 text-[17px]">
                    Todas as sessões de <span class="font-bold text-indigo-600">{{ props.patient.name }}</span>
                </p>
            </div>

            <div class="relative overflow-x-auto rounded-lg shadow-md dark:bg-dark-eval-1">
                <table class="min-w-full text-sm text-left text-gray-500 dark:text-gray-400">
                    <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                        <tr>
                            <th scope="col" class="px-6 py-3 text-center">Nº</th>
                            <th class="py-3 px-4 text-center">Data da Sessão</th>
                            <th class="py-3 px-4 text-center">Horário</th>
                            <th class="py-3 px-4 text-center">Valor</th>
                            <th class="py-3 px-4 text-center">Lembrete Automático</th>
                            <th class="py-3 px-4 text-center">Lembrete Manual</th>
                            <th class="py-3 px-4 text-center">Status</th>
                            <th class="py-3 px-4 text-center"></th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="appointment in paginatedAppointments" :key="appointment.id" class="bg-white border-t dark:bg-dark-eval-1 dark:border-gray-700">
                            <td class="px-4 py-2 text-center">#{{ appointment.id }}</td>
                            <td class="px-4 py-2 text-center">{{ formatDate(appointment.date) }}</td>
                            <td class="px-4 py-2 text-center">{{ appointment.start_time }}</td>
                            <td class="px-4 py-2 text-center">R${{ appointment.value }}</td>
                            <td class="py-4">
                                <div v-if="appointment.notify_at" class="flex flex-row justify-center">
                                    <p class="flex items-center gap-3 " :title="getTitle(appointment.notify_status)">
                                        {{ formatDate(appointment.notify_at, true) }}
                                        <span class="relative flex items h-3 w-3 cursor-pointer">
                                            <span class="absolute inline-flex h-full w-full rounded-full opacity-75" :class="{
                                                    'bg-yellow-400 animate-ping': (appointment.notify_status === 'processing'),
                                                    'bg-green-400': (appointment.notify_status === 'done'),
                                                    'bg-red-400': (appointment.notify_status === 'failed'),
                                                }">
                                            </span>
                                            <span class="relative inline-flex rounded-full h3 w-3" :class="{
                                                    'bg-yellow-400 ': (appointment.notify_status === 'processing'),
                                                    'bg-green-400': (appointment.notify_status === 'done'),
                                                    'bg-red-400': (appointment.notify_status === 'failed'),
                                                }">
                                            </span>
                                        </span>
                                    </p>

                                </div>
                                <div v-else class="flex flex-col items-center mx-auto">
                                    <p>Desativado</p>
                                </div>
                            </td>
                            <td class="px-4 py-2 text-center">
                                <Button variant="secondary" @click="sendReminder(appointment)" :disabled="appointment.isProcessing || appointment.status != 'pending'" size="sm" class="rounded-full shadow-none bg-transparent hover:bg-gray-200 transition duration-300 gap-2" title="Enviar lembrete manualmente">
                                    <BellIcon  aria-hidden="true" class="w-6 text-gray-400" />
                                </Button>
                            </td>
                            <td class="px-4 py-2 text-center">
                                <span v-if="appointment.status === 'pending'" class="p-1 px-2 bg-yellow-200 text-yellow-600 rounded-lg">Pendente</span>
                                <span v-else-if="appointment.status === 'confirmed'" class="p-1 px-2 bg-green-200 font-semibold text-green-600 rounded-lg">Confirmada</span>
                                <span v-else-if="appointment.status === 'cancelled'" class="p-1 px-2 bg-red-200 font-semibold text-red-600 rounded-lg">Cancelada</span>
                            </td>
                            <td class="px-4 py-2 text-center">
                                <div class="flex flex-row items-center justify-center space-x-3">
                                    <Button :href="route('sessions.edit', appointment)" size="sm" variant="primary" class="items-center gap-2 max-w-xs" v-slot="{ iconSizeClasses }">
                                        <PencilIcon aria-hidden="true" :class="iconSizeClasses" />
                                    </Button>

                                    <Button @click="destroy(route('sessions.destroy', appointment.id), 'Sessão')" size="sm" variant="danger" class="items-center gap-2 max-w-xs" v-slot="{ iconSizeClasses }">
                                        <TrashIcon aria-hidden="true" :class="iconSizeClasses" />
                                    </Button>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>c
            </div>

            <!-- Paginação -->
            <div v-if="totalPages > perPage" class="flex justify-between items-center mt-4">
                <Button @click="goToPreviousPage" :disabled="currentPage === 1">Anterior</Button>
                <span class="text-sm">Página {{ currentPage }} de {{ totalPages }}</span>
                <Button @click="goToNextPage" :disabled="currentPage === totalPages">Próxima</Button>
            </div>
        </div>
    </div>
    <div v-else class="max-w-7xl mx-auto p-6 text-center text-gray-600">
        <p>Não há sessões registradas para este paciente.</p>
    </div>
</template>
