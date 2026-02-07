<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue'
import Button from '@/Components/Button.vue'
import {
    CalendarIcon,
    EyeIcon,
    ArrowLeftIcon,
    XCircleIcon,
    CheckCircleIcon,
    BellIcon,
    PlusIcon,
    TrashIcon,
    PencilIcon,
    ClockIcon
} from "@heroicons/vue/outline";
import Checkbox from '@/Components/FormComponentes/Checkbox.vue';
// import { computed } from 'vue';
// import { usePage } from '@inertiajs/vue3';
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import AppointmentCard from './Components/AppointmentCard.vue';

// const page = usePage()
// const user = computed(() => page.props.auth.user)

const props = defineProps({
    appointments: {
        type: Array,
        default: () => []
    }
})

const today = () => {
    let today = new Date();

    let formattedToday = new Intl.DateTimeFormat('pt-BR', {
        weekday: 'long',  // Nome completo do dia da semana
        day: '2-digit',   // Dois dígitos para o dia
        month: '2-digit', // Dois dígitos para o mês
        year: 'numeric',  // Ano completo
        timeZone: 'America/Sao_Paulo' // Fuso horário brasileiro
    }).format(today);

    formattedToday = formattedToday.charAt(0).toUpperCase() + formattedToday.slice(1);
    return formattedToday
}
</script>

<template>
    <AuthenticatedLayout title="Sessões de hoje">
        <template #header>
            <div class="max-w-2xl mx-auto space-y-4">
                <RedirectBackButton type="left" :outline="false" :route="route('sessions.index')" />

                <div class="w-full gap-4 flex flex-row items-center justify-between">
                    <h2 class="text-xl font-semibold leading-tight">
                        Sessões de hoje
                    </h2>

                    <!-- <Button v-if="user.patients.length > 0" :href="route('sessions.create')" variant="primary" class="items-center gap-2 max-w-xs" v-slot="{ iconSizeClasses }">
                        <CalendarIcon aria-hidden="true" :class="iconSizeClasses" />
                        <span>Nova Sessão</span>
                    </Button> -->
                </div>
            </div>
        </template>

        <div class="max-w-2xl mx-auto space-y-5">
            <!-- DAILY APPOINTMENTS -->
            <div class="w-full space-y-4">
                <div class="w-full flex items-center justify-start">
                    <p class="text-gray-600 dark:text-gray-400">{{ today() }}</p>
                </div>
                <div v-if="appointments.length > 0" class="w-full space-y-3">
                    <AppointmentCard v-for="appointment in appointments" :key="appointment.id" :appointment="appointment" />
                </div>

                <div v-else class="w-full">
                    <div class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1">
                        <p class="text-center text-gray-600 dark:text-gray-400">Você ainda não criou uma sessão. Clique no botão acima para fazer isso!</p>
                    </div>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>
