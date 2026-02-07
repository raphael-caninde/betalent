<script setup>
import { computed } from 'vue'
import { CheckCircleIcon, ExclamationCircleIcon, ClockIcon, XCircleIcon, EmojiSadIcon, RefreshIcon, CheckIcon } from '@heroicons/vue/outline'

const props = defineProps({
    event: {
        type: Object,
        required: true
    }
})

// Usar computed para reagir às mudanças nas props com verificação de segurança
const eventRef = computed(() => props.event || {})
const eventStatus = computed(() => eventRef.value?.status || 'pending')

const getEventStatusIcon = (status) => {
    const icons = {
        done: CheckCircleIcon, confirmed: CheckIcon, pending: ClockIcon,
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
</script>

<template>
    <div class="flex flex-row items-center justify-center gap-2 px-2 py-1 rounded-2xl" :class="getStatusBadgeClass(eventStatus)">
        <component :is="getEventStatusIcon(eventStatus)" class="size-3" />
        <p class="text-xs">{{ getEventStatusTitle(eventStatus) }}</p>
    </div>
</template>