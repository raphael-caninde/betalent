<script setup>
import { computed } from 'vue'

const props = defineProps({
    attendanceRate: {
        type: Number
    }
})

const radius = 54
const circumference = 2 * Math.PI * radius
const dash = (percent) => circumference - (percent / 100) * circumference
const attendanceDash = computed(() => dash(props.attendanceRate ?? 0))

const ringBg = 'stroke-gray-200 dark:stroke-gray-700'
const aura = '#6C63FF'

const attendanceCopy = computed(() => `${props.attendanceRate ?? 0}%`)

</script>

<template>
    <div class="rounded-3xl border border-gray-100 bg-white p-6 text-center transition dark:border-gray-800 dark:bg-gray-900">
        <div class="mx-auto grid max-w-sm grid-cols-1 items-center justify-items-center gap-3">
            <div class="relative h-28 w-28">
                <svg class="size-full" viewBox="0 0 120 120" role="img" aria-label="Taxa de Presença">
                    <title>Taxa de Presença</title>
                    <circle class="${ringBg}" cx="60" cy="60" :r="radius" stroke-width="12" fill="none" />
                    <circle
                        class="stroke-current transition-[stroke-dashoffset] duration-700 ease-out"
                        :style="{ color: aura }"
                        cx="60" cy="60" :r="radius" stroke-width="12" fill="none"
                        transform="rotate(-90 60 60)"
                        :stroke-dasharray="circumference"
                        :stroke-dashoffset="attendanceDash"
                        stroke-linecap="round" />
                </svg>
                <div class="absolute inset-0 grid place-items-center">
                    <span class="text-2xl font-semibold tracking-tight text-gray-900 dark:text-gray-100">{{ attendanceCopy }}</span>
                </div>
            </div>
        </div>
    </div>
</template>