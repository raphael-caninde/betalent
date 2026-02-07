<script setup>
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import RedirectBackButton from "../Components/RedirectBackButton.vue";
import { ref, computed, watch } from "vue";
import { useForm } from "@inertiajs/vue3";
import { Money3Component } from "v-money3";

// Componentes de Formulário
import StepBar from "@/Components/FormComponentes/StepBar.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import Button from "@/Components/Button.vue";
import InputError from "@/Components/FormComponentes/InputError.vue";
import Select from "@/Components/FormComponentes/Select.vue";
import ToggleSwitch from "@/Components/FormComponentes/ToggleSwitch.vue";

// Ícones SVG de Bandeira
import BrazilFlagIcon from "@/Components/Icons/BrazilFlagIcon.vue";
import SpainFlagIcon from "@/Components/Icons/SpainFlagIcon.vue";
import UsaFlagIcon from "@/Components/Icons/UsaFlagIcon.vue";
import GlobeIcon from "@/Components/Icons/GlobeIcon.vue";
import { toast } from "vue3-toastify";

// --- GERENCIAMENTO DOS PASSOS ---
const currentStep = ref(1);
const totalSteps = 3;
const showValidationWarnings = ref(false);

// --- MAPEAMENTO DE CAMPOS PARA PASSOS ---
const fieldStepMap = {
    "patient_data.name": 1,
    "patient_data.birthdate": 1,
    "patient_data.country": 1,
    "patient_data.phone": 1,
    "patient_data.email": 1,
    "appointment_settings.weekday": 2,
    "appointment_settings.time": 2,
    "appointment_settings.recurrence": 2,
    "appointment_settings.send_reminder": 2,
    "appointment_settings.send_reminder_at": 2,
    "payment_settings.price": 3,
    "payment_settings.recurrence": 3,
    "payment_settings.recurrence_cycle": 3,
    "payment_settings.recurrence_duration": 3, // <-- ADICIONADO
    "payment_settings.send_billing": 3,
    "payment_settings.send_billing_at": 3,
};

// --- CONFIGURAÇÃO DAS MÁSCARAS E BANDEIRAS ---
const phoneMasks = {
    BR: ["+55 (##) ####-####", "+55 (##) #####-####"],
    ES: "+34 ### ### ###",
    US: "+1 (###) ###-####",
};
const countryFlags = {
    BR: BrazilFlagIcon,
    ES: SpainFlagIcon,
    US: UsaFlagIcon,
};

const moneyConfig = {
    masked: false,
    prefix: "R$ ",
    suffix: "",
    thousands: ".",
    decimal: ",",
    precision: 2,
    disableNegative: true,
    disabled: false,
    min: null,
    max: null,
    allowBlank: false,
};

// --- ESTADO DO FORMULÁRIO ---
const form = useForm({
    patient_data: {
        name: "",
        birthdate: "",
        country: "BR",
        phone: "",
        email: "",
    },
    appointment_settings: {
        weekday: "",
        time: "",
        recurrence: "weekly",
        send_reminder: true,
        send_reminder_at: "24h_before",
    },
    payment_settings: {
        recurrence: "per_appointment",
        recurrence_cycle: "monthly",
        recurrence_duration: null, // <-- ADICIONADO
        price: 0.0,
        send_billing: false,
        send_billing_at: "",
        billing_date: "",
    },
});

// --- LÓGICA REATIVA ---
const phoneMask = computed(() => phoneMasks[form.patient_data.country] || "");
const currentFlagComponent = computed(
    () => countryFlags[form.patient_data.country] || GlobeIcon
);

const isBirthdateComplete = computed(() => {
    return (
        form.patient_data.birthdate && form.patient_data.birthdate.length === 10
    );
});

watch(
    () => form.patient_data.country,
    (newCountry, oldCountry) => {
        if (newCountry !== oldCountry) form.patient_data.phone = "";
    }
);

// --- Helpers de telefone ---
function sanitizePhoneNumber(phone) {
    if (!phone) return "";
    return String(phone).replace(/\D+/g, "");
}

function expectedPhoneLengthsByCountry(country) {
    switch (country) {
        case "BR":
            return [12, 13];
        case "ES":
            return [11];
        case "US":
            return [11];
        default:
            return [10, 11, 12, 13];
    }
}

function isValidPhone(country, rawPhone) {
    const digits = sanitizePhoneNumber(rawPhone);
    return expectedPhoneLengthsByCountry(country).includes(digits.length);
}

const isPhoneValid = computed(() =>
    isValidPhone(form.patient_data.country, form.patient_data.phone)
);

// --- Validações por passo ---
const isStep1Valid = computed(() => {
    return (
        form.patient_data.name.trim() !== "" &&
        isBirthdateComplete.value &&
        form.patient_data.phone.trim() !== "" &&
        isPhoneValid.value
    );
});

const isStep2Valid = computed(() => {
    return (
        form.appointment_settings.weekday !== "" &&
        form.appointment_settings.time !== ""
    );
});

// <-- ALTERADO: Validação do passo 3 agora inclui a contagem de sessões
const isStep3Valid = computed(() => {
    if (form.payment_settings.recurrence === "package_of_appointments") {
        if (
            form.payment_settings.recurrence_cycle === "number_of_appointments"
        ) {
            return form.payment_settings.recurrence_duration > 0;
        }
        return !!form.payment_settings.recurrence_cycle;
    }
    return !!form.payment_settings.recurrence;
});

// --- Erros locais do Passo 1 (mostrados abaixo dos campos) ---
const step1FieldErrors = ref({
    "patient_data.name": "",
    "patient_data.birthdate": "",
    "patient_data.phone": "",
});

function clearStep1Errors() {
    step1FieldErrors.value["patient_data.name"] = "";
    step1FieldErrors.value["patient_data.birthdate"] = "";
    step1FieldErrors.value["patient_data.phone"] = "";
}

function validateStep1AndSetErrors() {
    clearStep1Errors();
    let ok = true;

    if (!form.patient_data.name || form.patient_data.name.trim() === "") {
        step1FieldErrors.value["patient_data.name"] =
            "Informe o nome completo.";
        ok = false;
    }

    if (!isBirthdateComplete.value) {
        step1FieldErrors.value["patient_data.birthdate"] =
            "Preencha a data de nascimento completa.";
        ok = false;
    }

    if (!form.patient_data.phone || form.patient_data.phone.trim() === "") {
        step1FieldErrors.value["patient_data.phone"] =
            "Informe o número de telefone.";
        ok = false;
    } else if (!isPhoneValid.value) {
        step1FieldErrors.value["patient_data.phone"] =
            "Número incompleto para o país selecionado.";
        ok = false;
    }

    return ok;
}

// Limpa o erro local do campo à medida que o usuário preenche
watch(
    () => form.patient_data.name,
    (v) => {
        if (v && v.trim() !== "")
            step1FieldErrors.value["patient_data.name"] = "";
    }
);

watch(
    () => form.patient_data.birthdate,
    (v) => {
        if (v && v.length === 10) {
            step1FieldErrors.value["patient_data.birthdate"] = "";
        }
    }
);

watch([() => form.patient_data.phone, () => form.patient_data.country], () => {
    if (
        form.patient_data.phone &&
        form.patient_data.phone.trim() !== "" &&
        isPhoneValid.value
    ) {
        step1FieldErrors.value["patient_data.phone"] = "";
    }
});

// Verifica se o passo atual é válido para poder avançar
const canProceedToNext = computed(() => {
    switch (currentStep.value) {
        case 1:
            return isStep1Valid.value;
        case 2:
            return isStep2Valid.value;
        case 3:
            return isStep3Valid.value;
        default:
            return false;
    }
});

// Navegação
const nextStep = () => {
    if (currentStep.value === 1) {
        const ok = validateStep1AndSetErrors();
        if (!ok) {
            showValidationWarnings.value = true;
            return;
        }
    }

    if (canProceedToNext.value) {
        currentStep.value++;
        showValidationWarnings.value = false;
    } else {
        showValidationWarnings.value = true;
    }
};

const prevStep = () => {
    if (currentStep.value > 1) {
        currentStep.value--;
        showValidationWarnings.value = false;
    }
};

// Submit
const submit = () => {
    if (!isStep1Valid.value || !isStep2Valid.value || !isStep3Valid.value) {
        showValidationWarnings.value = true;
        if (!isStep1Valid.value) {
            validateStep1AndSetErrors();
            currentStep.value = 1;
        } else if (!isStep2Valid.value) {
            currentStep.value = 2;
        } else if (!isStep3Valid.value) {
            currentStep.value = 3;
        }
        return;
    }

    form.patient_data.phone = sanitizePhoneNumber(form.patient_data.phone);

    form.post(route("patients.store"), {
        preserveScroll: true,
        onSuccess: (response) => {
            toast.success(response.props.flash.success, {
                position: "top-right",
                autoClose: 3000,
            });
        },
        onError: (errors) => {
            const firstErrorKey = Object.keys(errors)[0];
            if (firstErrorKey) {
                const errorStep = fieldStepMap[firstErrorKey];
                if (errorStep) {
                    currentStep.value = errorStep;
                }
            }
        },
    });
};

// --- NORMALIZAÇÕES AUTOMÁTICAS ---
watch(
    () => form.payment_settings.recurrence,
    (newRecurrence) => {
        switch (newRecurrence) {
            case "monthly_fee":
                form.payment_settings.recurrence_cycle = "monthly";
                break;
            case "package_of_appointments":
                form.payment_settings.recurrence_cycle = "monthly";
                break;
            case "per_appointment":
                form.payment_settings.recurrence_cycle = null;
                break;
        }
    }
);

// <-- ADICIONADO: Watch para limpar a contagem de sessões
watch(
    () => form.payment_settings.recurrence_cycle,
    (newCycle) => {
        if (newCycle !== "number_of_appointments") {
            form.payment_settings.recurrence_duration = null;
        }
    }
);

watch(
    () => form.appointment_settings.send_reminder,
    (enabled) => {
        if (!enabled) {
            form.appointment_settings.send_reminder_at = null;
        } else if (!form.appointment_settings.send_reminder_at) {
            form.appointment_settings.send_reminder_at = "24h_before";
        }
    }
);

watch(
    () => form.payment_settings.price,
    (newPrice) => {
        if (!newPrice || newPrice === 0) {
            form.payment_settings.send_billing = false;
            form.payment_settings.send_billing_at = "";
        }
    }
);

watch(
    () => form.payment_settings.send_billing,
    (enabled) => {
        if (!enabled) {
            form.payment_settings.send_billing_at = "";
        } else if (!form.payment_settings.send_billing_at) {
            switch (form.payment_settings.recurrence) {
                case "monthly_fee":
                    form.payment_settings.send_billing_at =
                        "begin_of_next_month";
                    break;
                case "package_of_appointments":
                    form.payment_settings.send_billing_at =
                        form.payment_settings.recurrence_cycle === "monthly"
                            ? "begin_of_current_month"
                            : "with_last_appointment";
                    break;
                case "per_appointment":
                    if (form.appointment_settings.send_reminder) {
                        form.payment_settings.send_billing_at =
                            "with_appointment";
                    } else {
                        form.payment_settings.send_billing_at =
                            "24h_before_appointment";
                    }
                    break;
            }
        }
    }
);

const isBillingDisabled = computed(() => {
    return !form.payment_settings.price || form.payment_settings.price === 0;
});

function toggleBilling() {
    if (!isBillingDisabled.value) {
        form.payment_settings.send_billing =
            !form.payment_settings.send_billing;
    }
}

const billingTimeOptions = computed(() => {
    const appointmentPreferences = form.appointment_settings || {};
    let options = [];

    switch (form.payment_settings.recurrence) {
        case "monthly_fee":
            options = [
                {
                    value: "begin_of_current_month",
                    label: `Início do mês (dia 05)`,
                },
                {
                    value: "mid_of_current_month",
                    label: `Meio do mês (dia 15)`,
                },
                {
                    value: "end_of_current_month",
                    label: `Final do mês (dia 25)`,
                },
                {
                    value: "begin_of_next_month",
                    label: `Início do mês seguinte (dia 05)`,
                },
            ];
            break;
        case "package_of_appointments":
            if (form.payment_settings.recurrence_cycle === "monthly") {
                options = [
                    {
                        value: "begin_of_current_month",
                        label: `Início do mês (dia 05)`,
                    },
                    {
                        value: "mid_of_current_month",
                        label: `Meio do mês (dia 15)`,
                    },
                    {
                        value: "end_of_current_month",
                        label: `Final do mês (dia 25)`,
                    },
                    {
                        value: "begin_of_next_month",
                        label: `Início do mês seguinte (dia 05)`,
                    },
                    {
                        value: "choose_a_date",
                        label: `Escolha uma data`,
                    },
                ];
            } else if (
                form.payment_settings.recurrence_cycle ===
                "number_of_appointments"
            ) {
                options = [
                    {
                        value: "with_last_appointment",
                        label: `Logo após a ${
                            form.payment_settings.recurrence_duration + "ª"
                        } sessão`,
                    },
                    {
                        value: "choose_a_date",
                        label: `Escolha uma data`,
                    },
                ];
            }
            break;
        case "per_appointment":
            if (appointmentPreferences.send_reminder) {
                options.push(
                    {
                        value: "with_appointment",
                        label: "Junto com a confirmação de presença",
                    },
                    {
                        value: "ten_minutes_after_appointment",
                        label: "10 minutos após a sessão",
                    }
                );
            } else {
                options.push(
                    {
                        value: "24h_before_appointment",
                        label: "24h antes da sessão",
                    },
                    {
                        value: "right_after_appointment_ends",
                        label: "Assim que a sessão terminar",
                    }
                );
            }

            break;
    }

    return options;
});
</script>

<template>
    <AuthenticatedLayout title="Cadastrar Paciente">
        <template #header>
            <div
                class="max-w-2xl mx-auto gap-4 flex flex-row items-center justify-between space-y-2"
            >
                <RedirectBackButton :route="route('patients.index')" />
            </div>
        </template>

        <div class="max-w-2xl mx-auto space-y-4 mt-4">
            <div class="w-full flex flex-row justify-between">
                <StepBar
                    v-model="currentStep"
                    :labels="[
                        'Dados Pessoais',
                        'Sobre as sessões',
                        'Sobre o pagamento',
                    ]"
                    color="aura"
                    :clickable="false"
                />
            </div>

            <form
                @submit.prevent="submit"
                class="p-6 bg-white dark:bg-dark-eval-1 rounded-xl shadow-md space-y-6"
            >
                <div v-if="currentStep === 1">
                    <h3
                        class="text-lg font-medium leading-6 text-gray-900 dark:text-white mb-4"
                    >
                        Um pouquinho sobre
                        <strong class="text-aura_blue-main">{{
                            form.patient_data.name.split(" ")[0] != ""
                                ? form.patient_data.name.split(" ")[0]
                                : "_____"
                        }}</strong>
                    </h3>
                    <div class="grid grid-cols-1 gap-5">
                        <div class="space-y-1">
                            <Label for="patient_name">Nome</Label>
                            <Input
                                id="patient_name"
                                shadow="none"
                                type="text"
                                class="w-full"
                                v-model="form.patient_data.name"
                                :class="{
                                    'border-red-300 dark:border-red-600':
                                        (!form.patient_data.name &&
                                            showValidationWarnings) ||
                                        step1FieldErrors['patient_data.name'],
                                }"
                                required
                            />
                            <InputError
                                class="mt-2"
                                :message="
                                    step1FieldErrors['patient_data.name'] ||
                                    form.errors['patient_data.name']
                                "
                            />
                        </div>
                        <div class="space-y-1">
                            <Label for="patient_birthdate"
                                >Data de Nascimento</Label
                            >
                            <Input
                                id="patient_birthdate"
                                shadow="none"
                                type="text"
                                v-mask="'##/##/####'"
                                placeholder="dd/mm/aaaa"
                                class="w-full"
                                v-model="form.patient_data.birthdate"
                                :class="{
                                    'border-red-300 dark:border-red-600':
                                        (!isBirthdateComplete &&
                                            showValidationWarnings) ||
                                        step1FieldErrors[
                                            'patient_data.birthdate'
                                        ],
                                }"
                                required
                            />
                            <InputError
                                class="mt-2"
                                :message="
                                    step1FieldErrors[
                                        'patient_data.birthdate'
                                    ] || form.errors['patient_data.birthdate']
                                "
                            />
                        </div>
                        <div class="space-y-1">
                            <Label for="patient_country">País</Label>
                            <Select
                                id="patient_country"
                                v-model="form.patient_data.country"
                                class="w-full py-3"
                            >
                                <option value="BR">Brasil</option>
                                <option value="ES">Espanha</option>
                                <option value="US">Estados Unidos</option>
                            </Select>
                        </div>
                        <div class="space-y-1">
                            <Label for="patient_phone">Telefone</Label>
                            <div class="relative">
                                <div
                                    class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none"
                                >
                                    <component
                                        :is="currentFlagComponent"
                                        class="w-6 h-5 rounded-md"
                                    />
                                </div>
                                <Input
                                    id="patient_phone"
                                    shadow="none"
                                    type="tel"
                                    class="w-full pl-12"
                                    v-model="form.patient_data.phone"
                                    v-mask="phoneMask"
                                    :placeholder="
                                        Array.isArray(phoneMask)
                                            ? phoneMask[1]
                                            : phoneMask
                                    "
                                    :class="{
                                        'border-red-300 dark:border-red-600':
                                            (!isPhoneValid &&
                                                showValidationWarnings) ||
                                            (!form.patient_data.phone &&
                                                showValidationWarnings) ||
                                            step1FieldErrors[
                                                'patient_data.phone'
                                            ],
                                    }"
                                    required
                                />
                            </div>
                            <InputError
                                class="mt-2"
                                :message="
                                    step1FieldErrors['patient_data.phone'] ||
                                    (!isPhoneValid && showValidationWarnings
                                        ? 'Número incompleto para o país selecionado.'
                                        : form.errors['patient_data.phone'])
                                "
                            />
                        </div>
                        <div class="space-y-1">
                            <Label for="patient_email">Email (opcional)</Label>
                            <Input
                                id="patient_email"
                                shadow="none"
                                type="email"
                                class="w-full"
                                v-model="form.patient_data.email"
                                placeholder="email@exemplo.com"
                            />
                            <InputError
                                class="mt-2"
                                :message="form.errors['patient_data.email']"
                            />
                        </div>
                    </div>
                </div>

                <div v-if="currentStep === 2">
                    <h3
                        class="text-lg font-medium leading-6 text-gray-900 dark:text-white mb-4"
                    >
                        Sobre os agendamentos de
                        {{ form.patient_data.name.split(" ")[0] }}...
                    </h3>
                    <div class="w-full grid grid-cols-1 gap-5">
                        <div
                            class="w-full flex flex-row items-center justify-between gap-4"
                        >
                            <div class="w-full space-y-1">
                                <Label for="weekday">Dia da Semana</Label>
                                <Select
                                    id="weekday"
                                    v-model="form.appointment_settings.weekday"
                                    class="w-full"
                                    :class="{
                                        'border-red-300 dark:border-red-600':
                                            !form.appointment_settings
                                                .weekday &&
                                            showValidationWarnings,
                                    }"
                                    required
                                >
                                    <option value="monday">
                                        Segunda-feira
                                    </option>
                                    <option value="tuesday">Terça-feira</option>
                                    <option value="wednesday">
                                        Quarta-feira
                                    </option>
                                    <option value="thursday">
                                        Quinta-feira
                                    </option>
                                    <option value="friday">Sexta-feira</option>
                                    <option value="saturday">Sábado</option>
                                </Select>
                                <InputError
                                    class="mt-2"
                                    :message="
                                        form.errors[
                                            'appointment_settings.weekday'
                                        ]
                                    "
                                />
                            </div>
                            <div class="w-auto space-y-1">
                                <Label for="time">Horário</Label>
                                <Input
                                    shadow="none"
                                    id="time"
                                    type="time"
                                    v-model="form.appointment_settings.time"
                                    :class="{
                                        'border-red-300 dark:border-red-600':
                                            !form.appointment_settings.time &&
                                            showValidationWarnings,
                                    }"
                                    required
                                />
                                <InputError
                                    class="mt-2"
                                    :message="
                                        form.errors['appointment_settings.time']
                                    "
                                />
                            </div>
                        </div>
                        <div class="space-y-1">
                            <Label for="recurrence">À cada quanto tempo?</Label>
                            <Select
                                id="recurrence"
                                v-model="form.appointment_settings.recurrence"
                                class="w-full py-3"
                                required
                            >
                                <option value="weekly">Toda semana</option>
                                <option value="biweekly">À cada 15 dias</option>
                                <option value="monthly">1x por mês</option>
                                <option value="custom">Personalizado</option>
                            </Select>
                        </div>
                        <div class="space-y-1">
                            <div
                                class="w-full flex items-center justify-start space-x-3"
                            >
                                <ToggleSwitch
                                    v-model="
                                        form.appointment_settings.send_reminder
                                    "
                                    id="send_reminder"
                                />
                                <Label
                                    for="send_reminder"
                                    @click="
                                        form.appointment_settings.send_reminder =
                                            !form.appointment_settings
                                                .send_reminder
                                    "
                                    class="cursor-pointer"
                                >
                                    Enviar confirmação de presença
                                </Label>
                            </div>
                        </div>
                        <div
                            v-if="
                                form.appointment_settings.send_reminder == true
                            "
                            class="space-y-1"
                        >
                            <Label for="send_reminder_at"
                                >Gostaria de enviar quando?</Label
                            >
                            <Select
                                id="send_reminder_at"
                                v-model="
                                    form.appointment_settings.send_reminder_at
                                "
                                class="w-full py-3"
                                required
                            >
                                <option value="36h_before">
                                    36h antes da sessão
                                </option>
                                <option value="24h_before">
                                    24h antes da sessão
                                </option>
                                <option value="12h_before">
                                    12h antes da sessão
                                </option>
                                <option value="1h_before">
                                    1h antes da sessão
                                </option>
                                <option value="30m_before">
                                    30min antes da sessão
                                </option>
                            </Select>
                        </div>
                    </div>
                </div>

                <div v-if="currentStep === 3">
                    <h3
                        class="text-lg font-medium leading-6 text-gray-900 dark:text-white mb-4"
                    >
                        Sobre o acordo financeiro com
                        {{ form.patient_data.name.split(" ")[0] }}
                    </h3>
                    <div class="w-full grid grid-cols-1 gap-5">
                        <div class="space-y-1">
                            <Label>Frequência do pagamento</Label>
                            <Select
                                id="payment_recurrence"
                                v-model="form.payment_settings.recurrence"
                                class="w-full"
                                required
                            >
                                <option value="per_appointment">
                                    Por sessão
                                </option>
                                <option value="package_of_appointments">
                                    Por pacote
                                </option>
                                <option value="monthly_fee">
                                    Mensalidade Fixa
                                </option>
                            </Select>
                        </div>

                        <div
                            v-if="
                                form.payment_settings.recurrence ===
                                'package_of_appointments'
                            "
                            class="space-y-1"
                        >
                            <Label for="recurrence_cycle"
                                >Ciclo do pacote</Label
                            >
                            <Select
                                id="recurrence_cycle"
                                v-model="form.payment_settings.recurrence_cycle"
                                class="w-full"
                                required
                            >
                                <option value="monthly">Mensal</option>
                                <option value="number_of_appointments">
                                    A cada X sessões
                                </option>
                            </Select>
                        </div>

                        <div
                            v-if="
                                form.payment_settings.recurrence_cycle ===
                                'number_of_appointments'
                            "
                            class="space-y-1"
                        >
                            <Label for="recurrence_duration"
                                >Quantas sessões?</Label
                            >
                            <Input
                                id="recurrence_duration"
                                type="number"
                                class="w-full"
                                v-model="
                                    form.payment_settings.recurrence_duration
                                "
                                placeholder="Ex: 4"
                                min="2"
                            />
                            <InputError
                                class="mt-2"
                                :message="
                                    form.errors[
                                        'payment_settings.recurrence_duration'
                                    ]
                                "
                            />
                        </div>

                        <div class="space-y-1">
                            <Label for="price">
                                {{
                                    form.payment_settings.recurrence ==
                                        "per_appointment" ||
                                    form.payment_settings.recurrence ==
                                        "package_of_appointments"
                                        ? "Valor por Sessão"
                                        : "Valor da mensalidade"
                                }}
                            </Label>
                            <Money3Component
                                v-model.number="form.payment_settings.price"
                                v-bind="moneyConfig"
                                id="price"
                                class="w-full rounded-lg focus:border-gray-300 focus:ring focus:ring-indigo-500 focus:ring-offset-1 focus:ring-offset-white py-3 border-gray-300 text-sm dark:border-gray-700 dark:bg-dark-eval-1 dark:placeholder-gray-400 dark:text-white dark:focus:ring-offset-dark-eval-1"
                                :class="{
                                    'border-red-300 dark:border-red-400':
                                        !isStep3Valid && showValidationWarnings,
                                }"
                            />
                            <InputError
                                class="mt-2"
                                :message="form.errors['payment_settings.price']"
                            />
                        </div>

                        <div class="space-y-1">
                            <div
                                class="w-full flex items-center justify-start space-x-3"
                            >
                                <ToggleSwitch
                                    v-model="form.payment_settings.send_billing"
                                    id="send_billing"
                                    :disabled="isBillingDisabled"
                                    :class="{
                                        'cursor-not-allowed': isBillingDisabled,
                                        'cursor-pointer': !isBillingDisabled,
                                    }"
                                />
                                <Label
                                    for="send_billing"
                                    @click="toggleBilling"
                                    :class="{
                                        'opacity-50 cursor-not-allowed':
                                            isBillingDisabled,
                                        'cursor-pointer': !isBillingDisabled,
                                    }"
                                >
                                    Enviar cobranças automaticamente
                                </Label>
                            </div>
                            <p
                                v-if="isBillingDisabled"
                                class="text-xs text-gray-500"
                            >
                                Defina um valor maior que zero para ativar as
                                cobranças automáticas.
                            </p>
                        </div>
                        <div
                            v-if="form.payment_settings.send_billing == true"
                            class="space-y-1"
                        >
                            <Label for="send_billing_at"
                                >Gostaria de enviar quando?</Label
                            >
                            <Select
                                id="send_billing_at"
                                v-model="form.payment_settings.send_billing_at"
                                class="w-full py-3"
                                required
                            >
                                <option
                                    v-for="option in billingTimeOptions"
                                    :key="option.value"
                                    :value="option.value"
                                >
                                    {{ option.label }}
                                </option>
                            </Select>
                        </div>

                        <div
                            v-if="
                                form.payment_settings.send_billing_at ===
                                'choose_a_date'
                            "
                            class="space-y-2"
                        >
                            <Label for="billing_date_day" class="form-label"
                                >Selecione um dia</Label
                            >
                            <Select
                                id="billing_date_day"
                                v-model="form.payment_settings.billing_date"
                                class="w-full py-3"
                                required
                            >
                                <option
                                    v-for="day in 31"
                                    :key="day"
                                    :value="day"
                                >
                                    {{ String(day).padStart(2, "0") }}
                                </option>
                            </Select>
                            <InputError
                                :message="
                                    form.errors['payment_settings.billing_date']
                                "
                                class="mt-1"
                            />
                        </div>
                    </div>
                </div>

                <div>
                    <div
                        class="flex"
                        :class="{
                            'justify-between': currentStep > 1,
                            'justify-end': currentStep === 1,
                        }"
                    >
                        <Button
                            v-if="currentStep > 1"
                            @click="prevStep"
                            type="button"
                            variant="secondary"
                            class="shadow-none"
                        >
                            Anterior
                        </Button>
                        <Button
                            v-if="currentStep < totalSteps"
                            @click="nextStep"
                            type="button"
                            variant="primary"
                            class="ml-auto"
                        >
                            Próximo
                        </Button>
                        <Button
                            v-if="currentStep === totalSteps"
                            @click.prevent="submit"
                            type="submit"
                            :disabled="form.processing || !canProceedToNext"
                            :class="[
                                'ml-auto',
                                {
                                    'opacity-50 cursor-not-allowed':
                                        !canProceedToNext,
                                },
                            ]"
                            variant="primary"
                        >
                            Finalizar Cadastro
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    </AuthenticatedLayout>
</template>
