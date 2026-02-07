<script setup>
import { computed } from "vue";
import { CurrencyDollarIcon, CalendarIcon, UserIcon, CubeIcon, CheckCircleIcon, EyeIcon } from "@heroicons/vue/outline";
import { Link } from "@inertiajs/vue3";

const props = defineProps({
  package: {
    type: Object,
    required: true,
  },
  patient: {
    type: Object,
    required: true,
  },
});

const formatDate = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
};

const formatCurrency = (value) => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  }).format(value);
};

const getPaymentStatus = (status) => {
    return status == 0 ? 'pending' : 'paid';
}
</script>

<template>
    <div class="p-4 bg-white dark:bg-dark-eval-1 rounded-2xl shadow-md space-y-4">
        <div class="space-y-4">
            <div class="w-full flex items-center justify-start space-x-3">
                <div class="p-3 rounded-lg bg-gray-200 dark:bg-gray-700">
                    <CubeIcon class="size-6 text-gray-600 dark:text-gray-400"/>
                </div>

                <div class="">
                    <h3 class="font-semibold text-gray-900 dark:text-gray-100">
                        {{ props.package.title }}
                    </h3>
                    <p class="text-sm text-gray-600 dark:text-gray-400">{{ props.package.appointments_count || props.package.appointments?.length || 0 }} sessões</p>
                </div>
            </div>

            <!-- <div class="space-y-2">
                <div class="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <UserIcon class="w-5 h-5 mr-2" />
                    <span>{{ patient.name }}</span>
                </div>

                <div class="flex items-center text-sm text-gray-600 dark:text-gray-400">
                    <CurrencyDollarIcon class="w-5 h-5 mr-2" />
                    <span>{{ formatCurrency(props.package.total_price) }}</span>
                </div>
            </div> -->

            <div class="w-full flex items-center justify-end gap-2">
                <Link :href="route('package.show', props.package.id)"
                class="w-full flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors hover:bg-gray-100 duration-300
                dark:hover:bg-dark-eval-2 dark:text-gray-300 text-gray-500"
                title="Marcar sessão como realizada">
                  <EyeIcon class="size-5" />
                  <p>Ver detalhes</p>
                </Link>
            </div>
        </div>
    </div>
</template>
