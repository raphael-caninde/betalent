<script setup>
import CardPlan from "./CardPlan.vue";
import { useForm, router } from "@inertiajs/vue3";
import { toast } from "vue3-toastify";
import IsTrial from "./IsTrial.vue";
import { ref } from "vue";

const props = defineProps({
    plans: {
        type: Array,
        required: true,
    },
    old_subscription: {
        type: Object,
        required: null,
    },
    onGenericTrial: {
        type: Boolean,
        default: null,
    },
    currentPlan: {
        type: Object,
    },
    trialDaysLeft: {
        type: Number,
        default: null,
    },
    user:{
        type: Object,
        default: null
    }
});

const form = useForm({
    anualy_plan: false,
    old_subscription: props.old_subscription,
    plan: null,
});

const isSliding = ref(false);

const checkout = (plan) => {
       if (!props.user) {
            router.visit(route("login"))
            return;
    }

    form.plan = plan;
    form.post(route("subscription.checkout"), {
        onSuccess: () => toast.success("Assinatura ativada com sucesso"),
        onError: (response) => toast.error(response.error.message),
    });
};

const handleStartTrial = () => {
    router.post(route("subscription.start-trial"), {
        onSuccess: () => {
            toast.success("Plano gratuito iniciado", {
                autoClose: 5000,
                position: "top-right",
            });
        },
        onError: () => {
            toast.error("Erro");
        },
    });
};

const togglePlanType = (isAnnual) => {
    if (form.anualy_plan === isAnnual) return;

    isSliding.value = true;

    setTimeout(() => {
        form.anualy_plan = isAnnual;
    }, 150);

    setTimeout(() => {
        isSliding.value = false;
    }, 150);
};
</script>

<template>
    <div class="w-full space-y-4">
       <IsTrial
            v-if="!form.old_subscription && (!currentPlan || onGenericTrial)"
            :onGenericTrial="onGenericTrial"
            :old_subscription="old_subscription"
            :currentPlan="currentPlan"
            :trialDaysLeft="trialDaysLeft"
        />

        <!-- Toggle Recorrencia -->
        <div class="w-fit mx-auto">
            <div class="relative flex items-center justify-center">
                <div
                    class="flex items-center justify-center space-x-2 bg-transparent dark:bg-dark-eval-1 rounded-full p-1 border border-gray-300 dark:border-gray-600"
                >
                    <button
                        @click="togglePlanType(false)"
                        :class="[
                            'px-4 py-1 rounded-full text-sm transition-all duration-200',
                            !form.anualy_plan
                                ? 'bg-aura_blue-main text-white font-semibold'
                                : 'text-gray-600 dark:text-gray-400 hover:text-indigo-600',
                        ]"
                    >
                        Mensal
                    </button>
                    <button
                        @click="togglePlanType(true)"
                        :class="[
                            'px-4 py-1 rounded-full text-sm transition-all duration-200',
                            form.anualy_plan
                                ? 'bg-aura_blue-main text-white font-semibold'
                                : 'text-gray-600 dark:text-gray-400 hover:text-indigo-600',
                        ]"
                    >
                        Anual
                    </button>
                </div>

                <!-- Tag 10% OFF -->
                <div
                    class="absolute -right-24 top-1/2 transform -translate-y-1/2"
                >
                    <span
                        class="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border border-green-300 dark:border-green-800"
                    >
                        10% OFF
                    </span>
                </div>

                <!-- Setinha apontando para Anual -->
                <div
                    class="absolute -right-5 top-1/2 transform -translate-y-1/2"
                >
                    <svg
                        class="w-4 h-4 text-green-600 dark:text-green-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        <path
                            fill-rule="evenodd"
                            d="M12.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-2.293-2.293a1 1 0 010-1.414z"
                            clip-rule="evenodd"
                        ></path>
                    </svg>
                </div>
            </div>
        </div>

        <!-- Cards de planos -->
        <div class="grid grid-cols-1 gap-6">
            <div v-for="plan in props.plans" :key="plan.id">
                <div
                    :class="[
                        'transition-all duration-300 ease-in-out transform',
                        isSliding
                            ? 'opacity-0 scale-95'
                            : 'opacity-100 scale-100',
                    ]"
                >
                    <CardPlan
                        :plan="plan"
                        :anually_price="form.anualy_plan"
                        :old_subscription="old_subscription"
                        @checkout="checkout"
                        @start-trial="handleStartTrial"
                        :onGenericTrial="onGenericTrial"
                        :currentPlan="currentPlan"
                        :trialDaysLeft="trialDaysLeft"
                    />
                </div>
            </div>
        </div>
    </div>
</template>
