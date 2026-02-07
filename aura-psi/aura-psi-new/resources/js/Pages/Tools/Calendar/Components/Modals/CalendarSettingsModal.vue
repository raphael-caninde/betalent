<script setup>
import { ref, watch } from 'vue'
import Modal from '@/Components/Modal.vue'
import Button from '@/Components/Button.vue'
import Input from '@/Components/FormComponentes/Input.vue'
import Select from '@/Components/FormComponentes/Select.vue'
import Label from '@/Components/FormComponentes/Label.vue'
import { useForm } from '@inertiajs/vue3'

// Props: controla a abertura do modal e recebe configurações atuais do usuário
const props = defineProps({
    modelValue: Boolean,
    userSettings: Object
})

// Emite: fechamento do modal e envio das configurações salvas
const emit = defineEmits(['update:modelValue', 'save'])

// Form reativo centralizado, populado ao abrir (para "reset" entre aberturas)
const settingsForm = useForm({
    start_hour: '00:00',
    end_hour: '23:00',
    firstDayOfWeek: props.userSettings?.firstDayOfWeek ?? 'sunday',
    timeFormat: props.userSettings?.timeFormat ?? '24h',
    defaultView: props.userSettings?.defaultView ?? 'week',
})

// Sempre que o modal é aberto, sincroniza o form com as configs do usuário atual
watch(() => props.modelValue, open => {
    if (open && props.userSettings) {
        settingsForm.value = { ...props.userSettings }
    }
})

// Fecha o modal (componente pai controla v-model)
function close() {
    emit('update:modelValue', false)
}

// Salva configs, notifica o pai e fecha modal
function saveSettings() {
    emit('save', { ...settingsForm.value })
    close()
}
</script>

<template>
    <Modal :show="modelValue" @close="close" maxWidth="xl">
        <div class="p-6">
            <h3 class="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                Configurações do calendário
            </h3>

            <div class="space-y-4">
                <!-- Horário inicial/final do dia no calendário -->
                <div class="grid grid-cols-2 gap-4">
                    <div class="space-y-2">
                        <Label for="firstDayOfWeek" class="form-label">Horário de início</Label>
                        <Input
                            id="time"
                            v-model="settingsForm.start_hour"
                            type="time"
                            shadow="none"
                            class="w-full"
                            required
                        />
                    </div>
                    <div class="space-y-2">
                        <Label for="firstDayOfWeek" class="form-label">Horário de término</Label>
                        <Input
                            id="time"
                            v-model="settingsForm.end_hour"
                            type="time"
                            shadow="none"
                            class="w-full"
                            required
                        />
                    </div>
                </div>

                <!-- Primeiro dia da semana: domingo ou segunda -->
                <div class="space-y-2">
                    <Label for="firstDayOfWeek" class="form-label">Primeiro dia da semana</Label>
                    <Select id="firstDayOfWeek" v-model="settingsForm.firstDayOfWeek" class="w-full">
                        <option value="sunday">Domingo</option>
                        <option value="monday">Segunda-feira</option>
                    </Select>
                </div>

                <!-- Formato de horário: 24h ou 12h -->
                <div class="space-y-2">
                    <Label for="timeFormat" class="form-label">Formato de horário</Label>
                    <Select id="timeFormat" v-model="settingsForm.timeFormat" class="w-full">
                        <option value="24h">24 horas</option>
                        <option value="12h">12 horas (AM/PM)</option>
                    </Select>
                </div>
                
                <!-- Visualização padrão: dia, semana ou mês -->
                <div class="space-y-2">
                    <Label for="defaultView" class="form-label">Visualização padrão</Label>
                    <Select id="defaultView" v-model="settingsForm.defaultView" class="w-full">
                        <option value="day">Dia</option>
                        <option value="week">Semana</option>
                        <option value="month">Mês</option>
                    </Select>
                </div>
            </div>

            <!-- Ações do modal -->
            <div class="flex justify-end gap-2 mt-6">
                <Button variant="secondary" class="shadow-none" @click="close">Cancelar</Button>
                <Button variant="primary" @click="saveSettings">Salvar</Button>
            </div>
        </div>
    </Modal>
</template>
