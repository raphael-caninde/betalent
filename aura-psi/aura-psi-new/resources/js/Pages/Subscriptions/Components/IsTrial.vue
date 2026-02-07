<script setup>
const props = defineProps({
    onGenericTrial: {
        type: Boolean,
        default: null,
    },
    old_subscription: {
        type: Boolean,
        default: false,
    },
    currentPlan: {
        type: Object,
        default: null,
    },
    trialDaysLeft: {
        type: Number,
        default: null,
    }
});

</script>

<template>
    <!-- Mensagem de plano em período de teste -->
    <div v-if="onGenericTrial && trialDaysLeft > 0">
        <div
            class="bg-white dark:bg-dark-eval-1 rounded-lg border border-gray-200 dark:border-gray-700 p-6"
        >
            <h3
                class="text-lg font-semibold text-gray-900 dark:text-white mb-2"
            >
                Período de Teste Ativo
            </h3>
            <p class="text-gray-600 dark:text-gray-400">
                Você está no período de teste gratuito. Aproveite todas as
                funcionalidades.
            </p>
        </div>
    </div>

    <!-- Mensagem de usuário elegível para trial -->
    <div v-else-if="!onGenericTrial && !old_subscription && !currentPlan && trialDaysLeft === null">
        <div
            class="bg-indigo-50 dark:bg-indigo-900/10 border border-indigo-300 dark:border-indigo-700 rounded-lg p-4 space-y-4"
        >
            <div class="w-full space-y-2">
                <h3
                    class="text-base font-semibold text-indigo-600 dark:text-indigo-400"
                >
                    Teste Gratuito Disponível!
                </h3>
                <p class="text-sm text-gray-600 dark:text-gray-400">
                    Você pode experimentar a Aura por 7 dias grátis. A cobrança
                    só começa depois, e você pode cancelar quando quiser
                </p>
            </div>
        </div>
    </div>
</template>
