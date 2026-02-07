<script setup>
// =========================================
// Imports
// =========================================
// Core Vue & Inertia
import { ref, watch, computed, onBeforeUnmount } from "vue";
import { router, useForm, usePage } from '@inertiajs/vue3';

// Components
import AuthenticatedLayout from '@/Layouts/Authenticated.vue';
import Button from '@/Components/Button.vue';
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import InputError from "@/Components/FormComponentes/InputError.vue";
import Label from "@/Components/FormComponentes/Label.vue";
import Modal from "@/Components/Modal.vue";
import Input from "@/Components/FormComponentes/Input.vue";
import InputIconWrapper from "@/Components/FormComponentes/InputIconWrapper.vue";

// Icons
import {
    PlusCircleIcon,
    MinusCircleIcon,
    CheckIcon,
    RefreshIcon,
    PencilIcon,
    XIcon
} from "@heroicons/vue/outline";

// Composables
import { showModal } from '@/Composables/modal.js';
import { create } from "@/Composables/inertiaCrud";
import { formatDate, getDayName } from "@/Composables/AuraUtils";

// =========================================
// State & Props
// =========================================
const page = usePage();
const user = computed(() => page.props.auth.user);

// Props
const props = defineProps({
    patients: {
        type: Array,
        default: [],
    },
});

// UI State
const showAddPatientModal = ref(false);
const showGoogleCalendarSyncModal = ref(false);

// =========================================
// Appointments Configuration
// =========================================
const appointment_time_ref = ref({
    start: '15:00',
    end: '16:00'
});

const appointments = ref([{
    date: '',
    start_time: appointment_time_ref.value.start,
    end_time: appointment_time_ref.value.end,
    automatic_reminder_datetime: '',
    finance_reminder_datetime: '',
    charge_followup_datetime: '',
    charge_due_date: '',
    meet: false,
    observation: '',
}]);

// Form initialization
const form = useForm({
    create_manually: true,
    patient_id: null,
    appointment_type: 'individual',
    appointments: appointments.value,
    session_price: user.value.value,
    recurrence: 'weekly',
    automatic_reminder: true,
    automatic_reminder_datetime: '',
    sync_with_finance: false,
    automatic_billing: false,
    billing_type: '',
    billing_at: '',
    meet_conference: false,
    default_start_time: appointment_time_ref.value.start,
    default_end_time: appointment_time_ref.value.end,
    google_calendar_sync_enabled: (user.value.google_calendar_access_token == null) ? false : true,
    package_price: null,
    package_charge_date: null,
    package_charge_followup_date: null,
    package_charge_due_date: null,
});

// Money field configuration
const config = {
    masked: false,
    prefix: '',
    suffix: '',
    thousands: ',',
    decimal: '.',
    precision: 2,
    disableNegative: false,
    disabled: false,
    min: null,
    max: null,
    allowBlank: false,
    minimumNumberOfCharacters: 0,
    shouldRound: true,
    focusOnRight: false,
}

const selectedPatient = ref(null);

watch(() => form.patient_id, (newVal) => {
    selectedPatient.value = props.patients.find(patient => patient.id == newVal);

    if(selectedPatient.value) {
        form.session_price = selectedPatient.value.settings.value;
        form.recurrence = selectedPatient.value.settings.recurrence;

        appointments.value = [{
            date: '',
            start_time: selectedPatient.value.settings.appointment_start,
            end_time: selectedPatient.value.settings.appointment_end,
            automatic_reminder_datetime: '',
            finance_reminder_datetime: '',
            charge_due_date: '',
            meet: false,
            observation: '',
        }];

        form.appointments = appointments.value;
    }
});

// =========================================
// Date Utility Functions
// =========================================
const subtractOneHour = (timeStr) => {
    const [hours, minutes] = timeStr.split(':');
    let date = new Date();
    date.setHours(parseInt(hours) - 1);
    date.setMinutes(parseInt(minutes));
    return date.toTimeString().split(' ')[0].slice(0, 5);
};

const subtractOneDay = (dateStr) => {
    const date = new Date(dateStr);
    date.setDate(date.getDate() - 1);
    return date.toISOString().split('T')[0];
};

const getWeekAndDayIndicator = (date) => {
    const dt = new Date(date);
    const dayOfWeek = dt.getDay(); // 0 (Domingo) até 6 (Sábado)

    // Encontrar o primeiro dia do mês
    const firstDayOfMonth = new Date(dt.getFullYear(), dt.getMonth(), 1);
    const firstDayOfWeek = firstDayOfMonth.getDay(); // Dia da semana do primeiro dia do mês

    // Calcular a semana do mês
    const dayOfMonth = dt.getDate(); // O dia do mês (de 1 a 31)
    const adjustedDay = dayOfMonth + firstDayOfWeek - 1; // Ajusta o dia com base no primeiro dia da semana

    const weekOfMonth = Math.floor(adjustedDay / 7) + 1; // Calcula a semana do mês (1ª, 2ª, etc.)

    return {
        dayOfWeek: dayOfWeek, // Retorna o dia da semana (0-6)
        weekOfMonth: weekOfMonth // Retorna a semana do mês (1ª, 2ª, etc.)
    };
};

const getDateFromWeekAndDay = (dayOfWeek, weekOfMonth, month, year) => {
    // Encontra o primeiro dia do mês
    const firstDayOfMonth = new Date(year, month, 1);
    const firstDayOfWeek = firstDayOfMonth.getDay(); // Dia da semana do primeiro dia do mês

    // Encontra a primeira ocorrência de "dayOfWeek" no mês
    let day = (dayOfWeek >= firstDayOfWeek) ? (dayOfWeek - firstDayOfWeek + 1) : (7 - (firstDayOfWeek - dayOfWeek) + 1);

    // Soma o número de semanas para chegar à semana desejada
    day += (weekOfMonth - 1) * 7;

    // Verifica se a data gerada é válida dentro do mês
    const date = new Date(year, month, day);

    if (date.getMonth() !== month) {
        const lastDayOfMonth = new Date(year, month + 1, 0); // Último dia do mês
        const lastDayOfMonthWeekDay = lastDayOfMonth.getDay();

        // Encontrar o último "dayOfWeek" disponível no mês
        let lastDay = lastDayOfMonth.getDate() - (lastDayOfMonthWeekDay - dayOfWeek);
        if (lastDay > lastDayOfMonth.getDate()) {
            lastDay -= 7;
        }

        return new Date(year, month, lastDay).toISOString().split('T')[0];
    }

    return date.toISOString().split('T')[0]; // Retorna a data formatada como YYYY-MM-DD
};

// Helper functions for date calculations
const addDaysToDateTime = (dateTimeStr, days) => {
    if (!dateTimeStr) return '';

    const date = new Date(dateTimeStr);
    date.setDate(date.getDate() + days);

    // Format as YYYY-MM-DDThh:mm
    return date.toISOString().slice(0, 16);
};

// Helper function to generate reminder datetime (1 day before appointment at 10 AM)
const generateReminderDateTime = (appointmentDate) => {
    if (!appointmentDate) return '';

    const date = new Date(appointmentDate);
    date.setDate(date.getDate()); // 1 day before
    date.setHours(10, 0, 0, 0); // 10:00 AM

    // Format as YYYY-MM-DDThh:mm
    return date.toISOString().slice(0, 16);
};

// =========================================
// Appointment Management Functions
// =========================================
const addAppointment = () => {
    let recurrence = form.recurrence;
    let nextAppointment = {
        date: '',
        start_time: appointment_time_ref.value.start,
        end_time: appointment_time_ref.value.end,
        automatic_reminder_datetime: '', // Data e Hora do disparo das cobranças ---> Útil apenas para pagamentos "por sessão"
        finance_reminder_datetime: '',
        charge_followup_datetime: '',
        charge_due_date: '',
        meet: false,
        observation: '',
    }

    let lastAppointment = appointments.value[appointments.value.length - 1];

    if(lastAppointment) {
        switch(recurrence) {
            case 'weekly':
                nextAppointment.date = addDaysToDateTime(lastAppointment.date, 7).split('T')[0];
                nextAppointment.start_time = lastAppointment.start_time;
                nextAppointment.end_time = lastAppointment.end_time;
                nextAppointment.automatic_reminder_datetime = form.automatic_reminder ? generateReminderDateTime(nextAppointment.date) : '';
                nextAppointment.finance_reminder_datetime = form.automatic_billing ? generateReminderDateTime(nextAppointment.date) : '';
                nextAppointment.charge_followup_datetime = form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(nextAppointment.date), 4) : '';
                nextAppointment.charge_due_date = form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(nextAppointment.date), 6) : '';
                break;
            case 'biweekly':
                nextAppointment.date = addDaysToDateTime(lastAppointment.date, 14).split('T')[0];
                nextAppointment.start_time = lastAppointment.start_time;
                nextAppointment.end_time = lastAppointment.end_time;
                nextAppointment.automatic_reminder_datetime = form.automatic_reminder ? generateReminderDateTime(nextAppointment.date) : '';
                nextAppointment.finance_reminder_datetime = form.automatic_billing ? generateReminderDateTime(nextAppointment.date) : '';
                nextAppointment.charge_followup_datetime = form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(nextAppointment.date), 4) : '';
                nextAppointment.charge_due_date = form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(nextAppointment.date), 6) : '';
                break;
            case 'monthly':
                nextAppointment.date = addDaysToDateTime(lastAppointment.date, 30).split('T')[0];
                nextAppointment.start_time = lastAppointment.start_time;
                nextAppointment.end_time = lastAppointment.end_time;
                nextAppointment.automatic_reminder_datetime = form.automatic_reminder ? generateReminderDateTime(nextAppointment.date) : '';
                nextAppointment.finance_reminder_datetime = form.automatic_billing ? generateReminderDateTime(nextAppointment.date) : '';
                nextAppointment.charge_followup_datetime = form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(nextAppointment.date), 4) : '';
                nextAppointment.charge_due_date = form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(nextAppointment.date), 6) : '';
                break;
        }
    }

    appointments.value.push(nextAppointment);
};

const removeAppointment = (index) => {
    if (appointments.value.length > 1) {
        appointments.value.splice(index, 1);
    }
};

function resetAppointments() {
    appointments.value = [{
        date: '',
        start_time: appointment_time_ref.value.start,
        end_time: appointment_time_ref.value.end,
        automatic_reminder_datetime: '', // Lembrete será definido com base na date
        finance_reminder_datetime: '',
        charge_followup_datetime: '',
        charge_due_date: '',
        meet: false,
        observation: '',
    }];

    form.appointments = appointments.value;
    form.errors = [];
}

function removeDuplicateAppointments(appointments) {
    // Cria um conjunto (Set) para armazenar datas únicas
    const seenDates = new Set();

    // Filtra os objetos, mantendo apenas os que têm uma data única
    const uniqueAppointments = appointments.filter(appointment => {
        // Verifica se a data já foi vista antes
        if (seenDates.has(appointment.date)) {
            return false; // Se já existe, descarta o objeto
        }
        // Caso contrário, adiciona a data ao conjunto e mantém o objeto
        seenDates.add(appointment.date);
        return true;
    });

    return uniqueAppointments;
}

// =========================================
// Appointment Generation Methods
// =========================================
const generateWeeklyAppointments = (firstDate) => {
    const year = Number(firstDate.split('-')[0]);
    const month = Number(firstDate.split('-')[1]) - 1;
    const firstDay = Number(firstDate.split('-')[2]);

    const firstAppointment = new Date(year, month, firstDay);

    let weekAndDayIndicator = getWeekAndDayIndicator(firstAppointment);
    let dayOfWeek = weekAndDayIndicator.dayOfWeek;
    let weekOfMonth = weekAndDayIndicator.weekOfMonth;

    let nextWeek = weekOfMonth;
    let nextAppointment = getDateFromWeekAndDay(dayOfWeek, nextWeek, month, year)

    while (nextWeek <= 5) {
        appointments.value.push({
            date: nextAppointment,
            start_time: appointment_time_ref.value.start,
            end_time: appointment_time_ref.value.end,
            automatic_reminder_datetime: form.automatic_reminder ? generateReminderDateTime(nextAppointment) : '',
            finance_reminder_datetime: form.automatic_billing ? generateReminderDateTime(nextAppointment) : '',
            charge_followup_datetime: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(nextAppointment), 4) : '',
            charge_due_date: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(nextAppointment), 6) : '',
            meet: false,
            observation: '',
        });

        nextWeek++;
        nextAppointment = getDateFromWeekAndDay(dayOfWeek, nextWeek, month, year);
    }

    appointments.value = removeDuplicateAppointments(appointments.value)
    console.log(appointments.value)
    form.appointments = appointments.value
};

const generateBiweeklyAppointments = (firstDate) => {
    appointments.value.push({
        date: firstDate,
        start_time: appointment_time_ref.value.start,
        end_time: appointment_time_ref.value.end,
        automatic_reminder_datetime: form.automatic_reminder ? generateReminderDateTime(firstDate) : '',
        finance_reminder_datetime: form.automatic_billing ? generateReminderDateTime(firstDate) : '',
        charge_followup_datetime: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(firstDate), 4) : '',
        charge_due_date: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(firstDate), 6) : '',
        meet: false,
        observation: '',
    });

    const year = Number(firstDate.split('-')[0]);
    const month = Number(firstDate.split('-')[1]) - 1;
    const firstDay = Number(firstDate.split('-')[2]);

    const firstAppointment = new Date(year, month, firstDay);

    let weekAndDayIndicator = getWeekAndDayIndicator(firstAppointment);
    let dayOfWeek = weekAndDayIndicator.dayOfWeek;
    let weekOfMonth = weekAndDayIndicator.weekOfMonth;

    // Verificar se os primeiros 7 dias estão distribuidos em 2 semanas. Se tiver, definir como primeira semana
    const firstDateDay = Number(firstDate.split('-')[2])
    if (firstDateDay <= 7 && weekOfMonth >= 2) {
        weekOfMonth = 1
    }

    let nextWeek = weekOfMonth + 2;
    let nextAppointment = getDateFromWeekAndDay(dayOfWeek, nextWeek, month, year);

    while (nextWeek <= 5) {
        appointments.value.push({
            date: nextAppointment,
            start_time: appointment_time_ref.value.start,
            end_time: appointment_time_ref.value.end,
            automatic_reminder_datetime: form.automatic_reminder ? generateReminderDateTime(nextAppointment) : '',
            finance_reminder_datetime: form.automatic_billing ? generateReminderDateTime(nextAppointment) : '',
            charge_followup_datetime: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(nextAppointment), 4) : '',
            charge_due_date: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(nextAppointment), 6) : '',
            meet: false,
            observation: '',
        });

        nextWeek += 2; // Pula 2 semanas para gerar o próximo agendamento quinzenal
        nextAppointment = getDateFromWeekAndDay(dayOfWeek, nextWeek, month, year);

        // Parar o while se o nextAppointment for igual ao último appointment + 7 dias
        if (appointments.value.length > 0) {
            const lastAppointmentDate = new Date(appointments.value[appointments.value.length - 1].date);
            const nextAppointmentDate = new Date(nextAppointment);

            const diffInDays = (nextAppointmentDate - lastAppointmentDate) / (1000 * 60 * 60 * 24);

            if (diffInDays === 7) {
                break;
            }
        }
    }

    appointments.value = removeDuplicateAppointments(appointments.value)
    form.appointments = appointments.value;
};

const generateMonthlyAppointments = (firstDate) => {
    const year = Number(firstDate.split('-')[0]);
    const month = Number(firstDate.split('-')[1]) - 1;
    const firstDay = Number(firstDate.split('-')[2]);

    const firstAppointment = new Date(year, month, firstDay);

    appointments.value = [{
        date: firstDate,
        start_time: appointment_time_ref.value.start,
        end_time: appointment_time_ref.value.end,
        automatic_reminder_datetime: form.automatic_reminder ? generateReminderDateTime(firstDate) : '',
        notify_payment_at: form.automatic_billing ? generateReminderDateTime(firstDate) : '',
        charge_followup_datetime: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(firstDate), 4) : '',
        charge_due_date: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(firstDate), 6) : '',
        meet: false,
        observation: '',
    }];

    let weekAndDayIndicator = getWeekAndDayIndicator(firstAppointment);
    let dayOfWeek = weekAndDayIndicator.dayOfWeek;
    let weekOfMonth = weekAndDayIndicator.weekOfMonth;

    let nextMonth = month + 1
    let nextAppointment = getDateFromWeekAndDay(dayOfWeek, weekOfMonth, nextMonth, year)

    while (nextMonth <= 11) {
        if (appointments.value.find(appointment => appointment.date == nextAppointment)) {
            break;
        }

        appointments.value.push({
            date: nextAppointment,
            start_time: appointment_time_ref.value.start,
            end_time: appointment_time_ref.value.end,
            automatic_reminder_datetime: form.automatic_reminder ? generateReminderDateTime(nextAppointment) : '',
            finance_reminder_datetime: form.automatic_billing ? generateReminderDateTime(nextAppointment) : '',
            charge_followup_datetime: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(nextAppointment), 4) : '',
            charge_due_date: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(nextAppointment), 6) : '',
            meet: false,
            observation: '',
        });

        nextMonth++;
        nextAppointment = getDateFromWeekAndDay(dayOfWeek, weekOfMonth, nextMonth, year);
    }

    form.appointments = appointments.value;
};

const generateCustomAppointments = (firstDate) => {
    appointments.value = [{
        date: firstDate,
        start_time: appointment_time_ref.value.start,
        end_time: appointment_time_ref.value.end,
        automatic_reminder_datetime: form.automatic_reminder ? generateReminderDateTime(firstDate) : '',
        notify_payment_at: form.automatic_billing ? generateReminderDateTime(firstDate) : '',
        finance_reminder_datetime: form.automatic_billing ? generateReminderDateTime(firstDate) : '',
        charge_followup_datetime: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(firstDate), 4) : '',
        charge_due_date: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(firstDate), 6) : '',
        meet: false,
        observation: '',
    }];

    form.appointments = appointments.value;
};

// =========================================
// UI Event Handlers
// =========================================
function verifyGoogleCalendarSync() {
    if(!user.value.google_calendar_access_token) {
        showGoogleCalendarSyncModal.value = true;
    }

    if(!form.google_calendar_sync_enabled) {
        form.meet_conference = false;
    }

}

function closeGoogleCalendarSyncModal() {
    showGoogleCalendarSyncModal.value = false;
    form.google_calendar_sync_enabled = false;
}

function closeAddPatientModal() {
    showAddPatientModal.value = false;
}

// =========================================
// Watchers
// =========================================
// Watch appointment date changes and generate appointments based on recurrence type
watch(() => appointments.value[0].date, (newDate) => {
    if (newDate) {
        appointments.value = [{
            date: newDate,
            start_time: appointment_time_ref.value.start,
            end_time: appointment_time_ref.value.end,
            automatic_reminder_datetime: form.automatic_reminder ? generateReminderDateTime(newDate) : '',
            finance_reminder_datetime: form.automatic_billing ? generateReminderDateTime(newDate) : '',
            charge_followup_datetime: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(newDate), 4) : '',
            charge_due_date: form.automatic_billing ? addDaysToDateTime(generateReminderDateTime(newDate), 6) : '',
            meet: false,
            observation: '',
        }];

        switch (form.recurrence) {
            case 'weekly':
                generateWeeklyAppointments(newDate);
                break;
            case 'biweekly':
                generateBiweeklyAppointments(newDate);
                break;
            case 'monthly':
                generateMonthlyAppointments(newDate);
                break;
            case 'custom':
                generateCustomAppointments(newDate);
                break;
        }
    }
});

// Watch recurrence changes and reset appointments
watch(() => form.recurrence, (newRecurrence) => {
    // Limpa as sessões anteriores, deixando apenas uma sessão em branco para recomeçar
    appointments.value = [{
        date: '',
        start_time: appointment_time_ref.value.start,
        end_time: appointment_time_ref.value.end,
        automatic_reminder_datetime: '', // Lembrete será definido com base na date
        finance_reminder_datetime: '',
        charge_followup_datetime: '',
        charge_due_date: '',
        meet: false,
        observation: '',
    }];

    form.appointments = appointments.value;
});

// Handle automatic reminder changes
watch(() => form.automatic_reminder, (newValue) => {
    if (newValue === false) {
        // If disabled, clear reminder dates
        form.appointments.forEach(appointment => {
            appointment.automatic_reminder_datetime = '';
        });
    } else {
        // If enabled, set reminder dates to 1 day before at 10 AM
        form.appointments.forEach(appointment => {
            if (appointment.date) {
                appointment.automatic_reminder_datetime = generateReminderDateTime(appointment.date);
            }
        });
    }
});

// Handle automatic billing changes
watch(() => form.automatic_billing, (newValue) => {
    if (newValue === false) {
        // If disabled, clear payment notification dates
        form.appointments.forEach(appointment => {
            appointment.notify_payment_at = '';
            appointment.charge_followup_datetime = '';
            appointment.charge_due_date = '';
        });
        form.billing_at = null;
    } else {
        // If enabled, set payment notification dates based on appointment type
        if (form.appointment_type === 'package') {
            // For package, set initial billing date to the first appointment date - 1 day at 10 AM
            if (appointments.value.length > 0 && appointments.value[0].date) {
                form.billing_at = generateReminderDateTime(appointments.value[0].date);

                // Also update follow-up and due dates based on the new billing date
                form.charge_followup_datetime = addDaysToDateTime(form.billing_at, 4);
                form.charge_due_date = addDaysToDateTime(form.billing_at, 6);
            }
        } else {
            // For individual, set payment notification to be the same as reminder dates
            form.appointments.forEach(appointment => {
                if (appointment.date) {
                    // Use the same date for both reminder and payment notification
                    const reminderDate = generateReminderDateTime(appointment.date);
                    appointment.finance_reminder_datetime = reminderDate;
                    appointment.notify_payment_at = reminderDate;
                    appointment.charge_followup_datetime = addDaysToDateTime(reminderDate, 4);
                    appointment.charge_due_date = addDaysToDateTime(reminderDate, 6);

                    // If automatic reminder is also enabled, ensure they're the same
                    if (form.automatic_reminder) {
                        appointment.finance_reminder_datetime = reminderDate;
                        appointment.automatic_reminder_datetime = reminderDate;
                        appointment.charge_followup_datetime = addDaysToDateTime(reminderDate, 4);
                        appointment.charge_due_date = addDaysToDateTime(reminderDate, 6);
                    }
                }
            });
        }

        form.payment_date = null;
    }
});

// Watch for changes to appointment dates, update reminder and payment dates accordingly
watch(() => form.appointments, (newAppointments) => {
    newAppointments.forEach(appointment => {
        if (appointment.date) {
            // Generate the standard reminder date for this appointment (1 day before at 10 AM)
            const reminderDate = generateReminderDateTime(appointment.date);

            // Update reminder date if automatic reminders are enabled
            if (form.automatic_reminder && !appointment.automatic_reminder_datetime) {
                appointment.automatic_reminder_datetime = reminderDate;
            }

            // Update payment notification date if automatic billing is enabled and it's an individual appointment
            if (form.automatic_billing && form.appointment_type === 'individual' && !appointment.notify_payment_at) {
                appointment.notify_payment_at = reminderDate;
            }
        }
    });

    // If it's a package and we have appointments, update the billing dates based on the first appointment
    if (form.automatic_billing && form.appointment_type === 'package' && newAppointments.length > 0 && newAppointments[0].date && !form.billing_at) {
        // Set billing_at to 1 day before the first session at 10 AM
        form.billing_at = generateReminderDateTime(newAppointments[0].date);

        // Calculate follow-up and due dates based on the billing date
        form.charge_followup_datetime = addDaysToDateTime(form.billing_at, 3);
        form.charge_due_date = addDaysToDateTime(form.billing_at, 5);
    }
}, { deep: true });

// Also update both dates if one changes
watch(() => form.automatic_reminder_datetime, (newReminderDate, oldReminderDate) => {
    // If automatic billing is enabled and the reminder date changed, update the payment notification date
    if (form.automatic_billing && form.automatic_reminder && form.appointment_type === 'individual') {
        form.appointments.forEach(appointment => {
            appointment.notify_payment_at = appointment.automatic_reminder_datetime;
        });
    }
}, { deep: true });

watch(() => form.notify_payment_at, (newPaymentDate, oldPaymentDate) => {
    // If automatic reminder is enabled and the payment date changed, update the reminder date
    if (form.automatic_reminder && form.automatic_billing && form.appointment_type === 'individual') {
        form.appointments.forEach(appointment => {
            appointment.automatic_reminder_datetime = appointment.notify_payment_at;
        });
    }
}, { deep: true });

// Add computed property for package price
function calculatePackagePrice () {
    const individualPrice = parseFloat(selectedPatient.value.settings.value || 0);
    const totalSessions = appointments.value.length;
    return (individualPrice * totalSessions).toFixed(2);
};

// Watch for appointment type changes
watch(() => form.appointment_type, (newType) => {
    if (newType == 'package') {
        form.package_price = calculatePackagePrice();
        form.session_price = null;
    } else {
        form.session_price = selectedPatient.value.settings.value;
        form.package_price = null;
    }
});

// Watch for appointments length changes to update package price
watch(() => appointments.value.length, (newLength) => {
    if(form.appointment_type == 'package') {
        form.package_price = calculatePackagePrice();
    }
});

// Add watcher for billing_at to update follow_up_date and due_date
watch(() => form.billing_at, (newBillingDate) => {
    if (newBillingDate) {
        // Set follow up date to 3 days after billing date
        form.follow_up_date = addDaysToDateTime(newBillingDate, 3);

        // Set due date to 5 days after billing date
        form.due_date = addDaysToDateTime(newBillingDate, 5);
    } else {
        form.follow_up_date = '';
        form.due_date = '';
    }
});

watch(() => form.google_calendar_sync_enabled, (newSync) => {
    for(let appointment of form.appointments) {
        appointment.meet = newSync;
    }
});

watch(() => form.meet_conference, (newMeetConference) => {
    for(let appointment of form.appointments) {
        appointment.meet = newMeetConference;
    }
});
</script>

<template>
    <AuthenticatedLayout title="Sessões">
        <template #header>
            <div class="flex flex-row items-center justify-between max-w-5xl mx-auto gap-4">
                <div class="flex flex-col justify-start space-y-2">
                    <RedirectBackButton type="left" :outline="false"
                        :route="route('sessions.create')" />
                </div>
                <PatientCreate :show="showModal" @close="true" />
            </div>
        </template>

        <div class="flex flex-col max-w-5xl mx-auto p-6 space-y-6 overflow-hidden bg-white rounded-2xl shadow-md dark:bg-dark-eval-1">
            <header class="flex justify-between items-center">
                <h2 class="text-xl font-semibold leading-tight">Nova Sessão</h2>
            </header>

            <!-- Formulário principal -->
            <div class="grid grid-cols-1 sm:grid-cols-4 gap-4">
                <!-- Seleção do paciente -->
                <div>
                    <label for="patients" class="block mb-2 text-xs font-medium text-gray-700 dark:text-gray-300">Paciente</label>
                        <select v-model="form.patient_id"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs sm:text-sm py-1.5">
                            <option value="" disabled selected>Selecione um paciente</option>
                            <option v-for="patient in props.patients" :key="patient.id" :value="patient.id">
                                {{ patient.name }}
                            </option>
                        </select>
                    <span class="text-xs text-red-500 mt-1">{{ form.errors.patient_id }}</span>
                </div>

                <!-- Tipo de sessão -->
                <div>
                    <label for="appointment_type" class="block mb-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                        Tipo de sessão
                    </label>
                    <select v-model="form.appointment_type"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs sm:text-sm py-1.5">
                        <option value="individual">Avulsa</option>
                        <option value="package">Pacote</option>
                    </select>
                    <span class="text-xs text-red-500 mt-1">{{ form.errors.appointment_type }}</span>
                </div>

                <!-- Recorrência da sessão -->
                <div>
                    <label for="recurrence" class="block mb-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                        Recorrência
                    </label>
                    <select v-model="form.recurrence"
                    class="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs sm:text-sm py-1.5">
                        <option value="weekly">Semanal</option>
                        <option value="biweekly">Quinzenal</option>
                        <option value="monthly">Mensal</option>
                        <option value="custom">Personalizada</option>
                    </select>
                    <span class="text-xs text-red-500 mt-1">{{ form.errors.recurrence }}</span>
                </div>

                <!-- Valor da sessão -->
                <div>
                    <label for="session_price" class="block mb-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                        {{ form.appointment_type === 'package' ? 'Valor do pacote' : 'Valor de cada sessão' }}
                    </label>
                    <money3 v-if="form.appointment_type === 'individual'" v-model="form.session_price" v-bind="config"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs sm:text-sm py-1.5">
                    </money3>
                    <money3 v-else v-model="form.package_price" v-bind="config"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs sm:text-sm py-1.5">
                    </money3>
                    <span class="text-xs text-red-500 mt-1">{{ form.errors.session_price }}</span>
                </div>
            </div>

            <!-- Opções e Configurações -->
            <div class="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div class="flex items-center gap-2">
                    <input v-model="form.automatic_reminder" id="reminder" type="checkbox" class="cursor-pointer w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700">
                    <label for="reminder" class="cursor-pointer text-xs text-gray-700 dark:text-gray-300">
                        Confirmar presença
                    </label>
                </div>

                <div class="flex items-center gap-2">
                    <input v-model="form.sync_with_finance" id="finance" type="checkbox" class="cursor-pointer w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700">
                    <label for="finance" class="cursor-pointer text-xs text-gray-700 dark:text-gray-300">Sincronizar com Financeiro</label>
                </div>

                <div v-if="form.sync_with_finance" class="flex items-center gap-2">
                    <input v-model="form.automatic_billing" id="billing" type="checkbox" class="cursor-pointer w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700">
                    <label for="billing" class="cursor-pointer text-xs text-gray-700 dark:text-gray-300">Cobrança automática</label>
                </div>

                <div v-if="form.google_calendar_sync_enabled !== null" class="flex items-center gap-2">
                    <input @change="verifyGoogleCalendarSync" v-model="form.google_calendar_sync_enabled" id="gcalendar" type="checkbox" class="cursor-pointer w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700">
                    <label for="gcalendar" class="cursor-pointer text-xs text-gray-700 dark:text-gray-300 flex items-center">
                        Google Agenda
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 ml-1 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                    </label>
                </div>

                <div v-show="form.google_calendar_sync_enabled" class="flex items-center gap-2">
                    <input v-model="form.meet_conference" id="meet" type="checkbox" class="cursor-pointer w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700">
                    <label for="meet" class="cursor-pointer text-xs text-gray-700 dark:text-gray-300">Google Meet</label>
                </div>
            </div>

            <!-- Detalhes do pacote -->
            <div v-if="form.appointment_type === 'package'" class="space-y-4 border-t border-gray-200 dark:border-gray-700 pt-4">
                <h3 class="text-lg font-medium text-gray-900 dark:text-white">
                    Detalhes do pacote
                </h3>

                <div v-if="form.sync_with_finance && form.automatic_billing" class="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div class="space-y-2">
                        <label class="block text-xs text-gray-600 dark:text-gray-400">
                            Data de cobrança inicial
                        </label>
                        <input v-model="form.package_charge_date" type="date"
                            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs sm:text-sm py-1.5">
                        <span class="text-xs text-red-500 mt-1">{{ form.errors.package_charge_date }}</span>
                    </div>

                    <div class="space-y-2">
                        <label class="block text-xs text-gray-600 dark:text-gray-400">
                            Reenvio da cobrança
                        </label>
                        <input v-model="form.package_charge_followup_date" type="date"
                            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs sm:text-sm py-1.5">
                        <span class="text-xs text-red-500 mt-1">{{ form.errors.package_charge_followup_date }}</span>
                    </div>

                    <div class="space-y-2">
                        <label class="block text-xs text-gray-600 dark:text-gray-400">
                            Data de vencimento da cobrança
                        </label>
                        <input v-model="form.package_charge_due_date" type="date"
                            class="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs sm:text-sm py-1.5">
                        <span class="text-xs text-red-500 mt-1">{{ form.errors.package_charge_due_date }}</span>
                    </div>
                </div>

                <div v-else>
                    <div class="space-y-2">
                        <label class="block text-xs text-gray-600 dark:text-gray-400">
                            Data de cobrança do pacote
                        </label>
                        <input v-model="form.package_charge_date" type="date"
                        class="w-full rounded-lg border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs sm:text-sm py-1.5">
                        <span class="text-xs text-red-500 mt-1">{{ form.errors.package_charge_date }}</span>
                    </div>
                </div>
            </div>

            <!-- Sessões -->
            <div v-show="form.patient_id" class="space-y-2 border-t border-gray-200 dark:border-gray-700 pt-2">
                <div class="flex justify-between items-center space-y-4">
                    <h3 class="text-lg font-medium text-gray-900 dark:text-white">
                        {{ form.appointment_type === 'package' ? 'Sessões do pacote' : 'Configure as sessões' }}
                    </h3>
                    <div class="flex gap-2">
                        <button @click="resetAppointments" class="p-2 rounded-lg text-amber-600 hover:bg-amber-100 dark:hover:bg-amber-900 dark:text-amber-500">
                            <RefreshIcon class="h-5 w-5" />
                        </button>
                        <button @click="addAppointment" class="p-2 rounded-lg text-emerald-600 hover:bg-emerald-100 dark:hover:bg-emerald-900 dark:text-emerald-500">
                            <PlusCircleIcon class="h-5 w-5" />
                        </button>
                    </div>
                </div>

                <!-- Sistema de Cartões para Sessões -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div v-for="(appointment, index) in appointments" :key="index"
                        class="relative bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-200 hover:shadow-md">

                        <!-- Cabeçalho do Cartão -->
                        <div class="bg-indigo-50 dark:bg-indigo-900/30 px-3 py-2 border-b border-gray-200 dark:border-gray-700">
                            <div class="flex items-center justify-between">
                                <h4 class="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                                    Sessão {{index + 1}}
                                </h4>
                                <button @click="removeAppointment(index)"
                                    class="text-red-600 hover:text-red-900 dark:text-red-500 dark:hover:text-red-400 focus:outline-none p-1 rounded-full hover:bg-red-50 dark:hover:bg-red-900/20">
                                    <XIcon class="h-4 w-4" />
                                </button>
                            </div>
                            <!-- Data e horário da sessão (ex: Quarta, 01/01/2025, 10:00) -->
                            <p v-if="appointment.date" class="text-xs text-gray-500 dark:text-gray-400">
                                {{ getDayName(appointment.date).charAt(0).toUpperCase() + getDayName(appointment.date).slice(1) }},
                                {{ formatDate(appointment.date, false) }},
                                às {{ appointment.start_time }}
                            </p>
                        </div>

                        <!-- Conteúdo do Cartão -->
                        <div class="p-3">
                            <!-- Data e Horário -->
                            <div class="space-y-3">
                                <div>
                                    <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Data
                                    </label>
                                    <input v-model="appointment.date" type="date"
                                        class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs py-1">
                                    <span v-if="form.errors[`appointments.${index}.date`]" class="text-xs text-red-500 mt-0.5 block">{{ form.errors[`appointments.${index}.date`] }}</span>
                                </div>

                                <div>
                                    <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Horário
                                    </label>
                                    <div class="flex gap-2 items-center">
                                        <div class="flex-1">
                                            <input v-model="appointment.start_time" type="time"
                                                class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs py-1">
                                            <span v-if="form.errors[`appointments.${index}.start_time`]" class="text-xs text-red-500 mt-0.5 block">{{ form.errors[`appointments.${index}.start_time`] }}</span>
                                        </div>
                                        <span class="text-gray-400 text-xs">-</span>
                                        <div class="flex-1">
                                            <input v-model="appointment.end_time" type="time"
                                                class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs py-1">
                                            <span v-if="form.errors[`appointments.${index}.end_time`]" class="text-xs text-red-500 mt-0.5 block">{{ form.errors[`appointments.${index}.end_time`] }}</span>
                                        </div>
                                    </div>
                                </div>

                                <!-- Campo de Observação da Sessão -->
                                <div class="mt-3">
                                    <label class="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Observação da sessão (opcional)
                                    </label>
                                    <textarea v-model="appointment.observation" class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs py-1" rows="2" placeholder="Observações específicas desta sessão..."></textarea>
                                </div>
                            </div>

                            <!-- Opções adicionais colapsadas em dropdown -->
                            <div class="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 space-y-3">
                                <details class="text-xs space-y-3">
                                    <summary class="font-medium text-indigo-600 dark:text-indigo-400 cursor-pointer">Configurações adicionais</summary>
                                    <div class="mt-2 pl-1 space-y-3">
                                        <!-- Google Calendar/Meet (se habilitado) -->
                                        <div v-if="form.google_calendar_sync_enabled">
                                            <div class="flex items-center gap-2">
                                                <input type="checkbox" v-model="appointment.meet" :id="`meet-${index}`"
                                                    class="w-3.5 h-3.5 rounded text-indigo-600 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700">
                                                <label :for="`meet-${index}`" class="text-xs text-gray-600 dark:text-gray-400">Google Meet</label>
                                            </div>
                                        </div>

                                        <!-- Lembrete (se habilitado) -->
                                        <div v-if="form.automatic_reminder">
                                            <label class="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                                                Confirmar presença em
                                            </label>
                                            <input v-model="appointment.automatic_reminder_datetime" type="datetime-local"
                                                class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs py-1">
                                        </div>

                                        <!-- Cobrança (se habilitado) -->
                                        <div v-if="form.automatic_billing && form.sync_with_finance && form.appointment_type === 'individual'" class="space-y-3">
                                            <div>
                                                <label class="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                                                    Enviar cobrança em
                                                </label>
                                                <input v-model="appointment.notify_payment_at" type="datetime-local"
                                                class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs py-1">
                                            </div>

                                            <div>
                                                <label class="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                                                    Reenviar cobrança em
                                                </label>
                                                <input v-model="appointment.charge_followup_datetime" type="datetime-local"
                                                class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs py-1">
                                            </div>

                                            <div>
                                                <label class="block text-xs text-gray-600 dark:text-gray-400 mb-1">
                                                    Cobrança vence em
                                                </label>
                                                <input v-model="appointment.charge_due_date" type="datetime-local"
                                                class="w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-800 dark:border-gray-700 text-xs py-1">
                                            </div>
                                        </div>
                                    </div>
                                </details>
                            </div>
                        </div>
                    </div>

                    <!-- Cartão para adicionar nova sessão -->
                    <button @click="addAppointment"
                        class="group h-full min-h-[170px] border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg flex flex-col items-center justify-center p-4 transition-colors hover:border-indigo-400 dark:hover:border-indigo-500">
                        <div class="bg-gray-100 dark:bg-gray-800 rounded-full p-2 mb-2 group-hover:bg-indigo-100 dark:group-hover:bg-indigo-900/30 transition-colors">
                            <PlusCircleIcon class="h-6 w-6 text-gray-400 dark:text-gray-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors" />
                        </div>
                        <p class="text-xs text-gray-500 dark:text-gray-400 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 transition-colors text-center">
                            Adicionar sessão
                        </p>
                    </button>
                </div>
            </div>

            <!-- Botão para registrar as sessões -->
            <div class="flex justify-end mt-6">
                <button @click="create(route('sessions.store'), form, 'Sessão')"
                    :disabled="form.processing"
                    class="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-aura_blue-main hover:bg-aura_blue-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors disabled:opacity-50">
                    <CheckIcon v-show="!form.processing" class="w-5 h-5 mr-2" />
                    <svg v-show="form.processing" class="w-5 h-5 mr-2 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    {{ form.processing ? 'Salvando...' : 'Registrar Sessões' }}
                </button>
            </div>
        </div>

        <!-- Modais -->
        <Modal :show="showAddPatientModal" @close="closeAddPatientModal">
            <div class="p-6">
                <h3 class="text-lg font-medium text-gray-900 dark:text-white mb-4">Cadastro do Paciente</h3>
                <p class="text-sm text-gray-600 dark:text-gray-400 mb-5">
                    O cadastro deste paciente está incompleto. Deseja atualizá-lo antes de criar a sessão?
                </p>

            <div class="flex justify-end gap-3">
                <button @click="closeAddPatientModal"
                    class="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 transition-colors">
                    Continuar sem atualizar
                </button>
                <a :href="route('patients.show', form.patient_id)"
                    class="px-4 py-2 bg-aura_blue-main text-white rounded-md hover:bg-aura_blue-dark transition-colors inline-flex items-center">
                    <PencilIcon class="h-4 w-4 mr-2" />
                    Atualizar Paciente
                </a>
                </div>
            </div>
        </Modal>

        <Modal :show="showGoogleCalendarSyncModal" @close="closeGoogleCalendarSyncModal">
            <div class="p-6">
                <div class="flex items-center mb-4">
                    <div class="bg-blue-100 p-2 rounded-lg mr-3 dark:bg-blue-900">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-blue-600 dark:text-blue-400" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm-5 14H4v-3h11v3zm0-4H4v-3h11v3zm5 4h-4V7h4v11z" />
                        </svg>
                    </div>
                    <h3 class="text-lg font-medium text-gray-900 dark:text-white">Conectar ao Google Calendar</h3>
                </div>

                <p class="text-sm text-gray-600 dark:text-gray-400 mb-5">
                    Para sincronizar suas sessões com o Google Calendar, é necessário autorizar a conexão com sua conta Google.
                </p>

                <div class="flex justify-end">
                    <button @click="closeGoogleCalendarSyncModal"
                        class="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 transition-colors mr-3">
                        Cancelar
                    </button>
                    <a :href="route('google.calendar.redirect')"
                        class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors inline-flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z" />
                        </svg>
                        Conectar com Google
                    </a>
                </div>
            </div>
        </Modal>
    </AuthenticatedLayout>
</template>
