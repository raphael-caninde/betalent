<script setup>
import { ClipboardCheckIcon } from '@heroicons/vue/outline';
import { computed } from 'vue';

const props = defineProps({
    pendingCount: {
        type: Number,
        required: true
    },
    patientName: {
        type: String,
        required: true
    }
})

const paymentHealth = computed(() => {
    const count = props.pendingCount;
    const patientName = props.patientName;
    
    if (count === 0) {
        return {
            status: 'Saudável',
            message: `${patientName} não está com pagamentos atrasados`,
            detail: 'Desde o cadastro',
            colorClass: 'text-emerald-500',
            bgClass: 'bg-emerald-50 dark:bg-emerald-900/20',
            borderClass: 'border-emerald-200 dark:border-emerald-800'
        };
    } else if (count <= 2) {
        return {
            status: 'Atenção',
            message: `${patientName} possui ${count} pagamento${count > 1 ? 's' : ''} pendente${count > 1 ? 's' : ''}`,
            detail: 'Situação controlável',
            colorClass: 'text-yellow-500',
            bgClass: 'bg-yellow-50 dark:bg-yellow-900/20',
            borderClass: 'border-yellow-200 dark:border-yellow-800'
        };
    } else if (count <= 5) {
        return {
            status: 'Preocupante',
            message: `${patientName} possui ${count} pagamentos pendentes`,
            detail: 'Requer acompanhamento',
            colorClass: 'text-orange-500',
            bgClass: 'bg-orange-50 dark:bg-orange-900/20',
            borderClass: 'border-orange-200 dark:border-orange-800'
        };
    } else {
        return {
            status: 'Crítico',
            message: `${patientName} possui ${count} pagamentos pendentes`,
            detail: 'Situação crítica - ação imediata necessária',
            colorClass: 'text-red-500',
            bgClass: 'bg-red-50 dark:bg-red-900/20',
            borderClass: 'border-red-200 dark:border-red-800'
        };
    }
});
</script>

<template>
    <div class="group rounded-xl border p-6 text-center transition dark:border-gray-800 dark:bg-gray-900">
        <div 
            class="text-2xl sm:text-3xl font-semibold tracking-tight"
            :class="paymentHealth.colorClass"
        >
            {{ paymentHealth.status }}
        </div>
        <h3 class="mt-1 text-[13px] font-medium text-gray-600 dark:text-gray-200">
            {{ paymentHealth.message }}
        </h3>
        <p class="mt-0.5 text-[11px] text-gray-400">
            {{ paymentHealth.detail }}
        </p>
    </div>
</template>