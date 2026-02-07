<script setup>
import { computed } from 'vue'

const props = defineProps({
    modelValue: { type: Number, default: undefined },
    currentStep: { type: Number, default: undefined },
    totalSteps: { type: Number, default: 3 },
    labels: { type: Array, default: () => [] },
    clickable: { type: Boolean, default: false },
    size: { type: String, default: 'md' }, // sm | md | lg
    color: { type: String, default: 'aura' }, // aura | indigo | neutral
    showCheck: { type: Boolean, default: true },
})

const emit = defineEmits(['update:modelValue', 'update:currentStep', 'step-click'])

const paletteMap = {
    aura: {
        active: 'bg-aura_blue-main text-white border-indigo-600',
        complete: 'bg-green-600 border-green-600 text-white',
        inactive: 'border-gray-300 text-gray-600',
        labelActive: 'text-aura_blue-main',
        labelComplete: 'text-green-600',
        labelInactive: 'text-gray-600',
    },
    indigo: {
        active: 'bg-indigo-600 text-white border-indigo-600',
        complete: 'bg-green-600 border-green-600 text-white',
        inactive: 'border-gray-300 text-gray-600',
        labelActive: 'text-indigo-600',
        labelComplete: 'text-green-600',
        labelInactive: 'text-gray-600',
    },
    neutral: {
        active: 'bg-gray-900 text-white border-gray-900',
        complete: 'bg-gray-700 border-gray-700 text-white',
        inactive: 'border-gray-300 text-gray-600',
        labelActive: 'text-gray-900 dark:text-white',
        labelComplete: 'text-gray-700',
        labelInactive: 'text-gray-600',
    },
}
const palette = computed(() => paletteMap[props.color] ?? paletteMap.indigo)

const stepsCount = computed(() => {
    const fromLabels = props.labels?.length ? props.labels.length : props.totalSteps
    return Math.min(3, Math.max(1, fromLabels || 3))
})
const labels3 = computed(() => (props.labels?.length ? props.labels.slice(0, 3) : Array.from({ length: stepsCount.value }, (_, i) => `Passo ${i + 1}`)))
const active = computed(() => Math.min(3, Math.max(1, props.modelValue ?? props.currentStep ?? 1)))

const sizeConfig = computed(() => {
    switch (props.size) {
        case 'sm': return { circle: 'w-7 h-7 text-xs', label: 'text-[11px] sm:text-xs', rail: 'h-0.5', trackH: 28 }
        case 'lg': return { circle: 'w-12 h-12 text-lg', label: 'text-sm sm:text-base', rail: 'h-1.5', trackH: 48 }
        default:   return { circle: 'w-10 h-10 text-base', label: 'text-xs sm:text-sm', rail: 'h-1',   trackH: 40 }
    }
})

/** Alinhamento do bloco por step: 1 = esquerda, 2 = centro, 3 = direita */
function justifyClassByIndex(idx) {
    if (idx === 1) return 'justify-start'
    if (idx === 2) return 'justify-center'
    return 'justify-end'
}

function onClick(step) {
    emit('step-click', step)
    if (!props.clickable) return
    emit('update:modelValue', step)
    emit('update:currentStep', step)
}
</script>

<template>
    <nav aria-label="Progresso" class="w-full">
        <div class="relative">
            <ol class="grid grid-cols-3" role="list">
                <li
                    v-for="step in stepsCount"
                    :key="step"
                    :class="['relative flex', justifyClassByIndex(step)]"
                >
                    <!-- Bloco compacto: define a largura pelo texto da label; círculo centraliza sobre a label -->
                    <div class="inline-flex flex-col items-center">
                        <div class="flex items-center justify-center" :style="{ height: `${sizeConfig.trackH}px` }">
                            <button
                                type="button"
                                :aria-current="step === active ? 'step' : undefined"
                                :aria-label="labels3[step - 1] ? `Passo ${step}: ${labels3[step - 1]}` : `Passo ${step}`"
                                class="flex items-center justify-center border-2 rounded-full transition-all duration-300 focus:outline-none focus:ring focus:ring-indigo-500/30"
                                :class="[
                                    sizeConfig.circle,
                                    step < active ? palette.complete : step === active ? palette.active : palette.inactive,
                                    clickable ? 'hover:scale-[1.02]' : 'cursor-default'
                                ]"
                                @click="onClick(step)"
                                :disabled="!clickable"
                            >
                                <svg v-if="showCheck && step < active" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
                                </svg>
                                <span v-else>{{ step }}</span>
                            </button>
                        </div>

                        <div
                            class="mt-2 text-center"
                            :class="[
                                sizeConfig.label,
                                step < active ? palette.labelComplete : step === active ? palette.labelActive : palette.labelInactive
                            ]"
                        >
                            <slot :name="`label-${step}`">
                                <span v-if="labels3 && labels3[step - 1]">{{ labels3[step - 1] }}</span>
                            </slot>
                        </div>
                    </div>
                </li>
            </ol>
        </div>
    </nav>
</template>
