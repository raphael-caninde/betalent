<script setup>
import { computed, ref } from "vue";
import { ChevronRightIcon } from "@heroicons/vue/outline";
import Button from "@/Components/Button.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import Select from "@/Components/FormComponentes/Select.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import ResizableTextArea from "@/Components/FormComponentes/ResizableTextArea.vue";
import PatientSearchBar from "../PatientSearchBar.vue";
import SelectedPatient from "../SelectedPatient.vue";

const props = defineProps({
    form: {
        type: Object,
        required: true,
    },
    patients: {
        type: Array,
        required: true,
    },
    isValid: {
        type: Boolean,
        default: false,
    },
});

const emit = defineEmits(["update:form", "next", "cancel"]);

const errorMessage = ref("");

const localForm = computed({
    get: () => props.form,
    set: (value) => emit("update:form", value),
});

const selectedPatient = computed(() =>
    props.patients.find((patient) => patient.id == localForm.value.patient_id)
);

const handleSelectedPatient = (patient) => {
    if (patient && patient.id > 0) {
        localForm.value.patient_id = patient.id;
        localForm.value.title = "Sessão de " + patient.name;
        if (patient.settings) {
            localForm.value.recurrence = patient.settings.recurrence;
        }
    }
};

const handleDeselection = () => {
    localForm.value.patient_id = 0;
    localForm.value.title = "";
};

const handleNext = () => {
    if (!props.isValid) {
        errorMessage.value = "Por favor, preencha todos os campos obrigatórios antes de avançar.";
        return;
    }
    errorMessage.value = "";
    emit("next");
};
</script>

<template>
    <form @submit.prevent="handleNext" class="space-y-6">
        <!-- Seleção de Paciente -->
        <div class="space-y-2">
            <Label class="form-label">
                {{ !localForm.patient_id ? "Para quem é essa sessão?" : "Paciente:" }}
            </Label>
            <PatientSearchBar
                v-if="!localForm.patient_id"
                @select="handleSelectedPatient"
            />
            <SelectedPatient
                v-else
                :patient="selectedPatient"
                @remove="handleDeselection"
            />
        </div>

        <!-- Campos do Formulário -->
        <div v-if="localForm.patient_id > 0" class="space-y-4">
            <!-- Data e Horário -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div class="space-y-2">
                    <Label for="date" class="form-label">Data</Label>
                    <Input
                        id="date"
                        v-model="localForm.date"
                        type="date"
                        class="w-full"
                        shadow="none"
                        required
                    />
                </div>
                <div class="space-y-2">
                    <Label for="time" class="form-label">Horário</Label>
                    <Input
                        id="time"
                        v-model="localForm.time"
                        type="time"
                        shadow="none"
                        class="w-full"
                        required
                    />
                </div>
            </div>

            <!-- Título -->
            <div class="space-y-2">
                <Label for="title" class="form-label">Título</Label>
                <Input
                    id="title"
                    v-model="localForm.title"
                    type="text"
                    class="w-full"
                    shadow="none"
                    placeholder="Ex.: Sessão da Fulana"
                    required
                />
            </div>

            <!-- Duração -->
            <div class="space-y-2">
                <Label for="duration" class="form-label">Tempo de duração:</Label>
                <Select id="duration" v-model="localForm.duration" class="form-input">
                    <option value="50">50 min</option>
                    <option value="60">1 hora</option>
                    <option value="120">2 horas</option>
                    <option value="180">3 horas</option>
                </Select>
            </div>

            <!-- Tipo -->
            <div class="space-y-2">
                <Label for="type" class="form-label">Tipo da sessão:</Label>
                <Select
                    id="type"
                    v-model="localForm.type"
                    class="form-input"
                    required
                >
                    <option value="atendimento">Atendimento</option>
                    <option value="triagem">Triagem</option>
                    <option value="outro">Outro</option>
                </Select>
            </div>

            <!-- Descrição -->
            <div class="space-y-2">
                <Label for="description" class="form-label">Descrição (opcional)</Label>
                <ResizableTextArea
                    class="w-full rounded-lg border border-gray-300 text-sm dark:bg-transparent"
                    v-model="localForm.description"
                    placeholder="Qual a sua observação?"
                    :rows="2"
                    :maxRows="8"
                />
            </div>
        </div>

        <!-- Mensagem de Erro -->
        <div
            v-if="errorMessage"
            class="text-red-600 dark:text-red-400 font-semibold text-sm pt-1"
        >
            {{ errorMessage }}
        </div>

        <!-- Ações -->
        <div class="w-full flex items-center justify-end gap-3">
            <Button
                @click="$emit('cancel')"
                type="button"
                variant="secondary"
                class="shadow-none max-w-xs flex gap-2"
            >
                Cancelar
            </Button>
            <Button
                type="submit"
                variant="primary"
                class="max-w-xs flex gap-2"
                :disabled="!isValid"
                :class="{ 'opacity-60 cursor-not-allowed shadow-none': !isValid }"
            >
                Próximo
                <ChevronRightIcon class="size-5" />
            </Button>
        </div>
    </form>
</template>
