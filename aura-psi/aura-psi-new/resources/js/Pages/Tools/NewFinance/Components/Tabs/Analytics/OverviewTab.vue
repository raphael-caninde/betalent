<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import VueApexCharts from 'vue3-apexcharts'
// Usaremos Heroicons para uma iconografia consistente
import { CurrencyDollarIcon, UserGroupIcon } from '@heroicons/vue/outline'
import { isDark } from '@/Composables'

const props = defineProps({
    data: {
        type: Object,
        default: () => ({})
    }
})

// Dados mockados (substitua pelos seus dados reais)
const revenueData = ref([
    { month: 'Jan', revenue: 4500, sessions: 18 },
    { month: 'Fev', revenue: 5200, sessions: 21 },
    { month: 'Mar', revenue: 4800, sessions: 19 },
    { month: 'Abr', revenue: 6100, sessions: 24 },
    { month: 'Mai', revenue: 5800, sessions: 23 },
    { month: 'Jun', revenue: 6500, sessions: 26 },
    { month: 'Jul', revenue: 7200, sessions: 29 },
    { month: 'Ago', revenue: 6800, sessions: 27 },
    { month: 'Set', revenue: 7500, sessions: 30 },
    { month: 'Out', revenue: 8100, sessions: 32 },
    { month: 'Nov', revenue: 7800, sessions: 31 },
    { month: 'Dez', revenue: 8500, sessions: 34 }
])

// Lógica para detectar o modo escuro (sistema + classe dark no HTML)
const isDarkMode = ref(isDark.value)
const chartRef = ref(null)
const chartKey = ref(0) // Key para forçar re-render do componente

const updateDarkMode = () => {
    isDarkMode.value = isDark.value
    // Força re-render do gráfico
    chartKey.value++
}

// Watch para mudanças no tema
watch(() => isDark.value, () => {
    updateDarkMode()
}, { immediate: false })

onMounted(() => {
    // Observer para mudanças na classe 'dark' do HTML
    const observer = new MutationObserver(() => {
        nextTick(() => {
            updateDarkMode()
        })
    })
    observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class']
    })

    // Listener para mudanças no sistema
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
        nextTick(() => {
            updateDarkMode()
        })
    })
})

// Configuração do Gráfico Principal com Dark Mode Completo
const chartOptions = computed(() => ({
    chart: {
        type: 'area',
        height: 320,
        toolbar: { show: false },
        zoom: { enabled: false },
        fontFamily: 'inherit',
        background: 'transparent',
        redrawOnParentResize: true,
        redrawOnWindowResize: true,
        animations: {
            enabled: false // Desabilita animações para evitar problemas de redimensionamento
        }
    },
    theme: {
        mode: isDarkMode.value ? 'dark' : 'light',
    },
    colors: isDarkMode.value
        ? ['#6366F1', '#10B981'] // Cores mais vibrantes para dark mode
        : ['#4F46E5', '#14B8A6'], // Cores originais para light mode
    dataLabels: { enabled: false },
    stroke: {
        curve: 'smooth',
        width: 2.5
    },
    fill: {
        type: 'gradient',
        gradient: {
            shadeIntensity: isDarkMode.value ? 0.8 : 1,
            opacityFrom: isDarkMode.value ? 0.4 : 0.5,
            opacityTo: isDarkMode.value ? 0.05 : 0.1,
            stops: [0, 95, 100]
        }
    },
    xaxis: {
        categories: revenueData.value.map(item => item.month),
        labels: {
            style: {
                colors: isDarkMode.value ? '#CBD5E1' : '#6B7280',
                fontSize: '12px'
            }
        },
        axisBorder: {
            show: false
        },
        axisTicks: {
            show: false
        },
    },
    yaxis: {
        labels: {
            formatter: (value) => `R$ ${value / 1000}k`,
            style: {
                colors: isDarkMode.value ? '#CBD5E1' : '#6B7280',
                fontSize: '12px'
            }
        },
    },
    grid: {
        borderColor: isDarkMode.value ? '#475569' : '#E5E7EB',
        strokeDashArray: 5,
        xaxis: {
            lines: {
                show: false
            }
        },
        yaxis: {
            lines: {
                show: true
            }
        }
    },
    legend: {
        show: false
    },
    tooltip: {
        theme: isDarkMode.value ? 'dark' : 'light',
        shared: true,
        intersect: false,
        style: {
            fontSize: '12px',
        },
        y: {
            formatter: (value, { seriesIndex }) => {
                if (seriesIndex === 0) {
                    return `R$ ${value.toLocaleString('pt-BR')}`
                }
                return `${value} sessões`
            }
        }
    }
}))

const chartSeries = ref([
    { name: 'Faturamento', data: revenueData.value.map(item => item.revenue) },
    // { name: 'Sessões', data: revenueData.value.map(item => item.sessions) }
])

// Métricas calculadas
const totalRevenue = computed(() => revenueData.value.reduce((sum, item) => sum + item.revenue, 0))
const totalSessions = computed(() => revenueData.value.reduce((sum, item) => sum + item.sessions, 0))
const averageSessionValue = computed(() => totalSessions.value > 0 ? totalRevenue.value / totalSessions.value : 0)
const revenueGrowth = computed(() => {
    if (revenueData.value.length < 2) return 0
    const current = revenueData.value[revenueData.value.length - 1].revenue
    const previous = revenueData.value[revenueData.value.length - 2].revenue
    return previous > 0 ? ((current - previous) / previous) * 100 : 0
})
const currentMonthName = computed(() => revenueData.value.length > 0 ? revenueData.value[revenueData.value.length - 1].month : 'Mês Atual')
const currentMonthRevenue = computed(() => revenueData.value.length > 0 ? revenueData.value[revenueData.value.length - 1].revenue : 0)
const currentMonthSessions = computed(() => revenueData.value.length > 0 ? revenueData.value[revenueData.value.length - 1].sessions : 0)
</script>

<template>
    <div class="space-y-4">
        <div class="grid grid-cols-1 gap-4 grid-cols-2">
            <div
                class="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-dark-eval-1">
                <div class="p-5">
                    <div class="flex items-center gap-4">
                        <div class="min-w-0 space-y-2">
                            <p class="truncate text-sm font-medium text-slate-500 dark:text-slate-400">Faturamento Total
                            </p>
                            <p class="text-2xl font-medium text-slate-800 dark:text-slate-100">R$ {{
                                totalRevenue.toLocaleString('pt-BR') }}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div
                class="rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-dark-eval-1">
                <div class="p-5">
                    <div class="flex items-center gap-4">
                        <div class="space-y-2">
                            <p class="truncate text-sm font-medium text-slate-500 dark:text-slate-400">Crescimento
                                Mensal</p>
                            <p class="text-2xl font-medium"
                                :class="revenueGrowth >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'">
                                {{ revenueGrowth.toFixed(1) }}%</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div
            class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-dark-eval-1">
            <div class="mb-6">
                <h3 class="text-lg font-medium text-slate-800 dark:text-slate-100">Evolução Anual</h3>
                <p class="text-sm text-slate-500 dark:text-slate-400">Desde que criou conta, seu faturamento foi assim:
                </p>
            </div>

            <div class="h-80">
                <VueApexCharts ref="chartRef" :key="chartKey" type="area" height="320" :options="chartOptions"
                    :series="chartSeries" />
            </div>
        </div>

        <div class="grid grid-cols-1">
            <div
                class="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-700 dark:bg-dark-eval-1">
                <h3 class="mb-4 text-base font-medium text-slate-800 dark:text-slate-100">Resumo do ultimo mês</h3>
                <div class="space-y-4">
                    <div class="flex items-center justify-between text-sm">
                        <div class="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                            <CurrencyDollarIcon class="size-5 text-slate-400" />
                            <span>Faturamento no mês</span>
                        </div>
                        <span class="font-medium text-slate-800 dark:text-slate-100">R$ {{
                            currentMonthRevenue.toLocaleString('pt-BR') }}</span>
                    </div>
                    <div class="flex items-center justify-between text-sm">
                        <div class="flex items-center gap-3 text-slate-600 dark:text-slate-300">
                            <UserGroupIcon class="size-5 text-slate-400" />
                            <span>Sessões realizadas</span>
                        </div>
                        <span class="font-medium text-slate-800 dark:text-slate-100">{{ currentMonthSessions }}</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>