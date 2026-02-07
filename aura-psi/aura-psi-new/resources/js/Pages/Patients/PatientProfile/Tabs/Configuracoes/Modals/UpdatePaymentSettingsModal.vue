<script setup>
import { computed, watch, watchEffect } from "vue";
import { useForm } from "@inertiajs/vue3";
import Modal from "@/Components/Modal.vue";
import Button from "@/Components/Button.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import Input from "@/Components/FormComponentes/Input.vue"; // <-- Importe o Input
import InputError from "@/Components/FormComponentes/InputError.vue";
import Select from "@/Components/FormComponentes/Select.vue";
import ToggleSwitch from "@/Components/FormComponentes/ToggleSwitch.vue";
import { Money3Component } from "v-money3";
import { CogIcon, XIcon } from "@heroicons/vue/outline";
import { useNotifications } from "@/utils/notifications";
import NotificationCard from "@/Components/NotificationCard.vue";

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
    paymentSettings: {
        type: Object,
        default: () => ({}),
    },
    appointmentSettings: {
        type: Object,
        default: () => ({}),
    },
});

const emit = defineEmits(["close", "payment-notification"]);

// --- LÓGICA DO FORMULÁRIO ---
const form = useForm({
    price: 0.0,
    recurrence: "",
    recurrence_cycle: null, // <-- ADICIONADO
    recurrence_duration: null, // <-- ADICIONADO
    send_billing: true,
    send_billing_at: "",
    billing_date: "",
});

// Configuração para o componente de máscara monetária
const moneyConfig = {
    prefix: "R$ ",
    thousands: ".",
    decimal: ",",
    precision: 2,
};

watchEffect(() => {
    if (props.show) {
        const preferences = props.paymentSettings?.preferences || {};

        form.defaults({
            price: preferences.price || 0.0,
            recurrence: preferences.recurrence || "per_appointment",
            recurrence_cycle: preferences.recurrence_cycle || null, // <-- ADICIONADO
            recurrence_duration: preferences.recurrence_duration || null, // <-- ADICIONADO
            send_billing:
                preferences.send_billing === undefined
                    ? true
                    : preferences.send_billing,
            send_billing_at: preferences.send_billing_at || "",
        });

        form.reset();
    }
});

// Rótulo dinâmico para o campo de preço
const priceLabel = computed(() => {
    return form.recurrence !== "monthly_fee"
        ? "Valor por Sessão"
        : "Valor da Mensalidade";
});

const isBillingToggleDisabled = computed(() => !form.price || form.price === 0);

watch(
    () => form.price,
    (newPrice) => {
        if (!newPrice || newPrice === 0) {
            form.send_billing = false;
        }
    }
);

// <-- ADICIONADO: Watchers para limpar os campos condicionais
watch(
    () => form.recurrence,
    (newRecurrence) => {
        switch (newRecurrence) {
            case "monthly_fee":
                form.recurrence_cycle = "monthly";
                form.recurrence_duration = null;
                break;
            case "package_of_appointments":
                form.recurrence_cycle = "monthly";
                break;
            case "per_appointment":
                form.recurrence_cycle = null;
                form.recurrence_duration = null;
                break;
        }
    }
);

// O recurrence_duration está sendo usado apenas para quando o ciclo for number_of_appointments
watch(
    () => form.recurrence_cycle,
    (newCycle) => {
        if (newCycle !== "number_of_appointments") {
            form.recurrence_duration = null;
        }
    }
);

watch(
    () => form.recurrence_duration,
    (newDuration) => {
        if (newDuration !== null && newDuration !== undefined) {
            form.send_billing_at = "with_last_appointment";
        }
    }
);

watch(
    () => form.send_billing,
    (enabled) => {
        if (!enabled) {
            form.send_billing_at = "";
        } else if (!form.send_billing_at) {
            switch (form.recurrence) {
                case "monthly_fee":
                    form.send_billing_at = "begin_of_current_month";
                    break;
                case "package_of_appointments":
                    form.send_billing_at =
                        form.recurrence_cycle === "monthly"
                            ? "begin_of_current_month"
                            : "with_last_appointment";

                    break;
                case "per_appointment":
                    form.send_billing_at = "with_appointment";
                    break;
            }
        }
    }
);

// Opções condicionais para o momento da cobrança
const billingTimeOptions = computed(() => {
    const appointmentPreferences = props.appointmentSettings?.preferences || {};
    let options = [];

    if (
        appointmentPreferences.send_reminder &&
        form.recurrence === "per_appointment"
    ) {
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

        return options;
    }

    if (
        !appointmentPreferences.send_reminder &&
        form.recurrence === "per_appointment"
    ) {
        options.push(
            { value: "24h_before_appointment", label: "24h antes da sessão" },
            {
                value: "right_after_appointment_ends",
                label: "Assim que a sessão terminar",
            }
        );

        return options;
    }

    if (
        (form.recurrence === "package_of_appointments" &&
            form.recurrence_cycle === "monthly") ||
        form.recurrence === "monthly_fee"
    ) {
        options.push(
            {
                value: "begin_of_current_month",
                label: `Início do mês (dia 05)`,
            },
            { value: "mid_of_current_month", label: `Meio do mês (dia 15)` },
            { value: "end_of_current_month", label: `Final do mês (dia 25)` },
            {
                value: "begin_of_next_month",
                label: `Início do mês seguinte (dia 05)`,
            },
            {
                value: "choose_a_date",
                label: `Escolha uma data`,
            }
        );

        return options;
    }

    if (
        form.recurrence === "package_of_appointments" &&
        form.recurrence_cycle === "number_of_appointments"
    ) {
        let last_appointment = form.recurrence_duration;
        let optionLabel = "";

        if (last_appointment === null || last_appointment === undefined) {
            optionLabel = "Logo após a última sessão";
        } else {
            optionLabel = `Logo após a ${last_appointment + "ª"} sessão`;
        }

        options.push(
            { value: "with_last_appointment", label: optionLabel },
            {
                value: "choose_a_date",
                label: `Escolha uma data`,
            }
        );
    }

    return options;
});

watch(
    () => form.recurrence,
    (newValue) => {
        if (form.send_billing) {
            switch (newValue) {
                case "monthly_fee":
                    form.send_billing_at = "begin_of_current_month";
                    break;
                case "package_of_appointments":
                    // form.payment_settings.send_billing_at = 'with_last_appointment';
                    form.send_billing_at =
                        form.recurrence_cycle === "monthly"
                            ? "begin_of_current_month"
                            : "with_last_appointment";
                    break;
                case "per_appointment":
                    form.send_billing_at = "with_appointment";
                    break;
            }
        } else {
            form.send_billing_at = "";
        }
    }
);

const submit = () => {
    form.patch(route("patients.settings.payments.update", props.patient.id), {
        preserveScroll: true,
        onSuccess: () => {
            const notification = {
                title: "Edições salvas!",
                message: `Configurações de pagamento de ${
                    props.patient.name.split(" ")[0]
                } foram atualizadas com sucesso.`,
                type: "success",
            };

            emit("payment-notification", notification);
            closeModal();
        },
        onError: (response) => {
            const notification = {
                title: "Erro ao salvar edições!",
                message: `Ocorreu um erro ao salvar as edições. Por favor, tente novamente.`,
                type: "error",
            };

            emit("payment-notification", notification);
        },
    });
};

const closeModal = () => {
    emit("close");
};
</script>

<template>
    <Modal :show="show" @close="closeModal" maxWidth="xl">
        <div class="p-6">
            <header class="flex justify-between items-center">
                <div class="flex items-center gap-4">
                    <div class="p-3 rounded-xl bg-gray-200 dark:bg-dark-eval-2">
                        <CogIcon
                            class="size-6 text-gray-600 dark:text-gray-300"
                        />
                    </div>
                    <div>
                        <h2
                            class="text-lg font-semibold text-gray-800 dark:text-gray-100"
                        >
                            Editar Configurações
                        </h2>
                        <p
                            class="mt-1 text-sm text-gray-600 dark:text-gray-400"
                        >
                            Defina os valores e a forma de cobrança para
                            {{ patient.name }}.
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

            <form @submit.prevent="submit" class="mt-6">
                <div class="grid grid-cols-1 gap-5">
                    <div class="space-y-2">
                        <Label>Frequência do pagamento</Label>
                        <Select
                            id="recurrence"
                            v-model="form.recurrence"
                            class="w-full py-3"
                            required
                        >
                            <option value="per_appointment">Por sessão</option>
                            <option value="package_of_appointments">
                                Por pacote
                            </option>
                            <option value="monthly_fee">
                                Mensalidade fixa
                            </option>
                        </Select>
                        <InputError
                            class="mt-2"
                            :message="form.errors.recurrence"
                        />
                    </div>

                    <div
                        v-if="form.recurrence === 'package_of_appointments'"
                        class="space-y-2"
                    >
                        <Label for="recurrence_cycle">Ciclo do pacote</Label>
                        <Select
                            id="recurrence_cycle"
                            v-model="form.recurrence_cycle"
                            class="w-full py-3"
                        >
                            <option value="monthly">Mensal</option>
                            <option value="number_of_appointments">
                                A cada X sessões
                            </option>
                        </Select>
                        <InputError
                            class="mt-2"
                            :message="form.errors.recurrence_cycle"
                        />
                    </div>

                    <div
                        v-if="
                            form.recurrence_cycle === 'number_of_appointments'
                        "
                        class="space-y-2"
                    >
                        <Label for="recurrence_duration"
                            >Quantas sessões?</Label
                        >
                        <Input
                            id="recurrence_duration"
                            type="number"
                            class="w-full"
                            v-model="form.recurrence_duration"
                            placeholder="Ex: 4"
                            min="2"
                        />
                        <InputError
                            class="mt-2"
                            :message="form.errors.recurrence_duration"
                        />
                    </div>
                    <div class="space-y-2">
                        <Label for="price">{{ priceLabel }}</Label>
                        <Money3Component
                            v-model.number="form.price"
                            v-bind="moneyConfig"
                            id="price"
                            class="w-full rounded-lg focus:border-gray-300 focus:ring focus:ring-indigo-500 focus:ring-offset-1 focus:ring-offset-white py-3 border-gray-300 text-sm dark:border-gray-700 dark:bg-dark-eval-1 dark:placeholder-gray-400 dark:text-white dark:focus:ring-offset-dark-eval-1"
                        />
                        <InputError class="mt-2" :message="form.errors.price" />
                    </div>

                    <div class="space-y-2">
                        <div
                            class="w-full flex items-center justify-start space-x-3"
                            :class="{ 'opacity-50': isBillingToggleDisabled }"
                        >
                            <ToggleSwitch
                                v-model="form.send_billing"
                                id="send_billing"
                                :disabled="isBillingToggleDisabled"
                            />
                            <Label
                                for="send_billing"
                                @click="
                                    !isBillingToggleDisabled &&
                                        (form.send_billing = !form.send_billing)
                                "
                                :class="{
                                    'cursor-pointer': !isBillingToggleDisabled,
                                    'cursor-not-allowed':
                                        isBillingToggleDisabled,
                                }"
                            >
                                Enviar cobranças automaticamente
                            </Label>
                        </div>
                        <p
                            v-if="isBillingToggleDisabled"
                            class="text-xs text-gray-500 dark:text-gray-400"
                        >
                            É necessário definir um valor para a sessão para
                            ativar cobranças automáticas.
                        </p>
                    </div>

                    <div
                        v-if="form.send_billing && !isBillingToggleDisabled"
                        class="space-y-2"
                    >
                        <Label for="send_billing_at"
                            >Gostaria de enviar quando?</Label
                        >
                        <Select
                            id="send_billing_at"
                            v-model="form.send_billing_at"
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
                        <InputError
                            class="mt-2"
                            :message="form.errors.send_billing_at"
                        />
                    </div>

                    <div
                        v-if="form.send_billing_at === 'choose_a_date'"
                        class="space-y-2"
                    >
                        <Label for="billing_date_day" class="form-label"
                            >Selecione um dia</Label
                        >
                        <Select
                            id="billing_date_day"
                            v-model="form.billing_date"
                            class="w-full py-3"
                            required
                        >
                            <option v-for="day in 31" :key="day" :value="day">
                                {{ String(day).padStart(2, "0") }}
                            </option>
                        </Select>
                        <InputError
                            :message="form.errors.billing_date"
                            class="mt-1"
                        />
                    </div>
                </div>

                <div class="flex justify-end gap-3 pt-8">
                    <Button
                        type="button"
                        variant="secondary"
                        class="shadow-none"
                        @click="closeModal"
                    >
                        Cancelar
                    </Button>
                    <Button
                        :class="{ 'opacity-25': form.processing }"
                        :disabled="form.processing"
                        type="submit"
                    >
                        Salvar Alterações
                    </Button>
                </div>
            </form>
        </div>
    </Modal>
</template>
