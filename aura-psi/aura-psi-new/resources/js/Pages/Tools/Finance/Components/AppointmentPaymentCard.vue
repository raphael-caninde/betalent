<script setup>
import Button from "@/Components/Button.vue";
import Dropdown from "@/Components/Dropdown.vue";
import DropdownLink from "@/Components/DropdownLink.vue";
import { formatDate } from "@/Composables/AuraUtils";
import { update } from "@/Composables/inertiaCrud";
import { format } from "date-fns";
import {
    CheckCircleIcon,
    CubeIcon,
    CurrencyDollarIcon,
    DocumentTextIcon,
    DotsVerticalIcon,
    PencilIcon,
    XCircleIcon,
    XIcon,
    DocumentDownloadIcon
} from "@heroicons/vue/outline";
import { Link, router, useForm, usePage } from "@inertiajs/vue3";
import { ref, watch } from "vue";
import Modal from "@/Components/Modal.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import InputError from "@/Components/FormComponentes/InputError.vue";
import { computed } from "vue";
import Checkbox from "@/Components/FormComponentes/Checkbox.vue";
import { toast } from "vue3-toastify";

const props = defineProps({
    payment: {
        type: Object,
        default: {},
    },
});

const emit = defineEmits(['updatePaymentStatus']);

const paymentWasPaid = ref(props.payment.status === "paid");

function brlCurrencyFormat(value) {
    return Number(value).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    });
}

function setToPaid(payment) {
    // Verifica se está marcando como pendente (quando o status atual é pago)
    let markAsPending = false;

    if (props.payment.status === 'paid') {
        const message = 'Deseja marcar como pendente? Se as cobranças já foram enviadas, você precisará editar as datas de cobrança para que o paciente receba a notificação.';
        markAsPending = confirm(message);
        
        // Se o usuário cancelou a operação, retorna sem fazer nada
        if (!markAsPending) {
            return;
        }
    }

    // Tratamento diferente para pacotes e pagamentos individuais
    if (payment.type === "package") {
        return update(route("package.paid", payment), useForm({}), "Pagamento");
    } else {
        let form = useForm({
            status: paymentWasPaid.value = !paymentWasPaid.value
        });

        payment.status = paymentWasPaid.value == true ? 'paid' : 'pending';
        emit('updatePaymentStatus', payment);
      
        // Atualiza o estado local após a confirmação da operação
        return update(route("finances.updateStatus", payment.id), form, "Pagamento");
    }
}

const getNotifyStatusTitle = (status) => {
    switch (status) {
        case "pending":
            return "Cobrança em processamento";
        case "done":
            return "Cobrança enviada com sucesso";
        case "failed":
            return "Falha ao enviar cobrança";
        case "cancelled":
            return "Cobrança não será enviada";
        default:
            return "";
    }
};

// Get all notifications (sent + future/current)
const getAllNotifications = (payment) => {
    // Verificação de segurança
    if (!payment || (payment.automatic_reminder === false)) {
        return [];
    }

    // Criar um array único de notificações em ordem cronológica
    const allNotifications = [];

    // 1. Adicionar notificação inicial (independente do status)
    if (payment.notify_payment_at) {
        allNotifications.push({
            title: "Cobrança inicial",
            date: payment.notify_payment_at,
            status: payment.notify_status || 'unknown',
            type: 'initial',
            isCurrent: payment.notify_status !== 'done' && payment.notify_status !== 'cancelled'
        });
    }

    // 2. Adicionar primeira notificação de follow-up (reenvio)
    if (payment.follow_ups && payment.follow_ups.length > 0 && payment.follow_ups[0].notify_follow_up_at) {
        // Só adiciona como "current" se a inicial já foi enviada e esta ainda não
        const isCurrent = payment.notify_status === 'done' &&
            payment.follow_ups[0].notify_status !== 'done' &&
            payment.follow_ups[0].notify_status !== 'cancelled';

        allNotifications.push({
            title: "Reenvio de cobrança",
            date: payment.follow_ups[0].notify_follow_up_at,
            status: payment.follow_ups[0].notify_status || 'unknown',
            type: 'resend',
            isCurrent: isCurrent
        });
    }

    // 3. Adicionar segunda notificação de follow-up (vencimento)
    if (payment.follow_ups && payment.follow_ups.length > 1 && payment.follow_ups[1].notify_follow_up_at) {
        // Só adiciona como "current" se a inicial e reenvio já foram enviados e esta ainda não
        const isCurrent = payment.notify_status === 'done' &&
            payment.follow_ups[0].notify_status === 'done' &&
            payment.follow_ups[1].notify_status !== 'done' &&
            payment.follow_ups[1].notify_status !== 'cancelled';

        allNotifications.push({
            title: "Notificação de vencimento",
            date: payment.follow_ups[1].notify_follow_up_at,
            status: payment.follow_ups[1].notify_status || 'unknown',
            type: 'due_date',
            isCurrent: isCurrent
        });
    }

    // Ordenar as notificações por data
    // allNotifications.sort((a, b) => {
    //     return new Date(a.date) - new Date(b.date);
    // });

    return allNotifications;
};

// Show/hide sent notifications list
const showSentNotifications = ref(false);
const toggleSentNotifications = () => {
    showSentNotifications.value = !showSentNotifications.value;
};

const formEditPayment = useForm({
    id: props.payment.id,
    appointment_id: props.payment.appointment_id,
    value: props.payment.value,
    automatic_reminder: props.payment.automatic_reminder,
    notify_payment_at: props.payment.notify_payment_at,
    payment_follow_up_date: props.payment.follow_ups[0] ? props.payment.follow_ups[0].notify_follow_up_at : null,
    charge_due_date: props.payment.charge_due_date
});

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

const errors = computed(() => usePage().props.errors);
const showEditPayment = ref(false);
function openEditPayment() {
    return showEditPayment.value = true;
}

function closeEditPayment() {
    return showEditPayment.value = false;
}

function editPayment() {
    formEditPayment.put(route('finance.updatePayment'), {
        onSuccess: () => {
            toast.success("Sessão atualizada com sucesso");
            closeEditPayment();
        },
        onError: (response) => {
            toast.error("Ocorreu um erro. Tente novamente.");
        },
        onFinish: () => {
        }
    });
}

function deletePayment() {
    router.delete(route('finance.destroyPayment', props.payment), {
        preserveScroll: true,
        onSuccess: () => {
            toast.success("Cobrança excluída com sucesso");
        },
        onError: () => {
            toast.error("Ocorreu um erro. Tente novamente.");
        }
    });
}

const infoPaymentCardExpanded = ref(false);
const toggleInfoPaymentCard = () => {
    infoPaymentCardExpanded.value = !infoPaymentCardExpanded.value;
}
</script>

<template>
    <div class="w-full p-4 rounded-2xl space-y-5 transition duration-300" :id="props.payment.id" :class="{
        'bg-transparent border border-gray-200 dark:border-gray-700':
            paymentWasPaid,
        'bg-white shadow-md dark:bg-dark-eval-1': !paymentWasPaid,
    }">
             <div class="text-xs text-gray-500 dark:text-gray-400">
                #ID: {{ props.payment.id }}
            </div>
        <div class="w-full flex items-center justify-between">
   
            <div class="w-full flex items-center justify-start space-x-3">
                <div class="p-3 rounded-lg" :class="{
                    'bg-green-200 dark:bg-green-700': paymentWasPaid,
                    'bg-gray-200 dark:bg-gray-700': !paymentWasPaid,
                }">
                    <DocumentTextIcon class="size-6" :class="{
                        'text-green-600 dark:text-green-400': paymentWasPaid,
                        'text-gray-600 dark:text-gray-400': !paymentWasPaid,
                    }" />
                </div>

                <div class="">
                    <h3 class="font-semibold text-gray-900 dark:text-gray-100">
                        {{ props.payment.patient.name }}
                    </h3>
                    <div class="gap-2">
                        <p class="text-sm text-gray-600 dark:text-gray-400">Sessão avulsa</p>

                    </div>
                </div>
            </div>

            <!-- DROPDOWN OF DOTSVERTICALICON -->
            <Dropdown v-show="props.payment.appointment.status != 'cancelled'" align="right" width="48">
                <template #trigger>
                    <DotsVerticalIcon class="w-5 text-gray-700 dark:text-gray-400 cursor-pointer" />
                </template>

                <template #content>
                    <button @click="openEditPayment()" class="block w-full px-4 py-2 text-sm leading-5 text-left text-gray-700 transition duration-150 ease-in-out
                    hover:bg-gray-100 focus:outline-none focus:bg-gray-100 dark:focus:text-white dark:focus:bg-dark-eval-3 dark:text-gray-400
                    dark:hover:text-gray-200 dark:hover:bg-dark-eval-3">
                        Editar
                    </button>

                    <button @click="deletePayment()"
                        class="block w-full px-4 py-2 text-sm leading-5 text-left text-red-500 transition duration-150 ease-in-out
                    hover:bg-red-100 focus:outline-none focus:bg-red-100 dark:focus:text-white dark:focus:bg-dark-eval-3 dark:hover:text-white dark:hover:bg-red-500">
                        Excluir
                    </button>
                </template>
            </Dropdown>
        </div>

        <div class="w-full flex items-center justify-between">
            <div class="text-base sm:text-base">
                Sessão do dia {{ format(new Date(props.payment.appointment.date + 'T00:00:00'), 'dd/MM/yyyy') }}
                <div class="text-xs font-medium" :class="{
                    'text-red-500 dark:text-red-400': props.payment.appointment.status === 'cancelled',
                    'text-green-500 dark:text-green-400': props.payment.appointment.status === 'paid',
                    'text-amber-500 dark:text-amber-400': props.payment.appointment.status === 'pending',
                }">
                    <span v-if="props.payment.appointment.status === 'cancelled'">
                        Sessão cancelada
                    </span>
                </div>
                <div v-if="props.payment.appointment.status !== 'cancelled'" class="text-xs font-medium" :class="{
                    'text-green-600 dark:text-green-400 ': paymentWasPaid === true,
                    'text-amber-600 dark:text-amber-400': paymentWasPaid === false,
                }">
                    <span v-if="paymentWasPaid === true">
                        Pagamento confirmado
                    </span>
                    <span v-if="paymentWasPaid === false">
                        Pagamento pendente
                    </span>

                </div>
            </div>
            <p v-if="props.payment.appointment.status !== 'cancelled'"
                class="text-base sm:text-base text-gray-600 dark:text-gray-200">

                {{ brlCurrencyFormat(props.payment.value) }}
            </p>
        </div>

        <div v-if="props.payment.automatic_reminder && props.payment.notify_status !== 'failed' && props.payment.status !== 'cancelled' && !paymentWasPaid"
            class="w-auto rounded-xl bg-gray-100 border border-gray-200 p-3 dark:bg-transparent dark:border-gray-600 space-y-2">
            
            <!-- All notifications section -->
            <div v-if="getAllNotifications(props.payment).length > 0" class="mt-2">
                <div class="flex flex-col space-y-2">
                    <!-- Timeline de notificações -->
                    <div class="relative">
                        <!-- Linha de timeline vertical -->
                        <div class="absolute h-full w-0.5 bg-gray-200 dark:bg-gray-700 left-3 top-4"></div>

                        <!-- Cada item da timeline -->
                        <div v-for="(notification, index) in getAllNotifications(props.payment)" :key="index"
                            class="flex items-start mb-3 relative z-10">
                            <!-- Indicador de status (círculo) -->
                            <div class="flex-shrink-0 mr-3">
                                <div class="flex items-center justify-center w-6 h-6 rounded-full" :class="{
                                    'bg-green-100 dark:bg-green-900': notification.status === 'done',
                                    'bg-amber-100 dark:bg-amber-900': notification.status === 'pending',
                                    'bg-red-100 dark:bg-red-900': notification.status === 'failed' || notification.status === 'cancelled',
                                    'bg-gray-100 dark:bg-gray-900': notification.status === 'unknown'
                                }">
                                    <svg v-if="notification.status === 'done'" xmlns="http://www.w3.org/2000/svg"
                                        class="h-4 w-4 text-green-600 dark:text-green-400" viewBox="0 0 20 20"
                                        fill="currentColor">
                                        <path fill-rule="evenodd"
                                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                                            clip-rule="evenodd" />
                                    </svg>
                                    <svg v-else-if="notification.status === 'pending'"
                                        xmlns="http://www.w3.org/2000/svg"
                                        class="h-4 w-4 text-amber-600 dark:text-amber-400" viewBox="0 0 20 20"
                                        fill="currentColor">
                                        <path fill-rule="evenodd"
                                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                                            clip-rule="evenodd" />
                                    </svg>
                                    <svg v-else xmlns="http://www.w3.org/2000/svg"
                                        class="h-4 w-4 text-red-600 dark:text-red-400" viewBox="0 0 20 20"
                                        fill="currentColor">
                                        <path fill-rule="evenodd"
                                            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                                            clip-rule="evenodd" />
                                    </svg>
                                </div>
                            </div>

                            <!-- Conteúdo da notificação -->
                            <div class="w-full">
                                <div class="p-2.5 rounded-lg" :class="{
                                    'bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800': notification.status === 'done',
                                    'bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800': notification.status === 'pending' && notification.isCurrent,
                                    'bg-gray-50 dark:bg-gray-800/20 border border-gray-100 dark:border-gray-700': notification.status === 'pending' && !notification.isCurrent,
                                    'bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800': notification.status === 'failed' || notification.status === 'cancelled',
                                    'bg-gray-50 dark:bg-gray-800/20 border border-gray-100 dark:border-gray-700': notification.status === 'unknown'
                                }">
                                    <div class="flex items-center justify-between">
                                        <p class="text-xs font-medium" :class="{
                                            'text-green-800 dark:text-green-400': notification.status === 'done',
                                            'text-amber-800 dark:text-amber-400': notification.status === 'pending' && notification.isCurrent,
                                            'text-gray-600 dark:text-gray-400': notification.status === 'pending' && !notification.isCurrent,
                                            'text-red-800 dark:text-red-400': notification.status === 'failed' || notification.status === 'cancelled',
                                            'text-gray-600 dark:text-gray-400': notification.status === 'unknown'
                                        }">
                                            {{ notification.title }}
                                            <span v-if="notification.isCurrent"
                                                class="ml-1 px-1.5 py-0.5 text-[10px] rounded-full bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-300">Atual</span>
                                        </p>
                                        <p v-if="notification.date" class="text-[10px]" :class="{
                                            'text-green-600 dark:text-green-300': notification.status === 'done',
                                            'text-amber-600 dark:text-amber-300': notification.status === 'pending' && notification.isCurrent,
                                            'text-gray-500 dark:text-gray-400': notification.status === 'pending' && !notification.isCurrent,
                                            'text-red-600 dark:text-red-300': notification.status === 'failed' || notification.status === 'cancelled',
                                            'text-gray-500 dark:text-gray-400': notification.status === 'unknown'
                                        }">
                                            {{ formatDate(notification.date, true) }}
                                        </p>
                                    </div>
                                    <div class="mt-1 flex items-center">
                                        <span class="text-xs" :class="{
                                            'text-green-600 dark:text-green-300': notification.status === 'done',
                                            'text-amber-600 dark:text-amber-300': notification.status === 'pending' && notification.isCurrent,
                                            'text-gray-500 dark:text-gray-400': notification.status === 'pending' && !notification.isCurrent,
                                            'text-red-600 dark:text-red-300': notification.status === 'failed' || notification.status === 'cancelled',
                                            'text-gray-500 dark:text-gray-400': notification.status === 'unknown'
                                        }">
                                            <span v-if="notification.status === 'done'">Notificação enviada</span>
                                            <span
                                                v-else-if="notification.status === 'pending' && notification.isCurrent">Aguardando
                                                envio</span>
                                            <span
                                                v-else-if="notification.status === 'pending' && !notification.isCurrent">Programado</span>
                                            <span v-else-if="notification.status === 'failed'">Falha no envio</span>
                                            <span v-else-if="notification.status === 'cancelled'">Cancelado</span>
                                            <span v-else>Status desconhecido</span>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        <div v-else class="w-auto mb-4 rounded-xl p-3 border-2 border-gray-200 border-dashed dark:border-gray-500">
            <p v-if="!paymentWasPaid" class="w-full text-start text-sm text-gray-500 dark:text-gray-400">
                Cobrança automática desativada
            </p>
            <p v-else class="w-full text-start text-sm text-gray-500 dark:text-gray-400">
                Pagamento confirmado
            </p>
        </div>

        <div class="w-full flex items-center sm:justify-end justify-between gap-2">
            <a v-if="props.payment.payment_proof_url !== null" :href="props.payment.payment_proof_url" target="_blank"
                class="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-gray-200 dark:bg-gray-700 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 transition-colors hover:bg-gray-300 dark:hover:bg-dark-eval-2"
                title="Visualizar comprovante de pagamento">
                <DocumentDownloadIcon class="h-4 w-4" />
                <span>Comprovante</span>
            </a>

            <button v-if="
                !paymentWasPaid && props.payment.appointment.status !== 'cancelled'
            " @click="setToPaid(payment)"
                class="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-aura_blue-main px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-aura_blue-dark"
                title="Marcar como pago">
                <CheckCircleIcon class="h-4 w-4" />
                <span>Marcar como pago</span>
            </button>
            <button v-if="
                paymentWasPaid && props.payment.appointment.status !== 'cancelled'
            " @click="setToPaid(payment)"
                class="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-700"
                title="Marcar como pendente">
                <XCircleIcon class="h-4 w-4" />
                <span>Marcar como pendente</span>
            </button>
        </div>
    </div>

    <Modal :show="showEditPayment" @close="closeEditPayment()" :closeable="false" maxWidth="2xl">
        <div class="bg-white dark:bg-dark-eval-1 rounded-lg shadow p-4 space-y-4">
            <!-- Cabeçalho -->
            <header class="flex justify-between items-center">
                <div class="flex items-center gap-4">
                    <div class="p-3 rounded-xl bg-gray-200 dark:bg-gray-700">
                        <DocumentTextIcon class="size-6 text-gray-600 dark:text-gray-300" />
                    </div>
                    <div>
                        <h2 class="text-base font-semibold text-gray-800 dark:text-gray-100">
                            {{ props.payment.patient.name }}
                        </h2>
                        <p class="text-sm text-gray-600 dark:text-gray-400">Sessão avulsa</p>
                    </div>
                </div>
                <button @click="closeEditPayment()"
                    class="bg-transparent hover:bg-gray-100 dark:hover:bg-dark-eval-2 p-2 rounded-full">
                    <XIcon class="size-5 text-gray-600 dark:text-gray-400" />
                </button>
            </header>

            <div class="border-t border-gray-200 dark:border-gray-600"></div>

            <div class="grid grid-cols-1 gap-4">
                <!-- Valor -->
                <div class="space-y-2">
                    <Label>Valor da sessão</Label>

                    <money3 v-model="formEditPayment.value" v-bind="config" class="
                    py-2.5 border-gray-300 rounded-md text-sm w-full text-gray-600
                    focus:border-gray-300 focus:ring focus:ring-indigo-500 focus:ring-offset-1 focus:ring-offset-white
                    dark:border-gray-600 dark:bg-transparent dark:placeholder-gray-400 dark:text-white dark:focus:ring-offset-dark-eval-1
                    px-4"></money3>

                    <InputError v-if="formEditPayment.errors.value" :message="formEditPayment.errors.value" />
                </div>

                <!-- Ativar/Desativar cobrança automática -->
                <div class="flex items-center justify-start space-x-2">
                    <Checkbox class="cursor-pointer" v-model="formEditPayment.automatic_reminder"
                        :checked="formEditPayment.automatic_reminder" />
                    <Label>Enviar cobrança automática</Label>
                </div>

                <div
                    class="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl mb-5 space-y-2 relative">
                    <div class="flex items-start">
                        <div class="flex-shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-blue-600 dark:text-blue-400"
                                viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd"
                                    d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
                                    clip-rule="evenodd" />
                            </svg>
                        </div>
                        <div class="ml-2">
                            <h3 class="text-xs font-semibold text-blue-800 dark:text-blue-300">Envios de cobrança</h3>
                        </div>
                    </div>
                    <transition name="fade">
                        <div v-if="infoPaymentCardExpanded"
                            class="space-y-2 text-xs text-blue-700 dark:text-blue-400 pb-2">
                            <p>Para cada pagamento, haverão 3 lembretes de cobrança:</p>
                            <ul class="list-decimal list-inside space-y-1">
                                <li>Lembrete padrão: informando o paciente sobre o pagamento da sessão.</li>
                                <li>Lembrete de reenvio: será enviado apenas se o paciente não pagar antes da data de
                                    reenvio.</li>
                                <li>Lembrete de vencimento: será enviado se o pagamento ainda constar como pendente na
                                    data
                                    de vencimento.</li>
                            </ul>
                        </div>
                    </transition>

                    <!-- Botão de toggle na borda inferior -->
                    <div class="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
                        <button @click="toggleInfoPaymentCard"
                            class="px-2 w-auto inline-flex items-center justify-center h-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-full hover:bg-blue-100 dark:hover:bg-blue-800/40 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1">
                            <div class="flex items-center justify-center space-x-2">
                                <svg class="size-4 transition-transform duration-100 text-blue-600 dark:text-blue-400"
                                    xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"
                                    :class="{ 'rotate-180': infoPaymentCardExpanded }">
                                    <path fill-rule="evenodd"
                                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                        clip-rule="evenodd" />
                                </svg>

                                <span class="text-xs text-blue-600 dark:text-blue-400">
                                    {{ infoPaymentCardExpanded ? 'Ver menos' : 'Ver mais' }}
                                </span>
                            </div>
                        </button>
                    </div>
                </div>

                <div class="w-full grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div v-show="formEditPayment.automatic_reminder" class="space-y-2">
                        <Label>Data da cobrança</Label>

                        <Input type="datetime-local" id="notify_payment_at" v-model="formEditPayment.notify_payment_at"
                            class="w-full text-gray-600 dark:text-gray-300 cursor-pointer" required />

                        <InputError v-if="formEditPayment.errors.notify_payment_at"
                            :message="formEditPayment.errors.notify_payment_at" />
                    </div>

                    <div v-show="formEditPayment.automatic_reminder" class="space-y-2">
                        <Label>Reenvio da cobrança</Label>

                        <Input type="datetime-local" id="payment_follow_up_date"
                            v-model="formEditPayment.payment_follow_up_date"
                            class="w-full text-gray-600 dark:text-gray-300 cursor-pointer" required />

                        <InputError v-if="formEditPayment.errors.payment_follow_up_date"
                            :message="formEditPayment.errors.payment_follow_up_date" />
                    </div>

                    <div v-show="formEditPayment.automatic_reminder" class="space-y-2">
                        <Label>Vencimento da cobrança</Label>

                        <Input type="datetime-local" id="charge_due_date" v-model="formEditPayment.charge_due_date"
                            class="w-full text-gray-600 dark:text-gray-300 cursor-pointer" required />

                        <InputError v-if="formEditPayment.errors.charge_due_date"
                            :message="formEditPayment.errors.charge_due_date" />
                    </div>
                </div>
            </div>

            <div class="border-t border-gray-200 dark:border-gray-600"></div>

            <div class="flex items-center justify-end space-x-2">
                <!-- Editar -->
                <Button @click="editPayment()" :disabled="formEditPayment.processing"
                    :class="{ 'cursor-not-allowed': formEditPayment.processing }">
                    <div class="flex items-center justify-center gap-2">
                        <PencilIcon v-show="!formEditPayment.processing" class="size-4" />
                        <img v-show="formEditPayment.processing" src="/img/icon-loading-white.svg" alt="">
                        <span>Editar</span>
                    </div>
                </Button>
            </div>
        </div>
    </Modal>
</template>
