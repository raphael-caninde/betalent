<script setup>
import { formatMoney } from "@/Composables/AuraUtils";
import Button from "@/Components/Button.vue";
import { computed } from "vue";

const props = defineProps({
    plan: {
        type: Object,
        required: true,
    },
    anually_price: {
        type: Boolean,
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
        default: null,
    },
    trialDaysLeft: {
        type: Number,
        default: null,
    }
});



const emit = defineEmits(["checkout", "start-trial"]);

const checkout = (plan) => {
    emit("checkout", plan);
};

const startTrial = () => {
    emit("start-trial");
};


const hasActiveSubscription = computed(() => {
    const oldActive = props.old_subscription?.status === "ACTIVE";
    const currentActive = props.currentPlan?.stripe_status === "active";
    return oldActive || currentActive;
});

</script>

<template>
    <div
        class="bg-white dark:bg-dark-eval-1 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-8 transition duration-200"
    >
        <!-- Header -->
        <div class="text-center mb-8">
            <h3
                class="text-xl font-semibold text-gray-900 dark:text-white mb-4"
            >
                {{ plan.name }}
            </h3>

            <!-- Preço -->
            <div class="mb-2">
                <span class="text-4xl font-bold text-gray-900 dark:text-white">
                    {{
                        anually_price
                            ? formatMoney(plan.yearly.price)
                            : formatMoney(plan.monthly.price)
                    }}
                </span>
                <span class="text-gray-500 dark:text-gray-400 ml-1">
                    / {{ anually_price ? "ano" : "mês" }}
                </span>
            </div>
        </div>

        <!-- Features -->
        <div class="mb-8">
            <ul class="space-y-2">
                <li
                    v-for="feature in plan.features"
                    :key="feature"
                    class="flex items-start"
                >
                    <svg
                        class="size-5 text-indigo-600 dark:text-indigo-400 mt-0.5 mr-3 flex-shrink-0"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                    >
                        <path
                            fill-rule="evenodd"
                            d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                            clip-rule="evenodd"
                        ></path>
                    </svg>
                    <span
                        class="text-gray-700 dark:text-gray-300 leading-relaxed"
                        >{{ feature }}</span
                    >
                </li>
            </ul>
        </div>

        <!-- Botão -->
        <div class="w-full flex justify-center gap-2">
            <Button
                 v-if="trialDaysLeft === null && !old_subscription && !currentPlan"
                class="w-full bg-aura_blue-main hover:bg-aura_blue-dark text-white font-medium py-3 px-4 rounded-md transition-colors duration-200 border-0"
                @click="startTrial"
            >
                <p class="w-full text-center">
                    {{ "Quero testar" }}
                </p>
            </Button>

            <Button
                class="w-full bg-aura_blue-main hover:bg-aura_blue-dark text-white font-medium py-3 px-4 rounded-md transition-colors duration-200 border-0"
                @click="checkout(plan)"
                :disabled="hasActiveSubscription"
            >
                <p class="w-full text-center">
                    {{ "Assinar Plano" }}
                </p>
            </Button>
        </div>

        <!-- Garantia -->
        <p class="text-center text-sm text-gray-500 dark:text-gray-400 mt-4">
            Garantia de 30 dias
        </p>
    </div>
</template>
