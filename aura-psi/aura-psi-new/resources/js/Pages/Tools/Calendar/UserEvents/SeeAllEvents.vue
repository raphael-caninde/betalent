<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue'
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import AllEventsList from './Components/AllEventsList.vue';

const props = defineProps({
    allUserEvents: {
        type: Object,
        default: () => ({}),
    },
});

</script>

<template>
    <AuthenticatedLayout title="Suas Sessões">
        <template #header>
            <div class="max-w-2xl mx-auto space-y-4">
                <RedirectBackButton type="left" :route="route('tool.calendar.index')" />

                <div class="w-full gap-4 flex flex-row items-center justify-between">
                    <h2 class="text-xl font-semibold leading-tight">
                        Todas as suas sessões
                    </h2>
                </div>
            </div>
        </template>

        <div class="max-w-2xl mx-auto space-y-3">
            <AllEventsList :events="allUserEvents" />
        </div>
    </AuthenticatedLayout>
</template>
