<script setup>
import { ref, computed } from 'vue';

const selectedPeriod = ref('24hours');
const periods = {
    '12months': { label: '12 meses', data: [3200, 3800, 4100, 3900, 4500, 4800, 5200, 5600, 5100, 5400, 5749, 6200] },
    '30days': { label: '30 dias', data: [180, 195, 210, 185, 220, 240, 235, 250, 265, 280, 275, 290, 295, 300, 310, 305, 315, 320, 325, 330, 340, 335, 350, 360, 355, 370, 380, 375, 390, 400] },
    '7days': { label: '7 dias', data: [45, 52, 48, 55, 62, 58, 65] },
    '24hours': { label: '24 horas', data: [12, 15, 18, 22, 19, 25, 28, 32, 29, 35, 38, 42] }
};

const financialData = {
    revenueGrowth: {
        growthRate: '+6.5%',
        metrics: {
            totalRevenue: 'R$ 68.988,00',
            monthlyGrowth: '+6.5%',
            averageTicket: 'R$ 285,00',
            activeClients: '242'
        }
    }
};

const currentPeriodData = computed(() => periods[selectedPeriod.value]);

// Lógica de Geração do Gráfico
const chartDimensions = { width: 400, height: 120, paddingX: 10, paddingY: 20 };

const points = computed(() => {
    const data = currentPeriodData.value.data;
    if (data.length < 2) return [];
    
    const maxValue = Math.max(...data);
    const minValue = Math.min(...data);
    const range = maxValue - minValue === 0 ? 1 : maxValue - minValue;
    
    return data.map((value, index) => {
        const x = (index / (data.length - 1)) * (chartDimensions.width - chartDimensions.paddingX * 2) + chartDimensions.paddingX;
        const y = chartDimensions.height - chartDimensions.paddingY - (((value - minValue) / range) * (chartDimensions.height - chartDimensions.paddingY * 2));
        return { x, y, value };
    });
});

const svgPath = computed(() => {
    if (points.value.length === 0) return '';
    return `M ${points.value.map(p => `${p.x},${p.y}`).join(' L ')}`;
});

const areaPath = computed(() => {
    if (points.value.length === 0) return '';
    const firstPoint = points.value[0];
    const lastPoint = points.value[points.value.length - 1];
    return `${svgPath.value} L ${lastPoint.x},${chartDimensions.height} L ${firstPoint.x},${chartDimensions.height} Z`;
});
</script>

<template>
    <div class="bg-white dark:bg-dark-eval-1 rounded-2xl border border-gray-200 dark:border-dark-eval-2 shadow-sm p-5 space-y-5">
        <header class="flex flex-col sm:flex-row items-start sm:items-center justify-between">
            <h3 class="text-lg font-semibold text-gray-900 dark:text-white">Crescimento da Receita</h3>
            <div class="flex items-center gap-4 mt-2 sm:mt-0">
                <div class="flex items-center gap-1 text-green-600 dark:text-green-400">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M5.293 7.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L6.707 7.707a1 1 0 01-1.414 0z" clip-rule="evenodd" /></svg>
                    <span class="font-bold text-lg">{{ financialData.revenueGrowth.growthRate }}</span>
                </div>
            </div>
        </header>

        <div class="flex items-center border-b border-gray-200 dark:border-gray-700">
            <div class="flex-grow flex items-center gap-4">
                <button v-for="(period, key) in periods" :key="key" @click="selectedPeriod = key"
                    class="text-sm font-medium pb-2 transition-colors"
                    :class="selectedPeriod === key
                        ? 'text-aura_blue-main dark:text-aura_blue-dark border-b-2 border-aura_blue-main dark:border-aura_blue-dark'
                        : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 border-b-2 border-transparent'">
                    {{ period.label }}
                </button>
            </div>
            <div class="hidden sm:flex items-center gap-2 pb-2">
                <div class="w-2.5 h-2.5 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full"></div>
                <span class="text-xs text-gray-500 dark:text-gray-400">Receita Total</span>
            </div>
        </div>

        <div class="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-4">
            <div>
                <div class="text-xs text-gray-500 dark:text-gray-400">Receita Total</div>
                <div class="text-lg font-bold text-gray-900 dark:text-white">{{ financialData.revenueGrowth.metrics.totalRevenue }}</div>
            </div>
            <div>
                <div class="text-xs text-gray-500 dark:text-gray-400">Crescimento Mensal</div>
                <div class="text-lg font-bold text-green-600 dark:text-green-400">{{ financialData.revenueGrowth.metrics.monthlyGrowth }}</div>
            </div>
            <div>
                <div class="text-xs text-gray-500 dark:text-gray-400">Ticket Médio</div>
                <div class="text-lg font-bold text-gray-900 dark:text-white">{{ financialData.revenueGrowth.metrics.averageTicket }}</div>
            </div>
            <div>
                <div class="text-xs text-gray-500 dark:text-gray-400">Clientes Ativos</div>
                <div class="text-lg font-bold text-gray-900 dark:text-white">{{ financialData.revenueGrowth.metrics.activeClients }}</div>
            </div>
        </div>

        <div class="relative h-36">
            <svg class="w-full h-full" :viewBox="`0 0 ${chartDimensions.width} ${chartDimensions.height}`" preserveAspectRatio="none">
                <defs>
                    <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stop-color="#60A5FA" stop-opacity="0.2"/>
                        <stop offset="100%" stop-color="#818CF8" stop-opacity="0"/>
                    </linearGradient>
                     <linearGradient id="lineGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stop-color="#60A5FA" />
                        <stop offset="100%" stop-color="#6366F1" />
                    </linearGradient>
                </defs>
                <path :d="areaPath" fill="url(#areaGradient)" />
                <path :d="svgPath" stroke="url(#lineGradient)" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
             <div class="absolute top-0 right-0 bg-white/50 dark:bg-dark-eval-2/50 backdrop-blur-sm rounded-lg px-2 py-1 text-xs font-semibold text-gray-800 dark:text-gray-200">
                R$ {{ (currentPeriodData.data[currentPeriodData.data.length - 1] || 0).toLocaleString('pt-BR') }}
            </div>
        </div>
    </div>
</template>