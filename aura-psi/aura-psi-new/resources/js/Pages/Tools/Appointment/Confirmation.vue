<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue';
import Button from '@/Components/Button.vue';
import InputError from "@/Components/FormComponentes/InputError.vue";
import { computed } from 'vue';
import { usePage, router } from '@inertiajs/vue3';
import {
    toast
} from "vue3-toastify";

// Obter as propriedades da página com o Inertia.js
const page = usePage();
const aura = computed(() => page.props);

// Desestruturação das props para simplificar o código
const { token, appointment, data } = defineProps({
    token: String,
    appointment: Object,
    data: String,
});

// Função para formatar data
const formatDate = (rawDate, withHours = false) => {
    if (!rawDate) return ''; // Validação para garantir que há uma data válida
    const [date, hours] = rawDate.includes(' ') ? rawDate.split(' ') : [rawDate, null];
    const [year, month, day] = date.split('-');
    const formattedDate = `${day}/${month}/${year}`;
    return withHours && hours ? `${formattedDate} às ${hours.slice(0, 5)}` : formattedDate;
};

// Função para confirmar ou cancelar a sessão
const confirmedAppointment = (confirm_appointment) => {
    router.visit(route('appointment.confirmed'), {
        method: 'post',
        data: {
            confirm: confirm_appointment,
            token,
        },
        replace: false,
        preserveState: false,
        preserveScroll: false,
        onSuccess: () => {
            toast('Obrigado!', {
                autoClose: 4000,
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.SUCCESS,
            });
        },
        onError: (errors) => {
            toast('Oops! houve um erro, entre em contato via WhatsApp', {
                autoClose: 4000,
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.ERROR,
            });
        },
    });
};
</script>

<template>
    <section class="bg-gray-50 min-h-screen py-12 dark:bg-gray-900 flex items-center justify-center">
        <div class="bg-white dark:bg-dark-eval-1 shadow-lg rounded-lg w-full max-w-lg p-6 md:p-8 space-y-6">
            <!-- Logo -->
            <div class="flex justify-center mb-6">
                <img src="/images/logo/logo-aura-quadrado-circular.png" alt="Aura Logo" class="w-20 md:w-24" />
            </div>

            <!-- Condições e mensagens -->
            <div v-if="data === 'confirmed'" class="text-center text-gray-700 dark:text-gray-300">
                <p>
                    <b class="text-xl text-gray-900 dark:text-white">{{ appointment.patient.name }}</b>, sua sessão para o dia
                    <span class="text-indigo-600 dark:text-indigo-400">{{ formatDate(appointment.date, true) }}</span> ás {{ appointment.start_time}} foi confirmada com sucesso.
                    Seu psicólogo <b class="text-xl">{{ appointment.user.name }}</b> já foi notificado. Agradecemos sua confirmação!
                </p>
            </div>

            <div v-if="data === 'cancelled'" class="text-center text-gray-700 dark:text-gray-300">
                <p>
                    <b class="text-xl text-gray-900 dark:text-white">{{ appointment.patient.name }}</b>, sua sessão marcada para o dia
                    <span class="text-indigo-600 dark:text-indigo-400">{{ formatDate(appointment.date, true) }}</span> foi cancelada.
                    Informamos que o psicólogo <b class="text-xl">{{ appointment.user.name }}</b> foi notificado. Caso tenha dúvidas, entre em contato!
                </p>
            </div>

            <div v-if="data === 'pending'" class="text-center text-gray-700 dark:text-gray-300">
                <p>
                    Olá <b class="text-xl text-gray-900 dark:text-white">{{ appointment.patient.name }}</b>, por favor, confirme ou cancele a sua sessão
                    marcada para <span class="text-indigo-600 dark:text-indigo-400">{{ formatDate(appointment.date) }}</span>  ás
                    <span class="text-indigo-600 dark:text-indigo-400">{{ appointment.start_time}}</span> com
                    o psicólogo <b class="text-xl">{{ appointment.user.name }}</b>. Aguardamos sua resposta. Obrigado!
                </p>
            </div>

            <div v-if="data === 'not_found'" class="text-center text-red-600 dark:text-red-400">
                <p>
                    A sessão solicitada não foi encontrada. Se precisar de assistência, clique no botão abaixo para falar conosco via WhatsApp.
                </p>
            </div>

            <!-- Botões de ação -->

            <div v-if="data === 'pending'" class="mt-6 flex justify-center gap-4">
                <Button @click="() => confirmedAppointment(true)" class="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg shadow-md transition-all ease-in-out duration-200">
                    Confirmar a Sessão
                </Button>
                <Button @click="() => confirmedAppointment(false)" class="px-6 py-3 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-md transition-all ease-in-out duration-200">
                    Cancelar Sessão
                </Button>
            </div>

            <!-- Botão de contato via WhatsApp -->
            <div class="mt-8 flex justify-center">
                <a
                    :href="`https://wa.me/${aura.whatsapp_aura_suporte}?text=Olá!%20Gostaria%20de%20mais%20informações%20sobre%20minha%20sessão.`"
                    target="_blank"
                    class="flex items-center justify-center px-6 py-3 bg-green-500 hover:bg-green-600 text-white font-semibold rounded-lg shadow-lg space-x-2 transition-all duration-200 ease-in-out"
                >
                    <span>Entrar em contato via WhatsApp</span>
                    <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor">
                        <path d="M6.014 8.00613C6.12827 7.1024 7.30277 5.87414 8.23488 6.01043L8.23339 6.00894C9.14051 6.18132 9.85859 7.74261 10.2635 8.44465C10.5504 8.95402 10.3641 9.4701 10.0965 9.68787C9.7355 9.97883 9.17099 10.3803 9.28943 10.7834C9.5 11.5 12 14 13.2296 14.7107C13.695 14.9797 14.0325 14.2702 14.3207 13.9067C14.5301 13.6271 15.0466 13.46 15.5548 13.736C16.3138 14.178 17.0288 14.6917 17.69 15.27C18.0202 15.546 18.0977 15.9539 17.8689 16.385C17.4659 17.1443 16.3003 18.1456 15.4542 17.9421C13.9764 17.5868 8 15.27 6.08033 8.55801C5.97237 8.24048 5.99955 8.12044 6.014 8.00613Z" fill="#ffffff"></path>
                        <path fill-rule="evenodd" clip-rule="evenodd" d="M12 23C10.7764 23 10.0994 22.8687 9 22.5L6.89443 23.5528C5.56462 24.2177 4 23.2507 4 21.7639V19.5C1.84655 17.492 1 15.1767 1 12C1 5.92487 5.92487 1 12 1C18.0751 1 23 5.92487 23 12C23 18.0751 18.0751 23 12 23ZM6 18.6303L5.36395 18.0372C3.69087 16.4772 3 14.7331 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12C21 16.9706 16.9706 21 12 21C11.0143 21 10.552 20.911 9.63595 20.6038L8.84847 20.3397L6 21.7639V18.6303Z" fill="#ffffff"></path>
                    </svg>
                </a>
            </div>
        </div>
    </section>
</template>
