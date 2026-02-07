<script setup>
import { ref } from 'vue'
import { CheckCircleIcon, ExclamationCircleIcon, ClockIcon, XCircleIcon, EmojiSadIcon, RefreshIcon, CheckIcon } from '@heroicons/vue/outline'

const props = defineProps({
    event: {
        type: Object,
        required: true
    }
})

const eventRef = ref(props.event)

const getEventStatusIcon = (status) => {
    const icons = {
        done: CheckIcon, confirmed: CheckIcon, pending: ClockIcon,
        canceled: XCircleIcon, patient_absent: EmojiSadIcon, patient_wants_to_reschedule: RefreshIcon
    }
    return icons[status] || ExclamationCircleIcon
}
function getEventStatusTitle(status) {
    const titles = {
        done: 'Sessão realizada', confirmed: 'Confirmada',
        pending: 'Aguardando confirmação', canceled: 'Cancelada',
        patient_absent: 'Paciente faltou', patient_wants_to_reschedule: 'Pedido de remarcação'
    }
    return titles[status] || 'Status da sessão'
}

function getStatusBadgeClass(status) {
    return {
        done: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200 ring-1 ring-inset ring-indigo-200/60 dark:ring-indigo-800/50',
        confirmed: 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200 ring-1 ring-inset ring-green-200/60 dark:ring-green-800/50',
        pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/40 dark:text-yellow-200 ring-1 ring-inset ring-yellow-200/60 dark:ring-yellow-800/50',
        canceled: 'bg-red-100 text-red-800 dark:bg-red-600 dark:text-white ring-1 ring-inset ring-red-200/60 dark:ring-red-800/50',
        patient_absent: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 ring-1 ring-inset ring-gray-200/60 dark:ring-gray-600/50',
        patient_wants_to_reschedule: 'bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-200 ring-1 ring-inset ring-orange-200/60 dark:ring-orange-800/50',
    }[status] || 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 ring-1 ring-inset ring-gray-200/60 dark:ring-gray-600/50'
}

function getEventStatusLabel(status) {
    const patientFirstName = eventRef.value.patient?.name.split(' ')[0] || 'O paciente';
    const labels = {
        done: "Você já marcou essa sessão como realizada!",
        confirmed: `${patientFirstName} comparecerá nesta sessão!`,
        pending: `${patientFirstName} ainda não confirmou se comparecerá nesta sessão...`,
        canceled: "Essa sessão foi cancelada. Você pode reativá-la a qualquer momento.",
        patient_absent: `${patientFirstName} não compareceu à esta sessão...`,
        patient_wants_to_reschedule: `${patientFirstName} pediu para remarcar esta sessão!`
    }
    return labels[status] || "Status não definido"
}

</script>

<template>
    <div class="flex items-center gap-4">
        <div class="w-12 h-12 rounded-full flex items-center justify-center" :class="getStatusBadgeClass(eventRef.status)">
            <component :is="getEventStatusIcon(eventRef.status)" class="w-6 h-6" />
        </div>
        <div class="flex-1">
            <h3 class="font-medium text-gray-900 dark:text-white">{{ getEventStatusTitle(eventRef.status) }}</h3>
            <p class="text-sm text-gray-500 dark:text-gray-400 mt-0.5">{{ getEventStatusLabel(eventRef.status) }}</p>
        </div>
    </div>
</template>