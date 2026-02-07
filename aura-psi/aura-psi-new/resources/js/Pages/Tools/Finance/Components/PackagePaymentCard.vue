<script setup>
import Button from '@/Components/Button.vue';
import Dropdown from '@/Components/Dropdown.vue';
import DropdownLink from '@/Components/DropdownLink.vue';
import { formatDate } from '@/Composables/AuraUtils';
import { update } from '@/Composables/inertiaCrud';
import { CheckCircleIcon, CubeIcon, DotsVerticalIcon, EyeIcon, XCircleIcon, DocumentDownloadIcon } from '@heroicons/vue/outline';
import { Link, router, useForm } from '@inertiajs/vue3';
import { ref } from 'vue';

const props = defineProps({
    payment: {
        type: Object,
        default: {}
    }
})

const emit = defineEmits(['updatePaymentStatus']);

const paymentWasPaid = ref(
    props.payment.paid === undefined ? (props.payment.status == 'pending' ? false : true) : props.payment.paid
);

function brlCurrencyFormat(value){
    return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function setToPaid(payment) {
    // payment.status = paymentWasPaid.value == true ? 'paid' : 'pending';
    emit('updatePaymentStatus', payment);

    return update(route('package.paid', payment), useForm({}), 'Pagamento');
    
    // if(payment.status === undefined){
    //     return update(route('package.paid', payment), useForm({}), 'Pagamento');
    // } else {
    //     return update(route('finances.updateStatus', payment.id), useForm({
    //         status: payment.status === 'pending' ? 'paid' : 'pending'
    //     }), 'Pagamento')
    // }
}

const getNotifyStatusTitle = (status) => {
    switch (status) {
        case "pending":
            return "Notificação em processamento";
        case "done":
            return "Notificação enviada com sucesso";
        case "failed":
            return "Falha ao enviar notificação";
        default:
            return "";
    }
};
</script>

<template>
    <div class="w-full p-4 rounded-2xl space-y-5 transition duration-300" :id="props.payment.id"
    :class="{
        'bg-transparent border border-gray-200 dark:border-gray-700': paymentWasPaid,
        'bg-white shadow-md dark:bg-dark-eval-1': !paymentWasPaid }
    ">
        <div class="w-full flex items-center justify-between">
            <div class="w-full flex items-center justify-start space-x-3">
                <div class="p-3 rounded-lg" :class="{
                    'bg-green-200 dark:bg-green-700': paymentWasPaid,
                    'bg-gray-200 dark:bg-gray-700': !paymentWasPaid
                }">
                    <CubeIcon class="size-6" :class="{
                        'text-green-600 dark:text-green-400': paymentWasPaid,
                        'text-gray-600 dark:text-gray-400': !paymentWasPaid
                    }"/>
                </div>

                <div class="">
                    <h3 class="font-semibold text-gray-900 dark:text-gray-100">
                        {{ props.payment.patient.name }}
                    </h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400">
                        {{ props.payment.title }}
                    </p>
                </div>
            </div>

            <Dropdown align="right" width="48">
                <template #trigger>
                    <DotsVerticalIcon class="size-4 cursor-pointer" />
                </template>

                <template #content>
                    <DropdownLink v-if="props.payment.payment_proof_url !== null" 
                        :href="props.payment.payment_proof_url" 
                        target="_blank"
                        class="flex items-center gap-2"
                    >
                        <DocumentDownloadIcon class="h-4 w-4" />
                        <span>Comprovante</span>
                    </DropdownLink>

                    <DropdownLink v-if="props.payment.total_price !== undefined"
                        :href="route('package.show', { package: props.payment })"
                        class="flex items-center gap-2"
                    >
                        <EyeIcon class="h-4 w-4" />
                        <span>Ver pacote</span>
                    </DropdownLink>
                </template>
            </Dropdown>
        </div>

        <div class="w-full flex items-center justify-between">
            <p class="text-base sm:text-base text-gray-600 dark:text-gray-200">
                {{ props.payment.description }}
            </p>
            <p class="text-base sm:text-base text-gray-600 dark:text-gray-200">
                {{ brlCurrencyFormat(props.payment.total_price) }}
            </p>
        </div>

        <div v-if="props.payment.notify_payment_at" class="w-auto rounded-xl bg-gray-100 border border-gray-200 p-3 dark:bg-transparent dark:border-gray-600 space-y-2">
            <div class="flex flex-col gap-1">
                <div class="gap-2 space-y-1">
                    <p v-if="props.payment.notified === 'pending'" class="w-auto text-xs font-medium text-gray-500 dark:text-gray-400">
                        Cobrança automática agendada
                    </p>

                    <p v-else-if="props.payment.notified === 'done'" class="w-auto text-xs font-medium text-gray-500 dark:text-gray-400">
                        Cobrança foi enviada :)
                    </p>

                    <p v-else-if="props.payment.notified === 'failed'" class="w-auto text-xs font-medium text-gray-500 dark:text-gray-400">
                        Cobrança automática falhou
                    </p>

                    <div class="w-full flex items-center justify-start gap-2">
                        <span class="text-sm text-gray-700 dark:text-gray-300">
                            {{ formatDate(props.payment.notify_payment_at, true) }}
                        </span>

                        <span class="flex items-center gap-2" :title="getNotifyStatusTitle(props.payment.notified)">
                            <span class="relative flex h-2.5 w-2.5">
                                <span
                                    class="absolute inline-flex h-full w-full rounded-full opacity-75"
                                    :class="{
                                    'animate-ping bg-amber-400':
                                        props.payment.notified === 'pending',
                                    'bg-emerald-400': props.payment.notified === 'done',
                                    'bg-red-400': props.payment.notified === 'failed',
                                    }"
                                ></span>
                                <span
                                    class="relative inline-flex rounded-full h-2.5 w-2.5"
                                    :class="{
                                    'bg-amber-400':
                                        props.payment.notified === 'pending',
                                    'bg-emerald-400': props.payment.notified === 'paid',
                                    'bg-red-400': props.payment.notified === 'failed',
                                    }"
                                ></span>
                            </span>
                        </span>
                    </div>
                </div>
            </div>
        </div>
        <div v-else class="w-auto mb-4 rounded-xl p-3 border-2 border-gray-200 border-dashed dark:border-gray-500">
            <p class="w-full text-start text-sm text-gray-500 dark:text-gray-400">
                Cobrança automática desativada
            </p>
        </div>

        <div class="w-full flex items-center sm:justify-end justify-between gap-2"> 
            <button
                v-if="!paymentWasPaid" @click="setToPaid(payment)"
                class="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-aura_blue-main px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-aura_blue-dark"
                title="Marcar como pago"
                >
                <CheckCircleIcon class="h-4 w-4" />
                <span>Marcar como pago</span>
            </button>
            <button v-else @click="setToPaid(payment)"
                class="w-full sm:w-auto flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-rose-700"
                title="Marcar como pendente"
                >
                <XCircleIcon class="h-4 w-4" />
                <span>Marcar como pendente</span>
            </button>
        </div>
    </div>
</template>
