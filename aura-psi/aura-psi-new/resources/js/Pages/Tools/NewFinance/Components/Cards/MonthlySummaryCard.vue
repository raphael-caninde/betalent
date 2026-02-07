<script setup>
import { computed } from 'vue';

const props = defineProps({
    total: { type: Number, required: true },
    received: { type: Number, required: true },
});

// --- Básico ---
const pending = computed(() => Math.max(props.total - props.received, 0));
const receivedPct = computed(() => props.total === 0 ? 0 : (props.received / props.total) * 100);

// --- Distribuição para a barrinha segmentada ---
const receivedWidth = computed(() => `${Math.min(receivedPct.value, 100)}%`);

// --- Utils ---
const currency = (v) => "R$ " + v.toLocaleString('en-US', { minimumFractionDigits: 2 }).replace(',', '');
const pct = (v) => `${(v ?? 0).toFixed(0)}%`;
</script>

<template>
    <div class="bg-white dark:bg-dark-eval-1 p-6 rounded-2xl shadow-md space-y-6">
        <header class="flex items-center justify-between">
            <h3 class="text-base font-semibold text-gray-800 dark:text-gray-100">Progresso do Mês</h3>
        </header>

        <!-- Barra segmentada Recebido x Pendente -->
        <div class="space-y-2">
            <div class="flex justify-between text-sm font-medium text-gray-600 dark:text-gray-300">
                <span>{{ pct(receivedPct) }}</span>
                <span class="text-gray-500 dark:text-gray-400">{{ currency(total) }}</span>
            </div>
            <div class="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2.5 overflow-hidden">
                <div class="bg-emerald-500 h-2.5" :style="{ width: receivedWidth }"></div>
            </div>
        </div>

        <!-- Rodapé simples -->
        <div class="w-full flex items-center justify-between mt-4">
            <div class="space-y-1">
                <p class="text-sm text-gray-500 dark:text-gray-400">Esperado</p>
                <p class="text-lg text-gray-900 dark:text-white">{{ currency(total) }}</p>
            </div>
            <div class="space-y-1">
                <p class="text-sm text-rose-600 dark:text-rose-400">Faltam</p>
                <p class="text-lg text-rose-600 dark:text-rose-400">{{ currency(pending) }}</p>
            </div>
        </div>
    </div>
</template>
