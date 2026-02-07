<script setup>
import ChoosePlan from "@/Pages/Subscriptions/Components/ChoosePlan.vue";

const props = defineProps({
    plans: {
        type: Array,
        required: true,
    },
    currentPlan: {
        type:Object
    },
     onGenericTrial: {
        type: Boolean,
        default: null,
    },
    trialDaysLeft: {
        type: Number,
        default: null,
    },
    user:{
        type: Object,
        default: null
    },
    old_subscription: {
        type: Object,
        required: null,
    },

});


</script>

<template>
    <section class="bg-white dark:bg-gray-900 py-24">
        <div class="min-h-screen pt-20">
            <div class="max-w-7xl mx-auto px-4 space-y-6">
                <!-- Cabeçalho -->
                <div class="text-center max-w-3xl mx-auto space-y-6">
                    <div class="w-full space-y-4">
                        <h1
                            class="text-4xl font-bold text-gray-900 dark:text-white"
                        >
                            Um plano. Todos os recursos.
                        </h1>
                        <p class="text-xl text-gray-600 dark:text-gray-400">
                            Direto ao ponto, sem letras miúdas.
                        </p>
                    </div>
                </div>

                <!-- Cards de Preços -->
                <div class="grid grid-cols-1 max-w-md mx-auto">
                    <ChoosePlan
                        :plans="props.plans"
                        :onGenericTrial="props.onGenericTrial"
                        :currentPlan="props.currentPlan"
                        :trialDaysLeft="trialDaysLeft"
                        :user="user"
                        :old_subscription="old_subscription"
                    />
                    <!-- <CardPlan v-for="plan in props.plans" :key="plan.id" :plan="plan" /> -->
                </div>
            </div>
        </div>
    </section>
</template>
