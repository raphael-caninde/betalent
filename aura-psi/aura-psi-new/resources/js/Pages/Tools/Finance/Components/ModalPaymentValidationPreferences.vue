<script setup>
import Button from '@/Components/Button.vue';
import Modal from '@/Components/Modal.vue';
import { useForm } from '@inertiajs/vue3';
import { toast } from 'vue3-toastify';
import { CheckCircleIcon, XIcon } from "@heroicons/vue/outline";
import { ref, computed } from 'vue';

const props = defineProps({
    showModal: {
        type: Boolean,
        required: true
    },
    user: {
        type: Object,
        required: true
    }
});

// Emit closeModal to parent
const emit = defineEmits(['closeModal', 'validateWithAI']);

const closeModal = () => {
    emit('closeModal');
}

const finance_auto_approve_payments = ref(props.user.finance_auto_approve_payments);
const finance_settings_defined = ref(props.user.finance_settings_defined);
// Adicionar variável para rastrear a opção selecionada localmente
const selectedOption = ref(props.user.finance_auto_approve_payments);

const form = useForm({  
    finance_auto_approve_payments: finance_auto_approve_payments.value,
    finance_settings_defined: finance_settings_defined.value,
});

const validateWithAI = (value) => {
    // Atualizar a opção selecionada imediatamente
    selectedOption.value = value;
    
    form.finance_auto_approve_payments = value;
    form.finance_settings_defined = true;
    finance_auto_approve_payments.value = value;
    finance_settings_defined.value = true;
    form.put(route('users.update.paymentWithAi', props.user.id), {
        onSuccess: () => {
            toast.success('Configurações de finanças atualizadas com sucesso');
            emit('validateWithAI', value);
        },
        onError: () => {
            toast.error('Erro ao atualizar configurações de finanças');
        }
    });
}

// Computed para status dos botões
const isManualActive = computed(() => !selectedOption.value);
const isAutoActive = computed(() => selectedOption.value);
</script>

<template>
    <Modal :show="showModal" @close="closeModal">
        <div class="w-full h-full space-y-4 p-4">
            <div class="w-full flex  items-center justify-between ">
                <div class="w-full flex items-center justify-start space-x-3">
                    <div class="p-3 rounded-md bg-indigo-200 dark:bg-aura_blue-main text-indigo-600 dark:text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-6">
                            <path fill-rule="evenodd" d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z" clip-rule="evenodd" />
                        </svg>
                    </div>
                    <div class="flex flex-col">
                        <p class="text-sm sm:text-base font-bold sm:font-semibold text-gray-800 dark:text-white">
                            Validação dos pagamentos
                        </p>
                        <div class="flex flex-row items-center justify-start space-x-2">
                            <p class="text-sm text-gray-600 dark:text-gray-400">
                                Adote a mudança.
                            </p>
                        </div>
                    </div>
                </div>
                <div>
                    <Button v-if="finance_settings_defined" @click="closeModal()" variant="secondary" class="p-0 shadow-none gap-2">
                        <XIcon class="size-6 text-gray-600 dark:text-gray-400" />
                    </Button>
                </div>
            </div>

            <!-- Divider -->
            <div class="w-full h-px bg-gray-200 dark:bg-gray-700"></div>

            <!-- Description -->
            <p class="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                Dê adeus ao trabalho manual.
            </p>

            <p class="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                Agora, a <span class="font-semibold text-indigo-600 dark:text-indigo-400">Aura Intelligence</span> valida e marca como pago – de forma automática assim que o paciente enviar o comprovante.
            </p>

            <p class="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                Fique tranquila(o), se algo não estiver certo com o pagamento, você será notificada(o).
            </p>

            <p class="text-sm sm:text-base text-gray-600 dark:text-gray-400">
                Caso ainda prefira o controle manual, sem problemas. A escolha é sua ;)
            </p>

            <!-- O que deseja? -->
            <div class="w-full space-y-2 pt-3 sm:pt-5">
                <p class="text-sm font-medium text-gray-700 dark:text-gray-300">Selecione o modo de validação:</p>
                <div class="w-full grid grid-cols-2 gap-2">
                    <button 
                        @click="validateWithAI(false)" 
                        :disabled="form.processing" 
                        :class="[
                            isManualActive 
                                ? 'w-full py-2 px-4 rounded-md shadow-sm text-white bg-aura_blue-main hover:bg-aura_blue-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors' 
                                : 'w-full py-2 px-4 rounded-md shadow-sm border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300'
                        ]"
                    >
                        <div class="w-full flex items-center justify-center gap-2">
                            <CheckCircleIcon 
                                v-show="isManualActive" 
                                class="size-5" 
                                :class="isManualActive ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'"
                            />
                            <span>Manual</span>
                        </div>
                    </button>

                    <button 
                        @click="validateWithAI(true)" 
                        :disabled="form.processing" 
                        :class="[
                            isAutoActive 
                                ? 'w-full py-2 px-4 rounded-md shadow-sm text-white bg-aura_blue-main hover:bg-aura_blue-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors' 
                                : 'w-full py-2 px-4 rounded-md shadow-sm border border-gray-300 text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors dark:bg-gray-800 dark:border-gray-600 dark:text-gray-300'
                        ]"
                    >
                        <div class="w-full flex items-center justify-center gap-2">
                            <CheckCircleIcon 
                                v-show="isAutoActive" 
                                class="size-5" 
                                :class="isAutoActive ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'"
                            />
                            <span>Automático</span>
                        </div>
                    </button>
                </div>
            </div>
        </div>
    </Modal>
</template>