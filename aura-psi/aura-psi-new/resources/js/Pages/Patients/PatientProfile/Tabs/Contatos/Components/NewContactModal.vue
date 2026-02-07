<script setup>
import { computed, watch } from "vue";
import { usePage, useForm } from "@inertiajs/vue3";
import { toast } from "vue3-toastify";
import * as phoneUtils from '@/utils/phoneUtils.js'; // Importando os utilitários de telefone

// Componentes
import Modal from "@/Components/Modal.vue";
import InputError from "@/Components/FormComponentes/InputError.vue";
import Button from "@/Components/Button.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import Checkbox from "@/Components/FormComponentes/Checkbox.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import Select from "@/Components/FormComponentes/Select.vue"; // Importando o Select

// Ícones
import {
    XIcon,
    UserIcon,
    PhoneIcon,
} from "@heroicons/vue/outline";
import LoadingSpinner from "@/../../public/img/loading-spinner.svg";

// Props e Emits
const props = defineProps({
    show: {
        type: Boolean,
        default: false
    },
    patient: {
        type: Object,
        default: {}
    }
});

const emit = defineEmits(["close", "new-contact-notification"]);

const form = useForm({
    patient_id: props.patient.id,
    name: '',
    type: 'responsible',
    billing_receiver: false,
    country: 'BR', // Campo de país adicionado
    phone: '',
})

// --- Lógica de Telefone (Usando Utils) ---
const phoneMask = computed(() => phoneUtils.getPhoneMask(form.country));
const currentFlagComponent = computed(() => phoneUtils.getCountryFlagComponent(form.country));
const isPhoneValid = computed(() => phoneUtils.validatePhoneNumber(form.phone, form.country));

// Limpa o telefone quando o país muda
watch(() => form.country, (newCountry, oldCountry) => {
    if (newCountry !== oldCountry) {
        form.phone = '';
    }
});

// Reseta o formulário quando o modal é aberto/fechado
watch(() => props.show, (newValue) => {
    if (newValue) {
        form.reset();
        form.patient_id = props.patient.id; // Garante que o ID do paciente seja mantido
    }
});

function closeModal() {
    emit("close");
}

const submit = () => {
    form.transform(data => ({
        ...data,
        phone: phoneUtils.sanitizePhoneNumber(data.phone) // Limpa o número antes de enviar
    })).post(route('patient.contact.store', props.patient.id), {
        preserveScroll: true,
        onSuccess: () => {
            const notification = {
                title: 'Novo contato adicionado!',
                message: `Contato de ${props.patient.name.split(' ')[0]} foi adicionado com sucesso.`,
                type: 'success'
            };

            emit("new-contact-notification", notification);
            form.reset();
            closeModal();
        },
        onError: () => {
            const notification = {
                title: 'Erro ao adicionar contato!',
                message: 'Ocorreu um erro ao tentar adicionar o contato. Por favor, tente novamente.',
                type: 'error'
            };

            emit("new-contact-notification", notification);
        }
    })
}
</script>

<template>
    <Modal :show="show" @close="closeModal" :closeable="!form.processing" maxWidth="xl">
        <form @submit.prevent="submit" class="bg-white dark:bg-dark-eval-1 rounded-lg shadow p-6 space-y-4">
            <!-- Cabeçalho -->
            <header class="flex justify-between items-center">
                <div class="flex items-center gap-4">
                    <div class="p-3 rounded-xl bg-gray-200 dark:bg-dark-eval-2">
                        <PhoneIcon class="size-6 text-gray-600 dark:text-gray-300" />
                    </div>
                    <div>
                        <h2 class="text-base font-semibold text-gray-900 dark:text-gray-100">
                            Adicionar novo contato
                        </h2>
                        <p class="text-sm text-gray-500 dark:text-gray-400">
                            Novo contato para {{ patient.name.split(' ')[0] }}
                        </p>
                    </div>
                </div>
                <Button @click="closeModal" variant="secondary" class="shadow-none" :icon-only="true">
                    <XIcon class="size-5 text-gray-600 dark:text-gray-400" />
                </Button>
            </header>

            <div class="border-t border-gray-200 dark:border-gray-600"></div>

            <div class="w-full space-y-5">
                <div class="space-y-3">
                    <Label for="name" value="Nome do contato" />
                    <InputIconWrapper>
                        <template #icon>
                            <UserIcon aria-hidden="true" class="w-5 h-5 dark:text-gray-400" />
                        </template>
                        <Input withIcon v-model="form.name" placeholder="Digite o nome deste contato" id="name" type="text" class="block w-full" required />
                    </InputIconWrapper>
                    <InputError class="mt-2" :message="form.errors.name" />
                </div>

                <div class="space-y-4">
                    <div class="space-y-3">
                        <Label value="Tipo do contato" for="contact_type" />
                        <Select v-model="form.type" class="w-full" id="contact_type">
                            <option value="responsible" selected>Responsável</option>
                            <option value="emergency">Emergência</option>
                            <option value="secondary">Secundário</option>
                        </Select>
                        <InputError class="mt-2" :message="form.errors.type" />
                    </div>

                    <div v-if="form.type == 'responsible'" class="w-full flex items-center justify-start space-x-2">
                        <Checkbox v-model:checked="form.billing_receiver"/>
                        <Label value="Enviar as cobranças à este contato" @click="form.billing_receiver = !form.billing_receiver" class="cursor-pointer"/>
                        <InputError class="mt-2" :message="form.errors.billing_receiver" />
                    </div>
                </div>

                <div class="space-y-3">
                    <Label for="country" value="País" />
                    <Select id="country" v-model="form.country" class="w-full">
                        <option value="BR">Brasil</option>
                        <option value="ES">Espanha</option>
                        <option value="US">Estados Unidos</option>
                    </Select>
                </div>

                <div class="space-y-3">
                    <Label for="phone" value="Telefone / WhatsApp" />
                    <InputIconWrapper>
                        <template #icon>
                            <component :is="currentFlagComponent" class="w-6 h-5 rounded-md" />
                        </template>
                        <Input 
                            withIcon 
                            v-model="form.phone" 
                            id="phone" 
                            type="tel" 
                            :placeholder="Array.isArray(phoneMask) ? phoneMask[1] : phoneMask" 
                            v-mask="phoneMask" 
                            class="w-full pl-12" 
                            required 
                        />
                    </InputIconWrapper>
                    <InputError class="mt-2" :message="!isPhoneValid ? 'Número incompleto para o país.' : form.errors.phone" />
                </div>
            </div>

            <div class="border-t border-gray-200 dark:border-gray-600"></div>

            <div>
                <Button type="submit" class="justify-center gap-2 w-full" :disabled="form.processing || !isPhoneValid">
                    <img v-if="form.processing" :src="LoadingSpinner" alt="Loading..." class="w-5 h-5 animate-spin" />
                    <span>Criar contato</span>
                </Button>
            </div>
        </form>
    </Modal>
</template>