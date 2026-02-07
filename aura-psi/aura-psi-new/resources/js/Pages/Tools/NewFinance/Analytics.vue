<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue';
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import { ref } from 'vue';
import PastPaymentsList from './Components/Tabs/Analytics/PastPaymentsList.vue';
import FuturePaymentsList from './Components/Tabs/Analytics/FuturePaymentsList.vue';
import OverviewTab from './Components/Tabs/Analytics/OverviewTab.vue';

const props = defineProps({
    overview_rapport: { type: Object },
    past_payments_grouped_by_month: { type: Object },
    future_payments_grouped_by_month: { type: Object },
});

// --- Estado do Componente ---
const activeTab = ref('Passado');
const tabs = [
    // 'Geral', 
    'Passado', 
    'Futuro'
];
</script>

<template>
    <AuthenticatedLayout title="Financeiro">
        <template #header>
            <div class="max-w-2xl mx-auto">
                <RedirectBackButton />
                <div class="flex items-center justify-center">
                    <h3 class="text-xl font-semibold text-gray-900 dark:text-white">
                        Analytics
                    </h3>
                </div>
            </div>
        </template>

        <div class="max-w-2xl mx-auto space-y-6">
            <div class="border-b border-gray-200 dark:border-gray-700">
                <nav class="-mb-px flex justify-center space-x-6" aria-label="Tabs">
                    <button
                        v-for="tab in tabs"
                        :key="tab"
                        @click="activeTab = tab"
                        :class="[
                            activeTab === tab
                                ? 'border-aura_blue-main text-aura_blue-main hover:text-aura_blue-light hover:border-aura_blue-light'
                                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 hover:border-gray-300 dark:hover:border-gray-400',
                            'whitespace-nowrap py-3 px-1 border-b-2 font-medium text-sm transition-colors'
                        ]">
                        {{ tab }}
                    </button>
                </nav>
            </div>

            <!-- <div v-if="activeTab === 'Geral'" class="space-y-4">
                <OverviewTab :overview-rapport="overview_rapport" />
            </div> -->

            <div v-if="activeTab === 'Passado'" class="space-y-4">
                <!-- Card estatístico mostrando o total pendente -->
                <PastPaymentsList :payments="past_payments_grouped_by_month" />
            </div>

            <div v-else-if="activeTab === 'Futuro'" class="space-y-4">
                <FuturePaymentsList :payments="future_payments_grouped_by_month" />
            </div>
        </div>
    </AuthenticatedLayout>
</template>
