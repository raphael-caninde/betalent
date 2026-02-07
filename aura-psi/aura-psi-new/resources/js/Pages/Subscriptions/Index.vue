<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import { format } from "date-fns";
import { computed } from "vue";
import { formatMoney } from "@/Composables/AuraUtils";
import ChoosePlan from "./Components/ChoosePlan.vue";

const props = defineProps({
    plans: Array,
    old_subscription: Object,
    onGenericTrial: Boolean, // Periodo de teste se esta ativo ou não
    user: Object,
    currentPlan: Object,
    trialDaysLeft: Number // Quantidade de dias para expirar o plano gratuito.
});

//verifica se a assinatura antiga está ativa
const is_old_subscription_active = computed(() => {
    if (props.old_subscription) {
        return props.old_subscription.status === "ACTIVE";
    }

    return false;
});

const displayedPrice = computed(() => {
    if(props.currentPlan?.price) {
        return props.currentPlan?.price || 0;
    }

    if (props.onGenericTrial || (props.trialDaysLeft && props.trialDaysLeft > 0)) {
        return 0;
    }

    return 0;


});

const displayedBillingCycle = computed(() => {
    if (props.currentPlan) {
        return props.currentPlan.billing_cycle === "monthly" ? "Mensal" : "Anual";
    }

    if (props.onGenericTrial || (props.trialDaysLeft && props.trialDaysLeft > 0)) {
        return "Gratuito";
    }

    return "";
});

//define o status da assinatura antiga
const old_subscription_status = computed(() => ({
    ACTIVE: { text: "Ativa", color: "green" },
    CANCELLED: { text: "Cancelada", color: "red" },
    EXPIRED: { text: "Expirou", color: "yellow" },
    PENDING: { text: "Pendente", color: "yellow" },
    // fallback
    UNKNOWN: { text: "Desconhecido", color: "gray" },
}));

const current_plan_status = computed(() => {
    return {
        active: {
            text: "Ativa",
            color: "green",
        },
        trialing: {
            text: "Teste Grátis",
            color: "blue",
        },
        past_due: {
            text: "Vencida",
            color: "red",
        },
        canceled: {
            text: "Cancelada",
            color: "red",
        },
    };
});
</script>

<template>
    <AuthenticatedLayout title="Meu Plano">
        <template #header>
            <div
                class="max-w-2xl mx-auto gap-4 flex flex-row items-center justify-between"
            >
                <h2 class="text-xl font-semibold leading-tight">Meu Plano</h2>
            </div>
        </template>

        <div class="max-w-2xl mx-auto grid grid-cols-1 gap-4">
            <!-- START Old Subscription Exibe apenas se o usuario tiver uma assinatura antiga ativa -->
            <div
                v-if="
                    old_subscription &&
                    !currentPlan &&
                    is_old_subscription_active
                "
            >
                <div
                    class="bg-white dark:bg-dark-eval-1 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 p-4 space-y-4"
                >
                    <!-- Header -->
                    <div class="flex items-center justify-between">
                        <h3
                            class="text-lg font-semibold text-gray-900 dark:text-white"
                        >
                            {{ old_subscription.description }}
                        </h3>
                        <span
                            v-if="
                                old_subscription_status[old_subscription.status]
                            "
                        >
                            <span
                                :class="`text-${
                                    old_subscription_status[
                                        old_subscription.status
                                    ].color
                                }-600`"
                                class="font-bold"
                            >
                                {{
                                    old_subscription_status[
                                        old_subscription.status
                                    ].text
                                }}
                            </span>
                        </span>

                        <span v-else class="font-bold text-gray-600">
                            Irregular
                        </span>
                    </div>

                    <!-- Informações da assinatura -->
                    <div class="space-y-2">
                        <div class="flex justify-between items-center">
                            <span class="text-gray-600 dark:text-gray-200"
                                >Valor</span
                            >
                            <span
                                class="text-lg font-semibold text-gray-900 dark:text-white"
                            >
                                {{ formatMoney(old_subscription.value) }}
                            </span>
                        </div>

                        <div class="flex justify-between items-center">
                            <span class="text-gray-600 dark:text-gray-200"
                                >Vencimento</span
                            >
                            <span
                                class="text-gray-500 dark:text-gray-400 font-medium"
                            >
                                {{
                                    format(
                                        new Date(old_subscription.expires_at),
                                        "dd/MM/yyyy"
                                    )
                                }}
                            </span>
                        </div>
                    </div>

                    <!-- Botão de gerenciar
                <Button class="w-full" @click="reactivateSub">
                    <p v-if="subscription.data.status == 'ACTIVE'" class="w-full text-center">Gerenciar Assinatura</p>
                    <p v-else class="w-full text-center">Renovar Assinatura</p>
                </Button> -->
                </div>
                <!-- <p>Status: <span :class="`text-${old_subscription_status[old_subscription.status].color}-600`"
                class="font-bold">{{
                old_subscription_status[old_subscription.status].text }}</span> </p> -->
            </div>
            <!-- END Old Subscription Exibe apenas se o usuario tiver uma assinatura antiga ativa -->

            <!-- START New Subscription Exibe dados da assinatura -->
            <data v-if="onGenericTrial || currentPlan">
                <div
                    class="bg-white dark:bg-dark-eval-1 rounded-2xl shadow-md border border-gray-200 dark:border-gray-700 p-4 space-y-4"
                >
                    <!-- Header -->
                    <div v-if="currentPlan" class="flex items-center justify-between">
                        <h3
                            class="text-lg font-semibold text-gray-900 dark:text-white"
                        >
                            {{ currentPlan?.name }}
                        </h3>
                        <span
                            v-if="
                                current_plan_status[
                                    currentPlan?.stripe_status
                                ]
                            "
                        >
                            <span
                                :class="`text-${
                                    current_plan_status[
                                        currentPlan?.stripe_status
                                    ].color
                                }-600`"
                                class="font-bold"
                            >
                                {{
                                    current_plan_status[
                                        currentPlan?.stripe_status
                                    ].text
                                }}
                            </span>
                        </span>
                        <span v-else class="font-bold text-gray-600">
                            Irregular
                        </span>
                    </div>

                    <!-- Informações da assinatura -->
                    <div class="space-y-2">
                        <div class="flex justify-between items-center">
                            <span class="text-gray-600 dark:text-gray-200"
                                >Valor</span
                            >
                            <span
                                class="text-lg font-semibold text-gray-900 dark:text-white"
                            >
                                {{ formatMoney(displayedPrice) }}
                            </span>
                        </div>

                        <div class="flex justify-between items-center">
                            <span class="text-gray-600 dark:text-gray-200"
                                >Recorrência</span
                            >
                            <span
                                class="text-gray-500 dark:text-gray-400 font-medium"
                            >
                                {{ displayedBillingCycle }}
                            </span>
                        </div>

                        <div
                            v-if="
                                currentPlan?.ends_at &&
                                currentPlan?.stripe_status != 'canceled'
                            "
                            class="flex justify-between items-center"
                        >
                            <span class="text-gray-600 dark:text-gray-200"
                                >Sua assinatura será cancelada em</span
                            >
                            <span
                                class="text-gray-500 dark:text-gray-400 font-medium"
                            >
                                {{
                                    currentPlan?.ends_at
                                        ? format(
                                              currentPlan.ends_at,
                                              "dd/MM/yyyy, HH:mm"
                                          )
                                        : format(
                                              currentPlan.trial_ends_at,
                                              "dd/MM/yyyy, HH:mm"
                                          )
                                }}
                            </span>
                        </div>
                        <div
                            v-if="onGenericTrial && !currentPlan"
                            class="flex justify-between items-center"
                        >
                            <span class="text-gray-600 dark:text-gray-200"
                                >Seu teste gratuito termina em</span
                            >
                            <span
                                class="text-gray-500 dark:text-gray-400 font-medium"
                            >
                                {{ format(user.trial_ends_at, 'dd/MM/yyyy, HH:mm') }}
                            </span>
                        </div>
                    </div>

                    <!-- Botão de gerenciar -->
                    <Button
                        :href="route('subscription.billingPortal')"
                        class="mt-4 w-full py-3 px-4 inline-flex justify-center items-center gap-x-2 text-sm font-medium rounded-lg border border-indigo-600 bg-indigo-200 text-indigo-800 hover:bg-indigo-400"
                    >
                        <svg
                            class="w-4 h-4"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                            viewBox="0 0 24 24"
                        >
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                            <polyline points="22 4 12 14.01 9 11.01" />
                        </svg>
                        Gerenciar Assinatura
                    </Button>
                </div>
            </data>
            <!-- END New Subscription Exibe dados da assinatura -->

            <!-- START Exibe planos para usuarios novos ou antigos que não tem assinatura ativa -->
            <div
                v-if="
                    (!currentPlan || currentPlan.stripe_status !== 'active') &&
                    !is_old_subscription_active
                "
                class="space-y-6"
            >
                <div
                    v-if="
                        old_subscription && old_subscription.status == 'EXPIRED'
                    "
                    class="w-full rounded-2xl bg-red-100 border border-red-500 dark:bg-red-900 p-4 space-y-4"
                >
                    <p
                        class="w-full text-center text-red-800 dark:text-red-200"
                    >
                        Sua assinatura expirou! Por favor, escolha um novo
                        plano.
                    </p>
                </div>
                <ChoosePlan
                    :plans="plans"
                    :old_subscription="old_subscription"
                    :onGenericTrial="onGenericTrial"
                    :trialDaysLeft="trialDaysLeft"
                    :user="user"
                />
            </div>
            <!-- END Exibe planos para usuarios novos ou antigos que não tem assinatura ativa -->
        </div>
    </AuthenticatedLayout>
</template>
