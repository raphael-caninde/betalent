<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import InfoCard from "@/Pages/Tools/Finance/Components/InfoCard.vue";
import { formatDate } from "@/Composables/AuraUtils.js";
import { toast } from "vue3-toastify";
import {
    sendBillingReminder,
    listenForEvent,
} from "@/Composables/AuraNotify.js";
import { update } from "@/Composables/inertiaCrud.js";
import Pagination from "@/Pages/Components/Pagination.vue";
import { router } from '@inertiajs/vue3';

import {
    CalendarIcon,
    EyeIcon,
    ArrowLeftIcon,
    XCircleIcon,
    CheckCircleIcon,
    BellIcon,
    PlusIcon,
    TrashIcon,
    PencilIcon,
    ClockIcon,
} from "@heroicons/vue/outline";
import { useForm, usePage } from "@inertiajs/vue3";
import { onBeforeUnmount, onMounted } from "vue";
import {computed } from "vue";
import RedirectBackButton from "@/Pages/Components/RedirectBackButton.vue";

const page = usePage();
const user = computed(() => page.props.auth.user);

const pageProps = computed(() => page.props);

const props = defineProps({
    finances: {
        type: Object,
        default: {},
    },
    report: {
        total: 0,
        paid: 0,
        pending: 0
    },
     packages: Array,
    patient: {
        type: Object,
    },
});

// Registrar o listener ao montar o componente e removê-lo ao desmontar
onMounted(() => {
  listenForEvent(props.finances);
});

onBeforeUnmount(() => {
  window.Echo.private(
    `Processed.Notify.Whatsapp.${user.value.id}`
  ).stopListening("ProcessedNotifyWhatsapp");
});

const formatPackageDate = (rawDate) => {
    const [date, fullHours] = rawDate.split('T')
    let semiFormatedDate = date + ' ' + fullHours.split('.')[0]

    return formatDate(semiFormatedDate, true)
}

function setPackagePaid(pack) {

    router.visit(route('package.paid', pack), {
        method: 'put',
        data: {},
        replace: false,
        preserveState: true,
        preserveScroll: true,
        only: [],
        headers: {},
        errorBag: null,
        forceFormData: false,
        onCancelToken: cancelToken => {},
        onCancel: () => {},
        onBefore: visit => {},
        onStart: visit => {},
        onProgress: progress => {},
        onSuccess:() => {

            toast(`Pacote atualizado com sucesso!`, {
                autoClose: 4000,
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.SUCCESS,
            });
        },
        onError: () => {

            toast(`${pageProps.value.errors[0]}`, {
                autoClose: 6000,
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.ERROR,
            });
        },
        onFinish: visit => {},
        })

}

function sendNotify(pack) {

    router.visit(route('package.notify', pack), {
        method: 'get',
        data: {},
        replace: false,
        preserveState: true,
        preserveScroll: true,
        only: [],
        headers: {},
        errorBag: null,
        forceFormData: false,
        onCancelToken: cancelToken => {},
        onCancel: () => {},
        onBefore: visit => {},
        onStart: visit => {},
        onProgress: progress => {},
        onSuccess:() => {

            toast(`Cobrança do pacote enviado com sucesso!`, {
                autoClose: 4000,
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.SUCCESS,
            });
        },
        onError: () => {

            toast(`${pageProps.value.errors[0]}`, {
                autoClose: 6000,
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.ERROR,
            });
        },
        onFinish: visit => {},
        })

}
</script>

<template>
<AuthenticatedLayout :title="'Dígitos de ' + props.patient.name.split(' ')[0]">
    <template #header>
        <div class="max-w-5xl mx-auto space-y-2">
            <RedirectBackButton :route="route('finances.index')" />
        </div>
    </template>

    <div class="max-w-5xl mx-auto space-y-10">
        <div v-if="props.finances.data.length > 0" class="space-y-4">
            <h2 class="w-full text-center text-xl font-semibold leading-tight">
                Pagamentos individuais de
                <span class="text-indigo-600">{{ props.patient.name }}</span>
            </h2>
            <div class="rounded-2xl shadow-md overflow-hidden">
                <div class="relative overflow-x-auto overflow-x-scroll">
                    <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
                        <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" class="px-6 py-3 text-center whitespace-nowrap">Sessão</th>
                                <th scope="col" class="px-6 py-3 text-center whitespace-nowrap">Pagamento</th>
                                <th scope="col" class="px-6 py-3 text-center whitespace-nowrap">Valor</th>
                                <th scope="col" class="px-6 py-3 text-center whitespace-nowrap">Cobrança Automática</th>
                                <th scope="col" class="px-6 py-3 text-center whitespace-nowrap">Cobrança Manual</th>
                                <th scope="col" class="px-6 py-3 text-center whitespace-nowrap">Pago</th>
                                <th scope="col" class="px-6 py-3 text-center whitespace-nowrap">Ação</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr class="bg-white border-t dark:bg-dark-eval-1 dark:border-gray-700"
                                v-for="finance in props.finances.data" :key="finance.id"
                            >
                                <td class="text-center px-6 py-4 whitespace-nowrap">
                                    <p>{{ formatDate(finance.date) }}</p>
                                </td>

                                <td class="text-center px-6 py-4 whitespace-nowrap">
                                    {{
                                        finance.type === "individual" ? "Individual" : "Pacote"
                                    }}
                                </td>

                                <td class="text-center px-6 py-4 whitespace-nowrap">
                                    R$ {{ finance.value }}.00
                                </td>

                                <td class="text-center px-6 mx-auto py-4 whitespace-nowrap">
                                    <div v-if="finance.notify_payment_at" class="flex flex-row justify-center">
                                        <p class="flex items-center gap-3">
                                            {{ formatDate(finance.notify_payment_at, true) }}
                                            <span class="relative flex items h-3 w-3">
                                                <span
                                                    class="absolute inline-flex h-full w-full rounded-full opacity-75"
                                                    :class="{
                                                        'bg-yellow-400 animate-ping':
                                                        finance.notify_status === 'pending',
                                                        'bg-green-400': finance.notify_status === 'done',
                                                        'bg-red-400':
                                                        finance.notify_status === 'failed' ||
                                                        finance.notify_status === 'cancelled',
                                                    }"
                                                ></span>
                                                <span
                                                    class="relative inline-flex rounded-full h3 w-3"
                                                    :class="{
                                                        'bg-yellow-400 ': finance.notify_status === 'pending',
                                                        'bg-green-400': finance.notify_status === 'done',
                                                        'bg-red-400':
                                                        finance.notify_status === 'failed' ||
                                                        finance.notify_status === 'cancelled',
                                                    }"
                                                ></span>
                                            </span>
                                        </p>
                                    </div>
                                    <div v-else class="flex flex-col items-center mx-auto">
                                        <XCircleIcon aria-hidden="true" class="w-6 text-gray-400" />
                                    </div>
                                </td>

                                <td class="text-center px-6 py-4 whitespace-nowrap">
                                    <Button
                                        @click="sendBillingReminder(finance)"
                                        :disabled="
                                        finance.isProcessing ||
                                        finance.status !== 'pending' ||
                                        finance.notify_status === 'cancelled'
                                        "
                                        size="sm"
                                        variant="secondary"
                                        class="rounded-full shadow-none bg-transparent hover:bg-gray-200 transition duration-300 gap-2"
                                        title="Enviar lembrete manualmente"
                                    >
                                        <BellIcon aria-hidden="true" class="w-6 text-gray-400" />
                                    </Button>
                                </td>

                                <td class="text-center px-6 py-4 whitespace-nowrap">
                                    <label class="inline-flex items-center cursor-pointer">
                                        <input
                                            @change="update(route('finances.updateStatus', finance.id), useForm({
                                                status: finance.status === 'pending' ? 'paid' : 'pending'
                                            }), 'Pagamento')"
                                            type="checkbox"
                                            :checked="finance.status !== 'pending'"
                                            class="sr-only peer"
                                        />
                                        <div
                                            class="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"
                                        ></div>
                                        <span
                                            class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300"
                                        ></span>
                                    </label>
                                </td>

                                <td class="px-4 py-2 text-center whitespace-nowrap">
                                    <Button
                                        :href="route('finances.edit', finance.id)"
                                        size="sm"
                                        variant="secondary"
                                        class="items-center shadow-none gap-2 max-w-xs"
                                        v-slot="{ iconSizeClasses }"
                                        >
                                        <PencilIcon aria-hidden="true" :class="iconSizeClasses" />
                                    </Button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
            <Pagination v-if="props.finances.total > props.finances.per_page" :data="props.finances" />
        </div>

        <div v-if="props.packages.length > 0" class="space-y-4">
            <h2 class="text-center text-xl font-semibold leading-tight">
                Pagamentos por pacote de
                <span class="text-indigo-600">{{ props.patient.name }}</span>
            </h2>
            <div class="rounded-2xl shadow-md overflow-hidden">
                <div class="relative overflow-x-auto overflow-x-scroll">
                    <table class="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                        <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                            <tr>
                                <th scope="col" class="px-4 py-2 text-center whitespace-nowrap">Título</th>
                                <th scope="col" class="px-4 py-2 text-center whitespace-nowrap">Descrição</th>
                                <th scope="col" class="px-4 py-2 text-center whitespace-nowrap">Valor</th>
                                <th scope="col" class="px-6 py-2 text-center whitespace-nowrap">Mensagem de cobrança</th>
                                <th scope="col" class="px-6 py-2 text-center whitespace-nowrap">Pago</th>
                                <th scope="col" class="px-4 py-2 text-center whitespace-nowrap">Ação</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="pack in props.packages" :key="pack.id" class="bg-white border-t dark:bg-dark-eval-1 dark:border-gray-700" :class="(destroyStatus && destroyId === appointment.id) ? 'opacity-60' : ''">
                                <td class="px-4 py-2 text-center whitespace-nowrap">
                                    <p>{{ pack.title }}</p>
                                </td>

                                <td class="px-4 py-2 text-center whitespace-nowrap">
                                    <p>{{ pack.description }}</p>
                                </td>

                                <td class="px-4 py-2 text-center whitespace-nowrap">
                                    R$ {{ pack.total_price }}
                                </td>

                                <td class="px-6 mx-auto py-3 whitespace-nowrap">
                                    <div v-if="pack.notify_payment_at" class="flex flex-row justify-center">
                                        <p class="flex items-center gap-3">
                                            {{ formatDate(pack.notify_payment_at, true) }}
                                            <span class="relative flex items h-3 w-3">
                                                <span class="absolute inline-flex h-full w-full rounded-full opacity-75" :class="{
                                                    'bg-yellow-400 animate-ping':
                                                    pack.notified === 'pending',
                                                    'bg-green-400': pack.notified === 'done',
                                                    'bg-red-400':
                                                    pack.notified === 'failed' ||
                                                    pack.notified === 'cancelled',
                                                }"></span>
                                                <span class="relative inline-flex rounded-full h3 w-3" :class="{
                                                    'bg-yellow-400 ': pack.notified === 'pending',
                                                    'bg-green-400': pack.notified === 'done',
                                                    'bg-red-400':
                                                    pack.notified === 'failed' ||
                                                    pack.notified === 'cancelled',
                                                }"></span>
                                            </span>
                                        </p>
                                    </div>
                                    <div v-else class="flex flex-col items-center mx-auto">
                                        <Button
                                        @click="sendNotify(pack)"
                                        :disabled="pack.paid == 1"
                                        variant="secondary"
                                        size="sm" class="rounded-full shadow-none bg-transparent hover:bg-gray-200 transition duration-300 gap-2" title="Enviar lembrete manualmente">
                                            <BellIcon aria-hidden="true" class="w-6 text-gray-400" />
                                        </Button>
                                    </div>
                                </td>

                                <td class="text-center px-6 py-3 whitespace-nowrap">
                                    <label class="flex flex-col items-center cursor-pointer">
                                        <input @change="setPackagePaid(pack)" :checked="pack.paid" type="checkbox" value="" class="sr-only peer">
                                        <div class="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
                                        <span class="ms-3 text-sm font-medium text-gray-900 dark:text-gray-300"></span>
                                    </label>
                                </td>

                                <td class="px-4 py-2 text-center whitespace-nowrap">
                                    <Button
                                        :href="route('package.show.finance', pack.id)"
                                        size="sm"
                                        variant="secondary"
                                        class="items-center shadow-none gap-2 max-w-xs"
                                        v-slot="{ iconSizeClasses }"
                                        >
                                        <EyeIcon aria-hidden="true" :class="iconSizeClasses" />
                                    </Button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

</AuthenticatedLayout>
</template>
