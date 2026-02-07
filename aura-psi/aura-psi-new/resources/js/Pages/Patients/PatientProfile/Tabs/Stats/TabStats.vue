<script setup>
import { computed, ref } from 'vue'
import { EyeIcon } from '@heroicons/vue/outline'
import AppointmentsCreatedCard from './Components/AppointmentsCreatedCard.vue'
import PaymentsStatusCard from './Components/PaymentsStatusCard.vue'
import Button from '@/Components/Button.vue'

const props = defineProps({
    patient: { type: Object, required: true },
    stats: { type: Object, default: null },
    delinquencyReasons: { type: Array, default: () => [] },
})

const statsData = computed(() => {
    if (props.stats && Object.keys(props.stats).length > 0) return props.stats
})

const sessionsTotal = computed(() => statsData.value.appointment_count ?? 0)
const pendingPayments = computed(() => statsData.value.pending_payments_count ?? 0)
</script>

<template>
    <section class="space-y-4">
        <!-- SESSÕES -->
        <div class="w-full space-y-2">
            <div class="w-full flex items-center justify-between">
                <p class="text-start text-sm font-semibold text-gray-800 dark:text-white">Sessões</p>

                <Button :href="route('patient.appointments.all', patient)"
                variant="secondary" class="shadow-none" :icon-only="true">
                    <EyeIcon class="size-5" />
                </Button>
            </div>
            <div class="grid grid-cols-1 gap-4">
                <AppointmentsCreatedCard :appointment-count="sessionsTotal" />
            </div>
        </div>

        <div class="grid grid-cols-1 gap-4">
            <!-- FREQUÊNCIA -->
            <!-- <p class="w-full text-start text-sm font-semibold text-gray-800 dark:text-white">Frequência</p>
            <FrequencyRing :attendance-rate="statsData.attendance_rate"/> -->

            <!-- Status dos pagamentos -->
            <div class="w-full space-y-2">
                <div class="w-full flex items-center justify-between">
                    <p class="text-start text-sm font-semibold text-gray-800 dark:text-white">Pagamentos</p>

                    <Button :href="route('patient.payments.all', patient)"
                    variant="secondary" class="shadow-none" :icon-only="true">
                        <EyeIcon class="size-5" />
                    </Button>
                </div>
                <PaymentsStatusCard :pending-count="pendingPayments" :patient-name="patient.name" />
            </div>
        </div>
    </section>
</template>