<script setup>
import Button from '@/Components/Button.vue';
import Checkbox from '@/Components/FormComponentes/Checkbox.vue';
import Input from '@/Components/FormComponentes/Input.vue';
import InputError from '@/Components/FormComponentes/InputError.vue';
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue';
import Label from '@/Components/FormComponentes/Label.vue';
import Modal from '@/Components/Modal.vue';
import { useNotifications } from '@/utils/notifications';
import { phoneMasks } from '@/utils/phoneUtils';
import { EyeIcon, PencilIcon, PhoneIcon, TrashIcon, UserIcon, XIcon } from '@heroicons/vue/outline';
import { CurrencyDollarIcon } from '@heroicons/vue/solid';
import { router, useForm } from '@inertiajs/vue3';
import { computed, ref } from 'vue';

const { showNotification } = useNotifications();

const contactTypes = {
    'phone': 'Telefone',
    'whatsapp': 'WhatsApp',
    'email': 'E-mail',
    'website': 'Website',
    'other': 'Outro'
}

const props = defineProps({
    contact: {
        type: Object,
        required: true
    },
    contactType: {
        type: String,
        default: null
    }
})

const emit = defineEmits(['update-notification', 'delete-notification']);

function whatsAppNumber(str) {
    return str.replace(/\D/g, "");
}

// --- LÓGICA DO MODAL E ESTADO DE EDIÇÃO ---
const showContactModal = ref(false);
const isEditing = ref(false);

function openContactModal() {
    isEditing.value = false;
    showContactModal.value = true;
}

function closeModal() {
    showContactModal.value = false;
}

// --- LÓGICA DE DELEÇÃO ---
function deleteContact() {
    router.delete(route("patient.contact.destroy", props.contact), {
        preserveScroll: true,
        onBefore: () => confirm('Tem certeza que deseja excluir este contato?'),
        onSuccess: () => {
            showNotification('Contato deletado!', 'O contato foi deletado com sucesso.', 'success')
            closeModal();
        },
        onError: () => {
            const notification = {
                title: 'Ops...',
                message: 'Ocorreu um erro ao deletar o contato.',
                type: 'error'
            }

            emit('delete-notification', notification);
        },
    });
}

// --- LÓGICA DO FORMULÁRIO ---
const form = useForm({
    id: props.contact.id,
    name: props.contact.name,
    type: props.contactType == null ? props.contact.type : props.contactType,
    billing_receiver: props.contact.billing_receiver,
    phone: props.contact.phone,
})

function submit() {
    form.put(route("patient.contact.update", props.contact.id), {
        onSuccess: () => {
            isEditing.value = false;
            
            const notification = {
                title: 'Contato editado',
                message: 'O contato foi editado com sucesso',
                type: 'success'
            }

            emit('update-notification', notification);
        },
        onError: () => {
            const notification = {
                title: 'Erro ao editar contato',
                message: 'Ocorreu um erro ao editar o contato',
                type: 'error'
            }

            emit('update-notification', notification);
        },
    });
}

function cleanBillingReceiver() {
    form.billing_receiver = false;
}

// --- HELPERS DE TEXTO ---
const contactTypeText = computed(() => {
    switch (props.contact.type) {
        case "responsible":
            return props.contact.billing_receiver ? "Responsável Financeiro" : "Responsável";
        case "emergency":
            return "Emergência";
        case "secondary":
            return "Secundário";
        default:
            return "Contato";
    }
})
</script>

<template>
    <div class="p-4 bg-white dark:bg-dark-eval-1 rounded-2xl border border-gray-200 dark:border-gray-600">
        <div class="w-full flex items-center justify-between">
            <div class="flex items-center justify-start space-x-4">
                <div class="p-3 rounded-xl bg-gray-100 dark:bg-dark-eval-2 border border-gray-200 dark:border-gray-700">
                    <UserIcon class="size-6 text-gray-600 dark:text-gray-300" />
                </div>
                <div>
                    <p class="flex items-center gap-2 text-base font-semibold text-gray-900 dark:text-gray-100">
                        {{ contact.name }}
                        <span v-if="contact.billing_receiver" title="Responsável Financeiro" class="text-green-500 dark:text-green-400">
                            <CurrencyDollarIcon class="size-5" />
                        </span>
                    </p>
                    <p class="text-sm text-gray-500 dark:text-gray-400">
                        {{ contactTypeText }}
                    </p>
                </div>
            </div>
            <Button @click="openContactModal()" variant="secondary" :icon-only="true" class="shadow-none">
                <EyeIcon class="size-5" />
            </Button>
        </div>
    </div>

    <Modal :show="showContactModal" @close="closeModal" maxWidth="xl">
        <div class="p-6 space-y-6">
            <header class="flex items-center justify-between">
                <div class="flex items-center gap-4">
                    <div class="border border-gray-200 dark:border-gray-600 flex-shrink-0 flex items-center justify-center h-14 w-14 rounded-xl bg-gray-100 dark:bg-gray-500/20">
                        <PhoneIcon class="size-6 text-gray-600 dark:text-white" aria-hidden="true" />
                    </div>
                    <div>
                        <h2 class="text-xl font-semibold text-gray-900 dark:text-white">
                            {{ contact.name }}
                        </h2>
                        <span class="inline-flex items-center gap-2 px-3 py-1 mt-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200 ring-1 ring-inset ring-indigo-200/60 dark:ring-indigo-800/50">
                            <UserIcon class="size-3.5" />
                            {{ contactTypeText }}
                        </span>
                    </div>
                </div>
                <Button @click="closeModal" variant="secondary" :icon-only="true" class="shadow-none">
                    <XIcon class="size-5" />
                </Button>
            </header>

            <div class="border-b border-gray-200 dark:border-gray-700"></div>

            <div v-if="!isEditing" class="space-y-6 pt-2">
                <ul class="border border-gray-200 dark:border-gray-600 space-y-4 bg-gray-100 dark:bg-gray-500/20 rounded-2xl py-4 px-5 text-sm">
                    <li class="flex items-center justify-between">
                        <div class="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                            <PhoneIcon class="w-5 h-5 dark:text-white" />
                            <span class="text-gray-900 dark:text-white">WhatsApp</span>
                        </div>
                        <div class="flex items-center gap-3">
                            <span class="font-medium text-gray-800 dark:text-gray-200">{{ contact.phone }}</span>
                            <a :href="`https://wa.me/${whatsAppNumber(contact.phone)}?text=Olá ${contact.name}, tudo bem?`" target="_blank" class="p-2 rounded-md hover:bg-emerald-600 bg-emerald-500 text-white transition-colors">
                                <svg class="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                            </a>
                        </div>
                    </li>
                    <li v-if="contact.billing_receiver" class="flex items-center justify-between pt-4 border-t border-gray-200 dark:border-gray-600">
                        <div class="flex items-center gap-3 text-gray-600 dark:text-gray-400">
                            <CurrencyDollarIcon class="w-5 h-5 dark:text-white" />
                            <span class="text-gray-900 dark:text-white">Financeiro</span>
                        </div>
                        <span class="font-medium text-gray-800 dark:text-gray-200">Recebe as cobranças</span>
                    </li>
                </ul>

                <!-- AQUI ESTÁ A ALTERAÇÃO -->
                <div v-if="contactType === 'Secundario'" class="border-t border-gray-200 dark:border-gray-700 pt-6">
                    <div class="max-w-lg mx-auto grid grid-cols-2 gap-4">
                        <Button @click="deleteContact()" variant="danger" class="w-full justify-center">
                            <TrashIcon class="w-4 h-4 mr-2" />
                            Excluir
                        </Button>
                        <Button @click="isEditing = true" variant="primary" class="w-full justify-center">
                            <PencilIcon class="size-4 mr-2" />
                            Editar
                        </Button>
                    </div>
                </div>
            </div>

            <form v-else @submit.prevent="submit" class="space-y-6 pt-2">
                <div class="space-y-4">
                    <div>
                        <Label for="contact_name" value="Nome do contato" />
                        <InputIconWrapper class="mt-1">
                            <template #icon><UserIcon class="w-5 h-5" /></template>
                            <Input withIcon v-model="form.name" id="contact_name" type="text" class="w-full" required />
                        </InputIconWrapper>
                        <InputError :message="form.errors.name" class="mt-2" />
                    </div>
                    <div>
                        <Label for="contact_type" value="Tipo do contato" />
                        <select @change="cleanBillingReceiver" v-model="form.type" id="contact_type" class="mt-1 block w-full border-gray-300 rounded-md shadow-sm dark:bg-dark-eval-2 dark:border-gray-600 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-gray-700 dark:text-gray-300">
                            <option value="responsible">Responsável</option>
                            <option value="emergency">Emergência</option>
                            <option value="secondary">Secundário</option>
                        </select>
                        <InputError :message="form.errors.type" class="mt-2" />

                        <div v-if="form.type === 'responsible'" class="mt-4 flex items-center gap-2">
                            <Checkbox v-model="form.billing_receiver" :checked="form.billing_receiver" id="billing_receiver" />
                            <Label for="billing_receiver" value="Enviar as cobranças para este contato" />
                        </div>
                    </div>
                    <div>
                        <Label for="phone" value="WhatsApp" />
                        <InputIconWrapper class="mt-1">
                            <template #icon><PhoneIcon class="w-5 h-5" /></template>
                            <Input withIcon v-model="form.phone" id="phone" type="text" :placeholder="phoneMasks.BR" v-mask="phoneMasks.BR" class="w-full" required />
                        </InputIconWrapper>
                        <InputError :message="form.errors.phone" class="mt-2" />
                    </div>
                </div>

                <div class="border-t border-gray-200 dark:border-gray-700 pt-6">
                    <div class="max-w-lg mx-auto grid grid-cols-2 gap-4">
                        <Button @click="isEditing = false" type="button" variant="secondary" class="w-full justify-center">Cancelar</Button>
                        <Button :disabled="form.processing" type="submit" variant="primary" class="w-full justify-center">Salvar Alterações</Button>
                    </div>
                </div>
            </form>

        </div>
    </Modal>
</template>
