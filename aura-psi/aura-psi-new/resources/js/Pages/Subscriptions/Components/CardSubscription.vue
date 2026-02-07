<script setup>
import { computed } from 'vue';
import { formatDate, formatMoney } from '@/Composables/AuraUtils';
import Button from '@/Components/Button.vue';
import { format } from 'date-fns';
import { useForm } from '@inertiajs/vue3';

const props = defineProps({
    subscription: {
        type: Object,
        required: true,
    },
    plans: {
        type: Object,
        required: true,
    },
});

const subscriptionStatus = computed(() => {
    if(props.subscription.is_old_subscription) {
        const oldStatusMap = {
            ACTIVE: { text: 'Ativa', color: 'bg-emerald-100 dark:bg-emerald-900 border border-emerald-400 dark:border-emerald-600 text-emerald-600 dark:text-emerald-400' },
            PENDING: { text: 'Pendente', color: 'bg-amber-100 dark:bg-amber-900 border border-amber-400 dark:border-amber-600 text-amber-600 dark:text-amber-400' },
            EXPIRED: { text: 'Expirada', color: 'bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-600 dark:text-red-400' },
        };

        return oldStatusMap[props.subscription.data.status] || { text: 'Desconhecido', color: 'text-gray-600' };
    }

    const newStatusMap = {
        active: { text: 'Ativa', color: 'bg-emerald-100 dark:bg-emerald-900 border border-emerald-400 dark:border-emerald-600 text-emerald-600 dark:text-emerald-400' },
        trialing: { text: 'Teste Grátis', color: 'bg-blue-100 dark:bg-blue-900 border border-blue-400 dark:border-blue-600 text-blue-600 dark:text-blue-400' },
        canceled: { text: 'Cancelada', color: 'bg-red-100 dark:bg-red-900 border border-red-400 dark:border-red-600 text-red-600 dark:text-red-400' },
        // Other types
    };

    return newStatusMap[props.subscription.data.status] || { text: 'Desconhecido', color: 'text-gray-600' };
});

const userHasOldSubscription = computed(() => {
    return props.subscription.is_old_subscription;
});
</script>

<template>
    <!-- Card da assinatura atual -->
    <div v-if="userHasOldSubscription">
        <div class="bg-white dark:bg-dark-eval-1 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 p-4 space-y-4">
            
            <!-- Header -->
            <div class="flex items-center justify-between">
                <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                    {{ subscription.data.description }}
                </h3>
                <span :class="['text-sm font-medium px-3 py-1 rounded-2xl', subscriptionStatus.color]">
                    {{ subscriptionStatus.text }}
                </span>
            </div>

            <!-- Informações da assinatura -->
            <div class="space-y-2">
                <div class="flex justify-between items-center">
                    <span class="text-gray-600 dark:text-gray-200">Valor</span>
                    <span class="text-lg font-semibold text-gray-900 dark:text-white">
                        {{ formatMoney(subscription.data.value) }}
                    </span>
                </div>
                
                <div class="flex justify-between items-center">
                    <span class="text-gray-600 dark:text-gray-200">Vencimento</span>
                    <span class="text-gray-500 dark:text-gray-400 font-medium">
                        {{ formatDate(subscription.data.expires_at, true) }}
                    </span>
                </div>
            </div>

            <!-- Botão de gerenciar
            <Button class="w-full" @click="reactivateSub">
                <p v-if="subscription.data.status == 'ACTIVE'" class="w-full text-center">Gerenciar Assinatura</p>
                <p v-else class="w-full text-center">Renovar Assinatura</p>
            </Button> -->
        </div>
    </div>

    <!-- Assinatura nova ativa -->
    <div v-else>
        <div class="bg-white dark:bg-dark-eval-1 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 p-4 space-y-4">
            
            <!-- Header -->
            <div class="flex items-center justify-between">
                <h3 class="text-lg font-semibold text-gray-900 dark:text-white">
                    {{ subscription.data.name }}
                </h3>
                <span :class="['text-sm font-medium px-3 py-1 rounded-2xl', subscriptionStatus.color]">
                    {{ subscriptionStatus.text }}
                </span>
            </div>

            <!-- Informações da assinatura -->
            <div class="space-y-2">
                <div class="flex justify-between items-center">
                    <span class="text-gray-600 dark:text-gray-200">Valor</span>
                    <span class="text-lg font-semibold text-gray-900 dark:text-white">
                        {{ formatMoney(subscription.data.price) }}
                    </span>
                </div>

                <div class="flex justify-between items-center">
                    <span class="text-gray-600 dark:text-gray-200">Recorrência</span>
                    <span class="text-gray-500 dark:text-gray-400 font-medium">
                        {{ subscription.data.recurrence == 'month' ? 'Mensal' : 'Anual' }}
                    </span>
                </div>
                
                <div class="flex justify-between items-center">
                    <span class="text-gray-600 dark:text-gray-200">Vencimento</span>
                    <span class="text-gray-500 dark:text-gray-400 font-medium">
                        {{ subscription.data.ends_at 
                            ? format(subscription.data.ends_at, 'dd/MM/yyyy, HH:mm') 
                            : format(subscription.data.trial_ends_at, 'dd/MM/yyyy, HH:mm') 
                        }}
                    </span>
                </div>
            </div>

            <!-- Botão de gerenciar -->
            <Button 
                :href="route('subscription.billingPortal')" 
                class="mt-4 w-full py-3 px-4 inline-flex justify-center items-center gap-x-2 text-sm font-medium rounded-lg border border-indigo-600 bg-indigo-100 text-indigo-800 hover:bg-indigo-200"
            >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/>
                    <polyline points="22 4 12 14.01 9 11.01"/>
                </svg>
                Gerenciar Assinatura
            </Button>
        </div>
    </div>
</template>