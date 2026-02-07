<script setup>
import Button from '@/Components/Button.vue';
import Input from '@/Components/FormComponentes/Input.vue';
import InputError from '@/Components/FormComponentes/InputError.vue';
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue';
import Label from '@/Components/FormComponentes/Label.vue';
import {
    update
} from '@/Composables/inertiaCrud';
import AuthenticatedLayout from '@/Layouts/Authenticated.vue';
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import {
    CheckIcon
} from '@heroicons/vue/outline';
import {
    useForm
} from '@inertiajs/vue3';
import {
    config
} from '@/Composables/AuraUtils';

const props = defineProps({
    finance: Object,
    patient: Object,
    notify: Boolean,
});

const form = useForm({
    value: props.finance.value,
    payment_recurrence: props.finance.payment_recurrence,
    automatic_reminder: props.finance.automatic_reminder,
    notify_payment_at: props.finance.notify_payment_at,
    notify_status: props.finance.notify_status
});

const formatDate = (rawDate, withHours) => {
    const [date, hours] = rawDate.split(' ');
    const [year, month, day] = date.split('-');

    if (withHours) {
        return `${day}/${month}/${year} - ${hours.slice(0, 5)}`;
    }

    return `${day}/${month}/${year}`;
};
</script>

<template>
<AuthenticatedLayout title="Editar Sessão">
    <template #header>
        <div class="max-w-2xl mx-auto space-y-4">
            <RedirectBackButton />
            <p class="w-full text-center font-semibold text-gray-600 dark:text-gray-400 text-lg">
                Pagamento de <span class="text-indigo-500">{{ props.patient.name }}</span>
            </p>
        </div>
    </template>

    <div class="max-w-2xl mx-auto p-5 overflow-hidden bg-white rounded-2xl shadow-md dark:bg-dark-eval-1">
        <div class="grid grid-cols-1 gap-4 items-center">
            <div class="grid grid-cols-1 sm:grid-cols-3 w-full gap-4">
                <div>
                    <label for="value" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Valor da Sessão</label>
                    <money3 v-model="form.value" v-bind="config" class="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5 dark:bg-transparent dark:border-gray-600 dark:placeholder-gray-400 dark:text-white dark:focus:ring-blue-500 dark:focus:border-blue-500"></money3>
                    <span class="text-sm text-red-500">{{form.errors.value}}</span>
                </div>
            </div>

            <!-- Automatic Reminder Toggle -->
            <div v-show="props.notify" class="flex flex-col w-full space-y-2">
                <Label for="automatic_reminder" value="Cobrança automática" class="text-lg font-semibold" />
                <label class="inline-flex items-center cursor-pointer">
                    <input v-model="form.automatic_reminder" type="checkbox" class="sr-only peer">
                    <div class="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                    <span class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300">
                        {{ form.automatic_reminder == true ? 'Ativado' : 'Desativado' }}
                    </span>
                </label>
                <span class="text-sm text-red-500">{{ form.errors.automatic_reminder }}</span>
            </div>

            <div v-if="form.automatic_reminder">
                <label for="patients" class="mb-2 block text-sm font-medium text-gray-900 dark:text-white">
                    Defina uma data para essa cobrança
                </label>

                <input v-model="form.notify_payment_at" type="datetime-local" class="bg-gray-50 border border-gray-300 text-gray-900
                    text-sm rounded-lg p-2.5
                    focus:ring-blue-500 focus:border-blue-500 block
                    w-full dark:bg-gray-700 dark:border-gray-600
                    dark:placeholder-gray-400 dark:text-white
                    dark:focus:ring-blue-500 dark:focus:border-blue-500" required />

                <span class="text-sm text-red-500">{{ form.errors.notify_payment_at }}</span>
            </div>

            <!-- Botão para salvar a sessão -->
            <Button @click="update(route('finances.update', props.finance), form, 'Pagamento')" :disabled="form.processing" variant="primary" class="w-full flex flex-row items-center justify-center text-center">
                <CheckIcon v-show="!form.processing" aria-hidden="true" class="w-6" />
                <img v-show="form.processing" src="/img/icon-loading-white.svg" alt="">
                <span>{{ (form.processing) ? 'Aguarde...' : 'Editar Pagamento' }}</span>
            </Button>

        </div>
    </div>
</AuthenticatedLayout>
</template>
