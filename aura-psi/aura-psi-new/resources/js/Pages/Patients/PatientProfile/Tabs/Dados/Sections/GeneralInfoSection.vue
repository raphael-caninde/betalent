<script setup>
import { computed, ref } from "vue";
import Button from "@/Components/Button.vue";
import UpdatePatientSection from "../Sections/UpdatePatientSection.vue";
import * as phoneUtils from '@/utils/phoneUtils';

const props = defineProps({
    patient: {
        type: Object,
        required: true
    }
})

const emit = defineEmits(["upate-notification"]);

/* Modal */
const showUpdatePatientModal = ref(false);
function openUpdatePatientInfoSection(){
    showUpdatePatientModal.value = true;
}

/* Helpers */
function formatCPF(cpf) {
    if (!cpf) return "Não informado";
    const digits = String(cpf).replace(/\D/g, "");
    if (digits.length !== 11) return "Não informado";
    return digits.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
}

function whatsAppNumber(str) {
    if (!str) return "Não informado";
    return (str || "").toString().replace(/\D/g, "");
}

function formatDateForInput(date, showTime = false) {
    if (!date) return "Não informado";
    const value = String(date);

    if (value.includes("-")) {
        let datePart = value;
        let timePart = "";

        if (value.includes("T")) {
            const parts = value.split("T");
            datePart = parts[0];
            if (showTime && parts[1]) timePart = parts[1].substring(0, 5);
        } else if (value.includes(" ")) {
            const parts = value.split(" ");
            datePart = parts[0];
            if (showTime && parts[1]) timePart = parts[1].substring(0, 5);
        }

        const [year, month, day] = datePart.split("-");
        return showTime && timePart ? `${day}/${month}/${year} ${timePart}` : `${day}/${month}/${year}`;
    }

    if (value.includes("/")) return value;

    return value;
}

// Helper para mapear códigos para nomes de países
function getCountryName(code) {
    if (!code) return "Não informado";
    const countryMap = {
        BR: "Brasil",
        US: "Estados Unidos",
        PT: "Portugal",
        AR: "Argentina",
        // Adicione outros países conforme necessário
    };
    return countryMap[code.toUpperCase()] || code.toUpperCase();
}

const cidadeEstado = computed(() => {
    const city = props.patient?.city;
    const state = props.patient?.state;
    if (city && state) return `${city}, ${state}`;
    if (city) return city;
    if (state) return state;
    return null;
});

const phoneDisplay = computed(() => {
    const phone = props.patient?.phone;
    if (!phone || phone.trim() === '') return "Não informado";
    return whatsAppNumber(phone);
});

const currentFlagComponent = computed(() => phoneUtils.getCountryFlagComponent(props.patient.country));

function handleChildNotification(notification){
    emit("upate-notification", notification)
}
</script>

<template>
    <div class="w-full flex items-center justify-between">
        <div>
            <h2 class="text-lg font-semibold text-gray-900 dark:text-white">
                Dados de {{ patient.name.split(' ')[0] }}
            </h2>
        </div>

        <Button @click="openUpdatePatientInfoSection()" variant="secondary" class="shadow-none" :icon-only="true">
            <svg xmlns="http://www.w3.org/2000/svg" class="size-5" viewBox="0 0 20 20" fill="currentColor">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/>
            </svg>
        </Button>
    </div>

    <div class="divide-y divide-gray-200 dark:divide-gray-700 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div class="flex items-center justify-between px-4 py-3">
            <p class="text-sm text-gray-600 dark:text-gray-300">Data de nascimento</p>
            <p class="text-sm text-gray-700 dark:text-gray-200">{{ formatDateForInput(patient.birthdate) }}</p>
        </div>

        <div class="flex items-center justify-between px-4 py-3">
            <p class="text-sm text-gray-600 dark:text-gray-300">WhatsApp</p>
            <template v-if="patient?.phone && patient.phone.trim() !== ''">
                <a :href="`https://wa.me/${whatsAppNumber(patient.phone)}`" target="_blank" rel="noopener noreferrer"
                class="text-sm font-medium text-aura_blue-main hover:underline dark:text-indigo-400">
                    {{ phoneDisplay }}
                </a>
            </template>
            <template v-else>
                <p class="text-sm text-gray-500 dark:text-gray-400 italic">Não informado</p>
            </template>
        </div>

        <div class="flex items-center justify-between px-4 py-3">
            <p class="text-sm text-gray-600 dark:text-gray-300">CPF</p>
            <p v-if="patient.cpf" class="text-sm text-gray-700 dark:text-gray-200">{{ formatCPF(patient.cpf) }}</p>
            <p v-else class="text-sm text-gray-500 dark:text-gray-400 italic">Não informado</p>
        </div>

        <div class="flex items-center justify-between px-4 py-3">
            <p class="text-sm text-gray-600 dark:text-gray-300">País</p>
            
            <div v-if="patient.country" class="flex items-center gap-2">
                <p class="text-sm text-gray-700 dark:text-gray-200">
                    {{ getCountryName(patient.country) }}
                </p>
                <component :is="currentFlagComponent" class="w-6 h-5 rounded-md" />
            </div>
            
            <p v-else class="text-sm text-gray-500 dark:text-gray-400 italic">
                Não informado
            </p>
        </div>

        <div v-if="patient.country === 'BR'" class="flex items-center justify-between px-4 py-3">
            <p class="text-sm text-gray-600 dark:text-gray-300">Localização</p>
            <p v-if="cidadeEstado" class="text-sm text-gray-700 dark:text-gray-200">{{ cidadeEstado }}</p>
            <p v-else class="text-sm text-gray-500 dark:text-gray-400 italic">Não informado</p>
        </div>

        <div class="flex items-center justify-between px-4 py-3">
            <p class="text-sm text-gray-600 dark:text-gray-300">E-mail</p>
            <template v-if="patient?.email && patient.email.trim() !== ''">
                <a :href="`mailto:${patient.email}`" class="text-sm text-gray-700 dark:text-gray-200 hover:underline">
                    {{ patient.email }}
                </a>
            </template>
            <template v-else>
                <p class="text-sm text-gray-500 dark:text-gray-400 italic">Não informado</p>
            </template>
        </div>
    </div>

    <section :id="'update-Geral'" role="tabpanel" class="space-y-4 hidden">
        <UpdatePatientSection
            :show="showUpdatePatientModal"
            :patient="patient"
            @close="showUpdatePatientModal = false"
            @update-notification="handleChildNotification"
        />
    </section>
</template>