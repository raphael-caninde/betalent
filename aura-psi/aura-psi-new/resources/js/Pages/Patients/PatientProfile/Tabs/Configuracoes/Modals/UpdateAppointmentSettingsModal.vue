<script setup>
import { watchEffect } from 'vue';
import { useForm } from '@inertiajs/vue3';
import Modal from '@/Components/Modal.vue';
import Button from '@/Components/Button.vue';
import Label from '@/Components/FormComponentes/Label.vue'; // Renomeei para o padrão que estávamos usando
import InputError from '@/Components/FormComponentes/InputError.vue';
import Select from '@/Components/FormComponentes/Select.vue';
import Input from '@/Components/FormComponentes/Input.vue';
import ToggleSwitch from '@/Components/FormComponentes/ToggleSwitch.vue'; // Adicionado
import { CogIcon, XIcon } from '@heroicons/vue/outline';
import { useNotifications } from '@/utils/notifications';

// --- PROPS E EMITS ---
const props = defineProps({
    show: {
        type: Boolean,
        default: false,
    },
    patient: {
        type: Object,
        required: true,
    },
    appointmentSettings: {
        type: Object,
        default: () => ({}),
    },
});

const emit = defineEmits(['close', 'appointment-notification']);

// --- LÓGICA DO FORMULÁRIO (ATUALIZADA) ---
const form = useForm({
    weekday: '',
    start_time: '',
    recurrence: '',
    send_reminder: true, // Adicionado
    send_reminder_at: '24h_before', // Adicionado
});

watchEffect(() => {
    if (props.show) {
        const preferences = props.appointmentSettings?.preferences || {};
        form.defaults({
            weekday: preferences.weekday || '',
            start_time: preferences.start_time || '',
            recurrence: preferences.recurrence || '',
            send_reminder: preferences.send_reminder === undefined ? true : preferences.send_reminder,
            send_reminder_at: preferences.send_reminder_at || '24h_before',
        });
        form.reset();
    }
});

const submit = () => {
    form.patch(route('patients.settings.appointments.update', props.patient.id), {
        preserveScroll: true,
        onSuccess: () => {
            const notification = {
                title: 'Edições salvas!',
                message: `Configurações de sessão de ${props.patient.name.split(' ')[0]} foram atualizadas com sucesso.`,
                type: 'success'
            }

            emit('appointment-notification', notification);
            closeModal();
        },
        onError: (response) => {
            console.log(response)

            const notification = {
                title: 'Erro ao salvar edições!',
                message: `Ocorreu um erro ao salvar as edições. Por favor, tente novamente.`,
                type: 'error'
            }

            emit('appointment-notification', notification);
        }
    });
};

const closeModal = () => {
    emit('close');
};
</script>

<template>
    <Modal :show="show" @close="closeModal" maxWidth="xl">
        <div class="p-6">
            <header class="flex justify-between items-center">
                <div class="flex items-center gap-4">
                    <div class="p-3 rounded-xl bg-gray-200 dark:bg-dark-eval-2">
                        <CogIcon class="size-6 text-gray-600 dark:text-gray-300" />
                    </div>
                    <div>
                        <h2 class="text-lg font-semibold text-gray-800 dark:text-gray-100">Editar Configurações</h2>
                        <p class="text-sm text-gray-500 dark:text-gray-400">
                            Editando as configurações das sessões de {{ patient.name?.split(' ')[0] }}
                        </p>
                    </div>
                </div>
                <Button @click="closeModal" :disabled="form.processing" variant="secondary" class="shadow-none"
                    :icon-only="true">
                    <XIcon class="size-5 text-gray-600 dark:text-gray-400" />
                </Button>
            </header>

            <form @submit.prevent="submit" class="mt-6">
                <div class="w-full grid grid-cols-1 gap-5">
                    <div class="w-full flex flex-row items-center gap-5">
                        <div class="w-full space-y-1">
                            <Label for="weekday">Dia da Semana</Label>
                            <Select id="weekday" v-model="form.weekday" class="w-full py-3" required>
                                <option value="monday">Segunda-feira</option>
                                <option value="tuesday">Terça-feira</option>
                                <option value="wednesday">Quarta-feira</option>
                                <option value="thursday">Quinta-feira</option>
                                <option value="friday">Sexta-feira</option>
                                <option value="saturday">Sábado</option>
                            </Select>
                            <InputError class="mt-2" :message="form.errors.weekday" />
                        </div>
                        <div class="w-auto space-y-1">
                            <Label for="start_time">Horário</Label>
                            <Input id="start_time" type="time" class="w-auto py-3" shadow="none"
                                v-model="form.start_time" required />
                            <InputError class="mt-2" :message="form.errors.start_time" />
                        </div>
                    </div>
                    <div class="space-y-1">
                        <Label for="recurrence">À cada quanto tempo?</Label>
                        <Select id="recurrence" v-model="form.recurrence" class="w-full py-3" required>
                            <option value="weekly">Toda semana</option>
                            <option value="biweekly">À cada 15 dias</option>
                            <option value="monthly">1x por mês</option>
                            <option value="custom">Personalizado</option>
                        </Select>
                        <InputError class="mt-2" :message="form.errors.recurrence" />
                    </div>
                    <div class="space-y-1">
                        <div class="w-full flex items-center justify-start space-x-3">
                            <ToggleSwitch v-model="form.send_reminder" id="send_reminder" />
                            <Label for="send_reminder" @click="form.send_reminder = !form.send_reminder"
                                class="cursor-pointer">
                                Enviar confirmação de presença
                            </Label>
                        </div>
                    </div>
                    <div v-if="form.send_reminder" class="space-y-1">
                        <Label for="send_reminder_at">Gostaria de enviar quando?</Label>
                        <Select id="send_reminder_at" v-model="form.send_reminder_at" class="w-full py-3" required>
                            <option value="36h_before">36h antes da sessão</option>
                            <option value="24h_before">24h antes da sessão</option>
                            <option value="12h_before">12h antes da sessão</option>
                            <option value="1h_before">1h antes da sessão</option>
                            <option value="30m_before">30min antes da sessão</option>
                        </Select>
                        <InputError class="mt-2" :message="form.errors.send_reminder_at" />
                    </div>
                </div>

                <div class="flex justify-end gap-3 pt-8">
                    <Button type="button" variant="secondary" class="shadow-none" @click="closeModal">
                        Cancelar
                    </Button>
                    <Button :class="{ 'opacity-25': form.processing }" :disabled="form.processing" type="submit">
                        Salvar Alterações
                    </Button>
                </div>
            </form>
        </div>
    </Modal>
</template>
