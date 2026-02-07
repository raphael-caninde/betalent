<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue'
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import AllAppointmentsList from './Components/AllAppointmentsList.vue';

const props = defineProps({
    appointments: {
        type: Object,
        default: () => ({}),
    },
});

</script>

<template>
    <AuthenticatedLayout title="Sessões">
        <template #header>
            <div class="max-w-2xl mx-auto space-y-4">
                <RedirectBackButton type="left" :outline="false" :route="route('sessions.index')" />

                <div class="w-full gap-4 flex flex-row items-center justify-between">
                    <h2 class="text-xl font-semibold leading-tight">
                        Todas as suas sessões
                    </h2>
                </div>
            </div>
        </template>

        <div class="max-w-2xl mx-auto space-y-3">
            <AllAppointmentsList :appointments="props.appointments" />
        </div>
    </AuthenticatedLayout>
</template>
