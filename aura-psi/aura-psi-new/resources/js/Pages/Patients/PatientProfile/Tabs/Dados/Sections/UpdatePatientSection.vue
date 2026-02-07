<script setup>
// --- Imports ---
import { computed, ref, watch } from "vue";
import { useForm } from "@inertiajs/vue3";
import { toast } from "vue3-toastify";
import * as phoneUtils from "@/utils/phoneUtils";

// --- Componentes ---
import Modal from "@/Components/Modal.vue";
import InputError from "@/Components/FormComponentes/InputError.vue";
import Button from "@/Components/Button.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import Select from "@/Components/FormComponentes/Select.vue";
import SelectStateAndCity from "@/Components/FormComponentes/SelectStateAndCity.vue";

// --- Ícones ---
import { ArchiveIcon, IdentificationIcon, XIcon } from "@heroicons/vue/outline";

// --- Props e Emits ---
const props = defineProps({
    show: { type: Boolean, default: false },
    patient: { type: Object, default: () => ({}) },
});

const emit = defineEmits(["close", "update-notification"]);

// --- Estado do Formulário ---
const form = useForm({
    name: "",
    birthdate: "",
    cpf: "",
    country: "BR",
    state: "",
    city: "",
    phone: "",
    email: "",
});

const isFetchingDdd = ref(false);

// --- Lógica de Telefone ---
const phoneMask = computed(() => phoneUtils.getPhoneMask(form.country));
const currentFlagComponent = computed(() =>
    phoneUtils.getCountryFlagComponent(form.country)
);
const isPhoneValid = computed(() =>
    phoneUtils.validatePhoneNumber(form.phone, form.country)
);

// --- Funções Auxiliares ---
function formatDateForInput(date) {
    if (!date) return "";
    const value = String(date);
    if (value.includes("T")) return value.split("T")[0];
    if (value.includes("/")) {
        const [day, month, year] = value.split("/");
        return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
    }
    return value;
}

function formatDate(date) {
    if (!date) return "";
    const d = new Date(date);
    if (isNaN(d)) return date;
    return `${String(d.getDate()).padStart(2, "0")}/${String(
        d.getMonth() + 1
    ).padStart(2, "0")}/${d.getFullYear()}`;
}

// --- Watchers ---
watch(
    () => props.show,
    (newValue) => {
        if (newValue && props.patient) {
            form.reset();

            // Garante que todos os campos do paciente sejam copiados
            form.name = props.patient.name || "";
            form.birthdate = formatDateForInput(props.patient.birthdate);
            form.cpf = props.patient.cpf || "";
            form.country = props.patient.country || "BR";
            form.state = props.patient.state || "";
            form.city = props.patient.city || "";
            form.phone = props.patient.phone || "";
            form.email = props.patient.email || "";
        }
    }
);

watch(
    () => form.country,
    (newCountry, oldCountry) => {
        if (newCountry !== oldCountry) {
            form.phone = "";
            form.state = "";
            form.city = "";
        }
    }
);

// --- Ações do Formulário ---
function closeModal() {
    emit("close");
}

function submit() {
    form.transform((data) => ({
        ...data,
        birthdate: formatDate(data.birthdate),
        phone: phoneUtils.sanitizePhoneNumber(data.phone),
        cpf: phoneUtils.sanitizePhoneNumber(data.cpf),
    })).put(route("patients.update", props.patient.id), {
        preserveScroll: true,
        onSuccess: () => {
            const notification = {
                title: "Boa!!",
                message: "As informações do paciente foram atualizadas com sucesso.",
                type: "success",
            };
            
            emit("update-notification", notification);

            closeModal();
        },
        onError: () => {
            const notification = {
                title: "Eita...",
                message: "Ocorreu um erro ao atualizar as informações do paciente.",
                type: "error",
            };

            emit("update-notification", notification);
            form.clearErrors(); // Limpa os erros após exibir o toast
        },
    });
}
</script>

<template>
    <Modal
        :show="show"
        @close="closeModal"
        :closeable="!form.processing"
        maxWidth="xl"
    >
        <div
            class="bg-white dark:bg-dark-eval-1 rounded-lg shadow p-4 px-5 overflow-y-auto max-h-[700px] sm:max-h-full"
        >
            <header class="flex justify-between items-center">
                <div class="flex items-center gap-4">
                    <div class="p-3 rounded-xl bg-gray-200 dark:bg-dark-eval-2">
                        <ArchiveIcon
                            class="size-6 text-gray-600 dark:text-gray-300"
                        />
                    </div>
                    <div>
                        <h2
                            class="text-lg font-semibold text-gray-800 dark:text-gray-100"
                        >
                            Atualizar Informações
                        </h2>
                        <p class="text-sm text-gray-500 dark:text-gray-400">
                            Editando dados de
                            {{ (patient.name || "").split(" ")[0] }}
                        </p>
                    </div>
                </div>
                <Button
                    @click="closeModal"
                    :disabled="form.processing"
                    variant="secondary"
                    class="shadow-none"
                    :icon-only="true"
                >
                    <XIcon class="size-5 text-gray-600 dark:text-gray-400" />
                </Button>
            </header>

            <div
                class="border-t border-gray-200 dark:border-gray-600 my-4"
            ></div>

            <form @submit.prevent="submit">
                <div class="grid grid-cols-1 gap-4">
                    <div class="space-y-2">
                        <Label for="patient_name" value="Nome Completo" />
                        <Input
                            id="patient_name"
                            type="text"
                            class="w-full"
                            v-model="form.name"
                            required
                        />
                        <InputError class="mt-2" :message="form.errors.name" />
                    </div>

                    <div class="w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div class="space-y-2">
                            <Label
                                for="patient_birthdate"
                                value="Data de Nascimento"
                            />
                            <Input
                                id="patient_birthdate"
                                type="date"
                                class="w-full"
                                v-model="form.birthdate"
                                required
                            />
                            <InputError
                                class="mt-2"
                                :message="form.errors.birthdate"
                            />
                        </div>

                        <div class="space-y-2">
                            <Label for="cpf" value="CPF" />
                            <InputIconWrapper>
                                <template #icon>
                                    <IdentificationIcon
                                        aria-hidden="true"
                                        class="w-5 h-5 dark:text-gray-400"
                                    />
                                </template>
                                <Input
                                    withIcon
                                    class="w-full"
                                    v-model="form.cpf"
                                    v-mask="['###.###.###-##']"
                                    type="text"
                                    id="cpf"
                                    placeholder="000.000.000-00"
                                />
                            </InputIconWrapper>
                            <InputError
                                class="mt-2"
                                :message="form.errors.cpf"
                            />
                        </div>
                    </div>

                    <div class="space-y-2">
                        <Label for="patient_country" value="País" />
                        <Select
                            id="patient_country"
                            v-model="form.country"
                            class="w-full"
                        >
                            <option value="BR">Brasil</option>
                            <option value="ES">Espanha</option>
                            <option value="US">Estados Unidos</option>
                        </Select>
                        <InputError
                            class="mt-2"
                            :message="form.errors.country"
                        />
                    </div>

                    <!-- Componente de Estado e Cidade -->
                    <template v-if="form.country === 'BR'">
                        <SelectStateAndCity
                            v-model:state="form.state"
                            v-model:city="form.city"
                            :stateError="form.errors.state"
                            :cityError="form.errors.city"
                        />
                    </template>

                    <div class="space-y-2">
                        <Label for="patient_phone" value="Telefone" />
                        <InputIconWrapper>
                            <template #icon>
                                <component
                                    :is="currentFlagComponent"
                                    class="w-6 h-5 rounded-md"
                                />
                            </template>
                            <Input
                                id="patient_phone"
                                type="tel"
                                class="w-full pl-12"
                                v-model="form.phone"
                                v-mask="phoneMask"
                                :placeholder="
                                    Array.isArray(phoneMask)
                                        ? phoneMask[1]
                                        : phoneMask
                                "
                                required
                            />
                            <div
                                v-if="isFetchingDdd"
                                class="absolute inset-y-0 right-0 flex items-center pr-3"
                            >
                                <div
                                    class="animate-spin rounded-full h-4 w-4 border-2 border-gray-300 border-t-aura_blue-main"
                                ></div>
                            </div>
                        </InputIconWrapper>
                        <InputError
                            class="mt-2"
                            :message="
                                !isPhoneValid
                                    ? 'Número incompleto para o país.'
                                    : form.errors.phone
                            "
                        />
                    </div>

                    <div class="space-y-2">
                        <Label for="patient_email" value="Email (opcional)" />
                        <Input
                            id="patient_email"
                            type="email"
                            class="w-full"
                            v-model="form.email"
                            placeholder="email@exemplo.com"
                        />
                        <InputError class="mt-2" :message="form.errors.email" />
                    </div>
                </div>

                <div
                    class="border-t border-gray-200 dark:border-gray-600 mt-6 pt-4 flex items-center justify-end gap-3"
                >
                    <Button
                        type="button"
                        variant="secondary"
                        @click="closeModal"
                        :disabled="form.processing"
                        class="shadow-none"
                    >
                        Cancelar
                    </Button>
                    <Button
                        type="submit"
                        class="justify-center gap-2"
                        :disabled="form.processing || !isPhoneValid"
                    >
                        <img
                            v-show="form.processing"
                            src="/img/icon-loading-white.svg"
                            alt="Carregando"
                        />
                        <span>Salvar Alterações</span>
                    </Button>
                </div>
            </form>
        </div>
    </Modal>
</template>
