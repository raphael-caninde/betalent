<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import { computed } from "vue";
import { Link } from "@inertiajs/vue3";
import RedirectBackButton from "@/Pages/Components/RedirectBackButton.vue";
import { ClipboardCheckIcon, ClipboardListIcon, ExclamationCircleIcon } from "@heroicons/vue/outline";

// TABS
import { useTabsStore } from "./PatientProfile/Stores/tabStore";
import TabContatos from "./PatientProfile/Tabs/Contatos/TabContatos.vue";
import TabDados from "./PatientProfile/Tabs/Dados/TabDados.vue";
import TabSettings from "./PatientProfile/Tabs/Configuracoes/TabSettings.vue";
import TabStats from "./PatientProfile/Tabs/Stats/TabStats.vue";
import NotificationCard from "@/Components/NotificationCard.vue";
import { useNotifications } from "@/utils/notifications";

const props = defineProps({
    patient: {
        type: Object,
        default: {},
    },
    patient_appointments: {
        type: Object,
        default: {},
    },
    patient_payments: {
        type: Object,
        default: {},
    },
});

const { notifications, showNotification, removeNotification } = useNotifications();

function getInitials(name) {
    return name
        .split(" ")
        .map((word) => word[0])
        .join("")
        .toUpperCase()
        .slice(0, 2);
}

function getRandomColor(name) {
    const colors = [
        "bg-blue-500",
        "bg-emerald-500",
        "bg-violet-500",
        "bg-amber-500",
        "bg-rose-500",
        "bg-cyan-500",
    ];

    const index = name.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return colors[index % colors.length];
}

function formatDateDisplay(date, showTime = false) {
    if (!date) return "";
    
    // Se a data estiver no formato ISO (2025-04-28T12:11:09.000000Z)
    if (date.includes("-")) {
        let datePart = date;
        let timePart = "";
        
        // Se tiver T (formato ISO completo)
        if (date.includes("T")) {
            const parts = date.split("T");
            datePart = parts[0];
            if (showTime && parts[1]) {
                // Extrai apenas horas e minutos da parte de tempo
                timePart = parts[1].substring(0, 5);
            }
        } 
        // Se tiver espaço (outro formato com hora)
        else if (date.includes(" ")) {
            const parts = date.split(" ");
            datePart = parts[0];
            if (showTime && parts[1]) {
                // Extrai apenas horas e minutos da parte de tempo
                timePart = parts[1].substring(0, 5);
            }
        }
        
        // Converte de YYYY-MM-DD para DD/MM/YYYY
        const [year, month, day] = datePart.split("-");
        
        // Retorna com ou sem a hora, dependendo do parâmetro
        return showTime && timePart 
            ? `${day}/${month}/${year} ${timePart}` 
            : `${day}/${month}/${year}`;
    }
    
    // Se a data já estiver no formato DD/MM/YYYY, retorna como está
    if (date.includes("/")) {
        return date;
    }
    
    return date;
}

/* --- TABS --- */
const tabs = [
    'Geral', 
    // 'Documentos', 
    'Contatos',
    'Configurações',
    'Dados', 
];

const tabStore = useTabsStore();

const stats = computed(() => {
    return {
        appointment_count: props.patient_appointments.count_total_appointments,
        pending_payments_count: props.patient_payments.count_total_pending,
    };
});

function handleNotification(notification) {
    const title = notification.title;
    const message = notification.message;
    const type = notification.type;

    showNotification(title, message, type);
}
</script>

<template>
    <AuthenticatedLayout :title="patient.name">
        <template #header>
            <div class="max-w-2xl mx-auto space-y-4">
                <RedirectBackButton :route="route('patients.index')" />
            </div>
        </template>

        <div class="fixed top-4 right-4 z-50 space-y-2">
            <NotificationCard
                v-for="notification in notifications"
                :key="notification.id"
                :notification="notification"
                @remove="removeNotification(notification.id)"
            />
        </div>

        <div class="max-w-2xl mx-auto">
            <div class="bg-white dark:bg-dark-eval-1 rounded-2xl shadow-md space-y-2">
                <div>
                    <div class="relative h-24 bg-cover bg-slate-400 dark:bg-slate-600 bg-center rounded-t-2xl">
                        <!-- Avatar sobreposto -->
                        <div :class="[
                            'absolute -bottom-8 left-5 w-16 h-16 rounded-xl flex items-center justify-center text-xl font-bold text-white shadow-lg', 
                            getRandomColor(patient.name)
                        ]">
                            {{ getInitials(patient.name) }}
                        </div>
                    </div>

                    <!-- Conteúdo do card -->
                    <div class="p-6 pt-12 flex items-start justify-between">
                        <div>
                            <h1 class="text-xl font-semibold text-gray-900 dark:text-white">
                                {{ patient.name }}
                            </h1>
                            <p class="text-sm text-gray-500 dark:text-gray-400">
                                Adicionado(a) em {{ formatDateDisplay(patient.created_at, false) }}
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Tabs -->
                <div class="px-5">
                    <div
                    class="flex items-center gap-2 border-b border-gray-200 dark:border-gray-700
                            overflow-x-auto overflow-y-hidden whitespace-nowrap
                            touch-pan-x overscroll-x-contain overscroll-y-none
                            [-ms-overflow-style:'none'] [scrollbar-width:'none'] [&::-webkit-scrollbar]:hidden"
                    >
                        <button
                            v-for="tab in tabs"
                            :key="tab"
                            @click="tabStore.setTab(tab)"
                            class="relative px-4 py-2 text-sm font-medium rounded-t-lg transition-colors"
                            :class="[
                                tabStore.activeTab === tab
                                    ? 'text-gray-900 dark:text-white'
                                    : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
                            ]"
                            role="tab"
                            :aria-selected="tabStore.activeTab === tab"
                            :aria-controls="`panel-${tab}`"
                        >
                            {{ tab }}
                            <span
                                class="absolute left-0 right-0 -bottom-[1px] h-0.5"
                                :class="tabStore.activeTab === tab ? 'bg-aura_blue-main dark:bg-indigo-400' : 'bg-transparent'"
                            />
                        </button>
                    </div>
                </div>

                <!-- Painéis -->
                <div class="p-6 pb-7">
                    <section v-show="tabStore.activeTab === 'Geral'" :id="'panel-Geral'" role="tabpanel" class="space-y-4">
                        <TabStats :patient="patient" :stats="stats" />
                    </section>

                    <!-- Documentos -->
                    <!-- <section v-show="tabStore.activeTab === 'Documentos'" :id="`panel-Documentos`" role="tabpanel" class="space-y-4">
                        <div class="w-full flex items-center justify-between">
                            <div>
                                <h2 class="text-lg font-medium text-gray-900 dark:text-white">
                                    Documentos
                                </h2>
                                <p class="text-sm text-gray-500 dark:text-gray-400">
                                    Anexos e documentos do paciente
                                </p>
                            </div>
                        </div>

                        <div class="flex flex-col items-center justify-center gap-3 py-8 text-center">
                            <div class="p-4 rounded-full bg-gray-100 dark:bg-dark-eval-2">
                                <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" 
                                          d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                            </div>
                            <div>
                                <p class="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Nenhum documento anexado
                                </p>
                                <p class="text-sm text-gray-500 dark:text-gray-400">
                                    Anexe documentos importantes do paciente.
                                </p>
                            </div>
                        </div>
                    </section> -->

                    <!-- Contatos -->
                    <section v-show="tabStore.activeTab === 'Contatos'">
                        <TabContatos 
                            :patient="patient" 
                            @contact-notification="handleNotification"
                        />
                    </section>

                    <section v-show="tabStore.activeTab === 'Configurações'">
                        <TabSettings 
                            :patient="patient" 
                            :appointment-settings="patient_appointments" 
                            :payment-settings="patient_payments" 
                            @settings-notification="handleNotification"
                        />
                    </section>

                    <!-- Geral - Componente Importado -->
                    <section v-show="tabStore.activeTab === 'Dados'">
                        <TabDados 
                            :patient="patient"
                            @upate-notification="handleNotification"
                        />
                    </section>
                </div>
            </div>
        </div>
    </AuthenticatedLayout>
</template>