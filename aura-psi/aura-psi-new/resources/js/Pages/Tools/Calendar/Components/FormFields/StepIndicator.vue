<script setup>
import { computed } from "vue";
import { CheckIcon } from "@heroicons/vue/solid";

const props = defineProps({
    currentStep: {
        type: Number,
        required: true,
    },
    totalSteps: {
        type: Number,
        required: true,
    },
    stepLabels: {
        type: Array,
        default: () => ["Informações Básicas", "Recorrência"],
    },
});

const steps = computed(() => {
    return Array.from({ length: props.totalSteps }, (_, i) => ({
        number: i + 1,
        label: props.stepLabels[i] || `Step ${i + 1}`,
        isCompleted: i + 1 < props.currentStep,
        isCurrent: i + 1 === props.currentStep,
    }));
});
</script>

<template>
    <div class="w-full">
        <div class="flex items-center justify-between">
            <div
                v-for="(step, index) in steps"
                :key="step.number"
                class="flex items-center"
                :class="{ 'flex-1': index < steps.length - 1 }"
            >
                <!-- Step Circle -->
                <div class="flex flex-col items-center">
                    <div
                        class="flex items-center justify-center size-8 rounded-full border-2 transition-all duration-200"
                        :class="{
                            'bg-aura_blue-main border-aura_blue-main text-white': step.isCurrent,
                            'bg-green-500 border-green-500 text-white': step.isCompleted,
                            'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400': !step.isCurrent && !step.isCompleted,
                        }"
                    >
                        <CheckIcon v-if="step.isCompleted" class="size-5" />
                        <span v-else class="text-sm font-semibold">{{ step.number }}</span>
                    </div>
                    <span
                        class="mt-2 text-xs font-medium text-center"
                        :class="{
                            'text-aura_blue-main': step.isCurrent,
                            'text-green-600 dark:text-green-400': step.isCompleted,
                            'text-gray-500 dark:text-gray-400': !step.isCurrent && !step.isCompleted,
                        }"
                    >
                        {{ step.label }}
                    </span>
                </div>

                <!-- Connector Line -->
                <div
                    v-if="index < steps.length - 1"
                    class="flex-1 h-0.5 mx-4 transition-all duration-200"
                    :class="{
                        'bg-green-500': step.isCompleted,
                        'bg-gray-300 dark:bg-gray-600': !step.isCompleted,
                    }"
                />
            </div>
        </div>
    </div>
</template>
