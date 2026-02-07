<script setup>
import AuthenticatedLayout from '@/Layouts/Authenticated.vue'
import Button from '@/Components/Button.vue'
import InfoCard from "@/Pages/Tools/Finance/Components/InfoCard.vue";
import { ArrowRightIcon, EyeIcon, EyeOffIcon, CogIcon, RefreshIcon, PlusIcon } from "@heroicons/vue/outline";
import { Link, useForm, usePage } from '@inertiajs/vue3';
import { computed, ref, watch, nextTick } from 'vue';
import CardNoDigitsCreated from '@/Pages/Components/CardNoDigitsCreated.vue';
import CardNoPatientsCreated from '@/Pages/Components/CardNoPatientsCreated.vue';
import { update } from '@/Composables/inertiaCrud';
import CardNoAppointments from '@/Pages/Components/CardNoAppointments.vue';
import ModalPaymentValidationPreferences from '@/Pages/Tools/Finance/Components/ModalPaymentValidationPreferences.vue';
import { formatDate } from '@/Composables/AuraUtils';
import { toast } from 'vue3-toastify';
import ModalCreatePayments from '@/Pages/Tools/Finance/Components/ModalCreatePayments.vue';
import ShowTutorial from '@/Pages/Components/ShowTutorial.vue';

const page = usePage();
const pageProps = computed(() => page.props);
const user = pageProps.value.auth.user

const props = defineProps({
    thisMonthPaidPayments: {
        type: Number,
        default: 0
    },
    thisMonthPendingPayments: {
        type: Number,
        default: 0,
    },
    paymentsByMonth: {
        type: Array,
        default: [],
    },
    totalMonthsSinceFirstPayment: {
        type: Number,
        default: 0
    },
    futurePayments: {
        type: Array,
        default: [],
    },
    futurePaymentsShowMoreCount: {
        type: Number,
        default: 0
    },
    report: {
        total: 0,
        paid: 0,
        pending: 0
    },
    hasAppointments: {
        type: Boolean,
        default: false
    },
    appointmentsWithoutPayments: {
        type: Array,
        default: []
    },
    packagesWithoutPayments: {
        type: Array,
        default: []
    },
    patients: {
        type: Array,
        default: []
    }
})

const form = useForm({
    show_digits_values: user.show_digits_values
});

function hiddenFinancesValues() {
    user.show_digits_values = !user.show_digits_values
    form.show_digits_values = user.show_digits_values
    update(route('finances.changeVisibility'), form, 'Visibilidade')
}

function brlCurrencyFormat(value, coinName = true){
    if(coinName){
        return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
    }

    return Number(value).toFixed(2)
}

function getMonthIndex(monthName) {
    const months = ["", "janeiro", "fevereiro", "março", "abril", "maio", "junho",
                    "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
    return months.indexOf(monthName);
}

const currentMonth = () => {
    const date = new Date();
    return date.getMonth() + 1;
}

const currentYear = () => {
    const date = new Date();
    return date.getFullYear();
}

const showPreferencesModal = ref(false);

function financePreferences() {
    showPreferencesModal.value = true;
}

const userFinanceSettingsDefined = ref(user.finance_settings_defined);
const userFinanceAutoApprovePayments = ref(user.finance_auto_approve_payments);

const closeModal = () => {
    userFinanceSettingsDefined.value = true;
    showPreferencesModal.value = false;
}

const validateWithAI = (value) => {
    userFinanceAutoApprovePayments.value = value;
}

const showAppointmentsWithoutPaymentsModal = ref(false);

const openAppointmentsWithoutPaymentsModal = () => {
    showAppointmentsWithoutPaymentsModal.value = true;
}

const closeAppointmentsWithoutPaymentsModal = () => {
    showAppointmentsWithoutPaymentsModal.value = false;
}
</script>

<template>
<AuthenticatedLayout title="Financeiro">
    <template #header>
        <div class="max-w-3xl mx-auto flex flex-row gap-4 items-center justify-between">
            <h2 class="text-xl font-semibold leading-tight">
                Financeiro
            </h2>

            <div class="w-full flex items-center justify-end gap-2">
                <ShowTutorial :class-prop="`bg-transparent shadow-none dark:bg-dark-eval-0 hover:bg-gray-200 
                    dark:hover:bg-dark-eval-2 p-2 rounded-lg text-gray-600 dark:text-gray-400 
                    hover:text-gray-700 dark:hover:text-white transition duration-400`" :video-url="null" 
                icon-size="size-5"/>

                <div  @click="hiddenFinancesValues()" class="flex items-center gap-3 cursor-pointer">
                    <button class="bg-transparent shadow-none dark:bg-dark-eval-0 hover:bg-gray-200 
                    dark:hover:bg-dark-eval-2 p-2 rounded-lg text-gray-600 dark:text-gray-400 
                    hover:text-gray-700 dark:hover:text-white transition duration-400" title="Ocultar pagamentos e valores">
                        <EyeIcon v-if="user.show_digits_values" class="size-5" />
                        <EyeOffIcon v-else class="size-5" />
                    </button>
                </div>

                <div @click="financePreferences()" class="flex items-center gap-3 cursor-pointer">
                    <button class="bg-transparent shadow-none dark:bg-dark-eval-0 hover:bg-gray-200 
                    dark:hover:bg-dark-eval-2 p-2 rounded-lg text-gray-600 dark:text-gray-400 
                    hover:text-gray-700 dark:hover:text-white transition duration-400" title="Validar comprovantes com a Aura Intelligence">
                        <svg v-if="userFinanceAutoApprovePayments" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-5 text-indigo-600 dark:text-indigo-400">
                            <path fill-rule="evenodd" d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z" clip-rule="evenodd" />
                        </svg>

                        <svg v-else xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-5">
                            <path stroke-linecap="round" stroke-linejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" />
                        </svg>
                    </button>
                </div>

                <div v-if="props.appointmentsWithoutPayments.length > 0 || props.packagesWithoutPayments.length > 0">
                    <button class="p-2 rounded-lg bg-aura_blue-main text-white hover:bg-aura_blue-dark shadow-md transition duration-400" @click="openAppointmentsWithoutPaymentsModal()"
                    title="Criar pagamentos">
                        <PlusIcon class="size-5" />
                    </Button>
                </div>
            </div>
        </div>
    </template>

    <div v-if="props.patients.length > 0">
        <div v-if="hasAppointments" class="max-w-3xl mx-auto space-y-5">
            <!-- THIS MONTH PAYMENTS -->
            <div class="w-full space-y-5">
                <div class="
                    h-full
                    py-12
                    px-10
                    bg-white
                    dark:bg-dark-eval-1
                    rounded-xl
                    border border-gray-200
                    dark:border-gray-800
                    shadow-lg shadow-muted-400/10
                    dark:shadow-muted-800/10
                ">
                    <div class="h-full flex flex-col justify-between gap-7">
                        <h4 class="font-heading font-semibold text-sm uppercase text-muted-400">
                            Esse mês
                        </h4>

                        <div>
                            <span v-if="user.show_digits_values" class="
                                font-sans font-medium
                                text-4xl text-muted-800
                                dark:text-white
                                before:content-['R$'] before:text-xl
                                ">
                                {{ ' ' + brlCurrencyFormat(props.thisMonthPaidPayments, false) }}
                            </span>

                            <span v-else class="
                                font-sans font-medium
                                text-4xl text-muted-800
                                dark:text-white
                                before:content-['R$'] before:text-xl
                                ">
                                ***.**
                            </span>

                        </div>
                        <span v-if="props.thisMonthPendingPayments > 0"
                        class="text-amber-500 font-semibold dark:text-yellow-500 dark:font-normal text-sm">
                            <span v-if="user.show_digits_values">{{ brlCurrencyFormat(props.thisMonthPendingPayments) }} ainda estão pendentes.</span>
                            <span v-else>***.** ainda estão pendentes.</span>
                        </span>
                        <span v-else class="text-green-500 font-semibold dark:font-normal text-sm">
                            Seus pagamentos estão em dia!
                        </span>
                        <div class="mt-2 text-right">
                            <Link :title="'Pagamentos desse mês de ' + currentMonth() + '/' + currentYear()" :href="route('finances.seeMonthPayments', {month: currentMonth(), year: currentYear()})" class="
                                group
                                inline-flex
                                items-center
                                gap-3
                                font-semibold
                                text-indigo-600
                                hover:text-indigo-400
                                dark:text-indigo-500
                                dark:hover:text-indigo-400
                                transition-colors
                                duration-300
                            ">
                                <span class="font-sans font-medium text-base">Ver tudo</span>
                                <ArrowRightIcon class="w-4 h-4" />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <ModalCreatePayments 
                :showModal="showAppointmentsWithoutPaymentsModal" 
                :appointmentsWithoutPayments="props.appointmentsWithoutPayments"
                :packagesWithoutPayments="props.packagesWithoutPayments"
                @closeModal="closeAppointmentsWithoutPaymentsModal"
            />

            <!-- PAYMENTS HISTORY -->
            <div class="col-span-12 md:col-span-12 space-y-2">
                <div class="w-full flex items-center justify-start">
                    <p class="text-gray-600 dark:text-gray-400">Meses anteriores</p>
                </div>

                <div v-if="props.paymentsByMonth.length > 0" class="py-4 px-4 sm:py-6 md:px-8 xl:px-10 bg-white dark:bg-dark-eval-1
                border border-gray-200 dark:border-gray-800 rounded-xl shadow-lg shadow-muted-400/10 dark:shadow-muted-800/10">
                    <div class="overflow-x-auto">
                        <table class="w-full whitespace-nowrap">
                            <thead>
                                <tr>
                                    <th class="w-full"></th>
                                    <th class="w-full"></th>
                                </tr>
                            </thead>
                            <tbody>
                                <!--Row-->
                                <tr v-for="payment in props.paymentsByMonth" :key="payment.month" tabindex="0">
                                    <td class="py-2">
                                        <span class=" font-sans text-base font-medium leading-none text-muted-500 dark:text-muted-300 capitalize">
                                            {{ payment.month }}, {{ payment.year }}
                                        </span>
                                    </td>

                                    <td class="py-2 px-2">
                                        <span class=" font-sans text-base font-medium leading-none text-end">
                                            <p v-if="user.show_digits_values" class="text-gray-600 dark:text-white font-medium">{{ brlCurrencyFormat(payment.value) }}</p>
                                            <p v-else class="text-gray-600 dark:text-white font-medium">R$ ****.**</p>
                                        </span>
                                    </td>

                                    <td class="py-2">
                                        <Link :href="route('finances.seeMonthPayments', {month: getMonthIndex(payment.month), year: payment.year})">
                                            <ArrowRightIcon class="w-4 h-4 text-indigo-600" />
                                        </Link>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="w-full flex items-center justify-center mt-7">
                        <Link :href="route('digits.history')" class=" group inline-flex items-center gap-3 font-semibold text-indigo-600 hover:text-indigo-400 dark:text-indigo-500
                        dark:hover:text-indigo-400 transition-colors duration-300">
                            <EyeIcon class="w-4 h-4" />
                            <span class="font-sans font-medium text-base">Ver tudo</span>
                        </Link>
                    </div>
                </div>

                <div v-else>
                    <div class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:border-gray-700 dark:bg-transparent">
                        <p class="text-center text-gray-600 dark:text-gray-500">Não há registros...</p>
                    </div>
                </div>
            </div>

            <!-- FUTURE PAYMENTS -->
            <div class="w-full space-y-3">
                <div class="w-full flex items-center justify-start">
                    <p class="text-gray-600 dark:text-gray-400">Pagamentos futuros</p>
                </div>

                <div v-if="props.futurePayments.length > 0" class="
                    py-4
                    px-4
                    sm:py-6
                    md:px-8
                    xl:px-10
                    bg-white
                    dark:bg-dark-eval-1
                    rounded-xl
                    border border-gray-200
                    dark:border-gray-800
                    shadow-lg shadow-muted-400/10
                    dark:shadow-muted-800/10
                ">
                    <div class="overflow-x-auto">
                        <table class="w-full whitespace-nowrap">
                            <thead>
                                <tr>
                                    <th class="w-full"></th>
                                    <th class="w-full"></th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody>
                                <!--Row-->
                                <tr v-for="payment in props.futurePayments" :key="payment.month" tabindex="0">
                                    <td class="py-2">
                                        <span class="
                                            font-sans
                                            text-base
                                            font-medium
                                            leading-none
                                            text-muted-500
                                            dark:text-muted-300
                                            capitalize
                                        ">
                                            {{ payment.month }}, {{ payment.year }}
                                        </span>
                                    </td>

                                    <td class="py-2 px-2">
                                        <span class="
                                            font-sans
                                            text-base
                                            font-medium
                                            leading-none
                                            text-end
                                        ">
                                            <p v-if="user.show_digits_values" class="text-gray-600 dark:text-white font-medium">{{ brlCurrencyFormat(payment.value) }}</p>
                                            <p v-else class="text-gray-600 dark:text-white font-medium">R$ ****.**</p>
                                        </span>
                                    </td>

                                    <td class="py-2">
                                        <Link :href="route('finances.seeMonthPayments', {month: getMonthIndex(payment.month), year: payment.year})"
                                        :title="'Pagamentos futuros de ' + payment.month + ' ' + payment.year" class="cursor-pointer group">
                                            <ArrowRightIcon class="w-4 h-4 text-indigo-600 group-hover:text-indigo-400 dark:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors duration-300 transform group-hover:scale-110" />
                                        </Link>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <div v-if="props.futurePayments.length > 1" class="w-full flex items-center justify-center mt-7">
                        <Link :href="route('digits.future.all')" class=" group inline-flex items-center gap-3 font-semibold text-indigo-600 hover:text-indigo-400 dark:text-indigo-500
                        dark:hover:text-indigo-400 transition-colors duration-300">
                            <EyeIcon class="w-4 h-4" />
                            <span class="font-sans font-medium text-base">Ver tudo</span>
                        </Link>
                    </div>
                </div>

                <div v-else>
                    <div class="w-full space-y-4 flex flex-col items-center p-3 overflow-hidden rounded-2xl border-2 border-gray-400 border-dashed dark:bg-dark-eval-1">
                        <p class="text-center text-gray-600 dark:text-gray-400">Não há registros...</p>
                    </div>
                </div>
            </div>
        </div>

        <div v-else class="max-w-3xl mx-auto">
            <CardNoAppointments />
        </div>
    </div>

    <div v-else class="max-w-3xl mx-auto">
        <CardNoPatientsCreated />
    </div>

    <ModalPaymentValidationPreferences :showModal="showPreferencesModal || !userFinanceSettingsDefined" :user="user" @closeModal="closeModal()" @validateWithAI="validateWithAI($event)" />
</AuthenticatedLayout>
</template>

<style scoped>
/* Transições para o collapse */
.expand-enter-active,
.expand-leave-active {
  transition: max-height 0.3s ease-in-out;
  overflow: hidden;
  max-height: 1000px; /* Valor grande o suficiente para acomodar o conteúdo */
}

.expand-enter-from,
.expand-leave-to {
  max-height: 0;
}

/* Transições para o fade */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
