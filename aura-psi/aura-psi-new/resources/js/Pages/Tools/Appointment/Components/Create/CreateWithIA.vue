<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue';
import { Link, useForm, usePage, router, createInertiaApp } from '@inertiajs/vue3';
import AuthenticatedLayout from "@/Layouts/Authenticated.vue";
import Button from "@/Components/Button.vue";
import SnakeGame from "@/Components/SnakeGame.vue";
import ReviewAppointments from "../ReviewAppointments.vue";
import { toast } from "vue3-toastify";
import Echo from 'laravel-echo';
import RedirectBackButton from '@/Pages/Components/RedirectBackButton.vue';
import Label from '@/Components/FormComponentes/Label.vue';
import Input from '@/Components/FormComponentes/Input.vue';
import InputIconWrapper from '@/Components/FormComponentes/InputIconWrapper.vue';
import { format, parse } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { showModal } from '@/Composables/modal';
import { ArrowLeftIcon, SparklesIcon } from '@heroicons/vue/solid';
import LoadingSpinner from '@/../../public/img/loading-spinner.svg';
import { getBrazilianTimezoneOffset } from '@/Composables/AuraUtils';
import { useAppointmentGenerationStore } from '@/Stores/AppointmentGenerationStore';

const page = usePage();
const user = page.props.auth.user;
const appointmentGenerationStore = useAppointmentGenerationStore();

const props = defineProps({
    patients: {
        type: Array,
        required: true
    },
    selectedPatientId: {
        type: String,
        default: null
    },
    appointmentData: {
        type: Object,
        default: null
    },
    existingReview: {
        type: Boolean,
        default: false
    },
    reviewData: {
        type: Object,
        default: () => ({})
    },
    patient_id: {
        type: Number,
        default: null
    },
    is_generating: {
        type: Boolean,
        default: true
    }
});

// Estado do formulário
const form = useForm({
    create_manually: false,
    patient_id: null,
    appointment_type: 'individual',
    default_start_time: '',
    default_end_time: '',
    recurrence: 'weekly',
    session_price: '',
    package_price: '',
    package_charge_date: '',
    package_charge_follow_up_date: '', // Garantindo que está inicializado
    package_charge_due_date: '',
    appointments: [{
        date: '',
        start_time: '',
        end_time: '',
        meet: true,
    }],
    google_calendar_sync_enabled: true,
    meet_conference: false,
    sync_with_finance: false,
    automatic_reminder: false,
});

// Estados reativos
const patient = ref(null);
const iaResponse = ref('');
const isLoading = ref(false);
const showGame = ref(false);
const currentStep = ref(1); // 1: Selecionar Paciente, 2: Prompt, 3: Revisão
const patient_id = ref('');
const prompt = ref('Crie sessões com recorrência semanal para o(a) paciente.');
const description = ref('Selecione um paciente para continuar');
const generatedAppointments = ref([]);
const searchQuery = ref('');
const patientTagRef = ref(null);
const loadingSaveAppointments = ref(false);
const snakeGameRef = ref(null);
const snakeScore = ref(0);
const gameSize = ref(300);
const reviewDataRef = ref(appointmentGenerationStore.review_data);
const existingReviewRef = ref(props.existingReview);

// Computed properties
const showSearchResults = computed(() => searchQuery.value.length > 0);

const filteredPatients = computed(() => {
    if (!searchQuery.value) return props.patients;
    const query = searchQuery.value.toLowerCase();
    return props.patients.filter(patient =>
        patient.name.toLowerCase().includes(query)
    );
});

const hasGoogleCalendarIntegration = computed(() =>
    user && user.google_calendar_access_token !== null
);

function computeSelectedPatient() {
    if (existingReviewRef.value) {
        let patient = props.patients.find(p => p.id === reviewDataRef.value.patient_id)
        return patient;
    }

    if (!patient_id.value) return '';

    const patient = props.patients.find(p => p.id === patient_id.value);
    appointmentGenerationStore.setSelectedPatient(patient);
};

watch(generatedAppointments, (newVal) => {
    form.appointments = newVal.map(app => ({
        date: app.date,
        start_time: app.start_time,
        end_time: app.end_time,
        automatic_reminder_datetime: app.automatic_reminder_datetime || null,
        finance_reminder_datetime: app.finance_reminder_datetime || null,
        // charge_followup_datetime: app.charge_followup_datetime || null,
        charge_due_date: app.charge_due_date || null,
        meet: app.meet !== undefined ? app.meet : form.meet_conference,
    }));
}, { deep: true });

watch(() => form.appointment_type, (newVal) => {
    if (newVal === 'package') {
        let appointment_count = generatedAppointments.value.length;
        form.package_price = appointment_count * form.session_price;

        // Define a data de cobrança e a data de vencimento da cobrança para o dia 10 do mês da primeira sessão
        if (generatedAppointments.value.length > 0 && generatedAppointments.value[0].date) {
            let firstAppointmentDate = new Date(generatedAppointments.value[0].date);
            let [year, month, day] = firstAppointmentDate.toISOString().split('T')[0].split('-');
            
            // Defina as datas de cobrança, acompanhamento e vencimento
            let chargeDate = new Date(year, month - 1, 10);
            chargeDate.setHours(7, 0, 0, 0);
            
            let followUpDate = new Date(year, month - 1, 12); // Data de acompanhamento 2 dias após a cobrança
            followUpDate.setHours(7, 0, 0, 0);
            
            let dueDate = new Date(year, month - 1, 15);
            dueDate.setHours(7, 0, 0, 0);

            form.package_charge_date = chargeDate.toISOString().slice(0, 16);
            form.package_charge_follow_up_date = followUpDate.toISOString().slice(0, 16);
            form.package_charge_due_date = dueDate.toISOString().slice(0, 16);
            
            console.log('Datas definidas:', {
                charge: form.package_charge_date,
                followUp: form.package_charge_follow_up_date,
                due: form.package_charge_due_date
            });
        }
    }
}, { immediate: true });

watch(() => form.automatic_reminder, (newVal) => {
    if (!newVal) {
        generatedAppointments.value.forEach(app => {
            app.automatic_reminder_datetime = null;
        });
    } else {
        generatedAppointments.value.forEach(app => {
            if (!app.automatic_reminder_datetime) {
                const reminderDate = new Date(app.date + 'T' + app.start_time);
                reminderDate.setDate(reminderDate.getDate() - 1);
                app.automatic_reminder_datetime = reminderDate.toISOString().slice(0, 16);
            }
        });
    }
});

watch(() => form.sync_with_finance, (newVal) => {
    if (!newVal) {
        generatedAppointments.value.forEach(app => {
            app.finance_reminder_datetime = null;
            app.charge_due_date = null;
        });
    } else {
        generatedAppointments.value.forEach(app => {
            if (!app.finance_reminder_datetime) {
                const reminderDate = new Date(app.date + 'T' + app.start_time);
                reminderDate.setDate(reminderDate.getDate() - 1);
                app.finance_reminder_datetime = reminderDate.toISOString().slice(0, 16);

                // Definir a data de vencimento 5 dias após a data da cobrança
                reminderDate.setDate(reminderDate.getDate() + 5);
                app.charge_due_date = reminderDate.toISOString().slice(0, 16);
            }
        });
    }
});

watch(() => form.google_calendar_sync_enabled, (newVal) => {
    if (!newVal) {
        form.meet_conference = false;
        generatedAppointments.value.forEach(app => {
            app.meet = false;
        });
    }
});

watch(() => form.meet_conference, (newVal) => {
    if (form.google_calendar_sync_enabled) {
        generatedAppointments.value.forEach(app => {
            app.meet = newVal;
        });
    }
});

// Watcher para garantir que package_charge_follow_up_date esteja sempre preenchido
watch(() => form.package_charge_date, (newVal) => {
    if (newVal && form.appointment_type === 'package' && !form.package_charge_follow_up_date) {
        // Se tiver data de cobrança mas não tiver data de acompanhamento, define 2 dias depois
        const chargeDate = new Date(newVal);
        const followUpDate = new Date(chargeDate);
        followUpDate.setDate(chargeDate.getDate() + 2); // 2 dias após
        form.package_charge_follow_up_date = followUpDate.toISOString().slice(0, 16);
        console.log('Definido package_charge_follow_up_date a partir da data de cobrança:', form.package_charge_follow_up_date);
    }
});

// Funções auxiliares
function selectPatient(id) {
    patient_id.value = id;
    searchQuery.value = '';

    // Limpa o reviewDataRef
    if (props.reviewData) {
        existingReviewRef.value = props.reviewData.patient_id && props.reviewData.patient_id == id ? true : false;
    } else {
        existingReviewRef.value = false;
    }

    reviewDataRef.value = null;

    appointmentGenerationStore.setSelectedPatient(props.patients.find(p => p.id === id));
    updatePromptForPatient(id);
}

function updateSnakeScore(score) {
    snakeScore.value = score;
}

function configureEchoListeners() {
    console.log(`Configurando listeners Echo para o usuário ${user.id}`);

    const echo = window.Echo;
    if (echo) {
        echo.leave(`user.${user.id}`);
    }

    echo.private(`user.${user.id}`)
        .listen('.appointment.generation.succeeded', (e) => {
            console.log('Evento de sucesso recebido:', e);
            isLoading.value = false;
            showGame.value = false;

            appointmentGenerationStore.setIsGenerating(false);
            appointmentGenerationStore.setExistingReview(true);
            appointmentGenerationStore.setReviewData(e.appointmentData);
            existingReviewRef.value = true;

            // toast.success(e.message || 'Agendamento gerado com sucesso');

            if (e.appointmentData) {
                form.patient_id = e.appointmentData.patient_id;

                if (e.appointmentData.appointment_type) {
                    form.appointment_type = e.appointmentData.appointment_type;
                }

                if (e.appointmentData.default_start_time) {
                    form.default_start_time = e.appointmentData.default_start_time;
                }

                if (e.appointmentData.default_end_time) {
                    form.default_end_time = e.appointmentData.default_end_time;
                }

                if (e.appointmentData.recurrence) {
                    form.recurrence = e.appointmentData.recurrence;
                }

                if (e.appointmentData.session_price) {
                    form.session_price = e.appointmentData.session_price;
                }

                if (e.appointmentData.package_price) {
                    form.package_price = e.appointmentData.package_price;
                }

                if (e.appointmentData.package_charge_date) {
                    form.package_charge_date = e.appointmentData.package_charge_date;
                }

                if (e.appointmentData.package_charge_follow_up_date) {
                    form.package_charge_follow_up_date = e.appointmentData.package_charge_follow_up_date;
                } 

                if (e.appointmentData.package_charge_due_date) {
                    form.package_charge_due_date = e.appointmentData.package_charge_due_date;
                }

                if (e.appointmentData.appointments && Array.isArray(e.appointmentData.appointments)) {
                    generatedAppointments.value = e.appointmentData.appointments.map((app, index) => {
                        const automatic_reminder_datetime = form.automatic_reminder ? (app.automatic_reminder_datetime || '') : null;
                        const finance_reminder_datetime = form.sync_with_finance ? (app.finance_reminder_datetime || '') : null;

                        return {
                            date: app.date || '',
                            start_time: app.start_time || '',
                            end_time: app.end_time || '',
                            automatic_reminder_datetime,
                            finance_reminder_datetime,
                            meet: app.meet !== undefined ? app.meet : form.meet_conference,
                            showDetails: index === 0
                        };
                    });
                }

                if (e.appointmentData.google_calendar_sync_enabled !== undefined) {
                    form.google_calendar_sync_enabled = e.appointmentData.google_calendar_sync_enabled;
                }

                if (e.appointmentData.meet_conference !== undefined) {
                    form.meet_conference = e.appointmentData.meet_conference;
                }

                if (e.appointmentData.sync_with_finance !== undefined) {
                    form.sync_with_finance = e.appointmentData.sync_with_finance;
                }

                if (e.appointmentData.automatic_reminder !== undefined) {
                    form.automatic_reminder = e.appointmentData.automatic_reminder;
                }

                currentStep.value = 3;
            }
        })
        .listen('.appointment.generation.failed', (e) => {
            console.error('Erro na geração de agendamento:', e.error);
            isLoading.value = false;
            showGame.value = false;
            appointmentGenerationStore.setIsGenerating(false);

            // Retorna para o step do prompt
            currentStep.value = 2;
            toast.error('Erro ao gerar agendamento: ' + (e.error?.message || 'Erro desconhecido'));
        });
}

function generateAppointmentData() {
    if (!patient_id.value) {
        toast.error('Selecione um paciente para continuar');
        return;
    }

    if (appointmentGenerationStore.existing_review) {
        //toast.error('Você já possui uma sessão agendada para este paciente. Por favor, selecione outro paciente.');
        //return;
        appointmentGenerationStore.setIsGenerating(false);
    }

    isLoading.value = true;
    showGame.value = true;
    appointmentGenerationStore.setIsGenerating(true);

    axios.post(route('generate.withAi'), {
        prompt: prompt.value,
        patient_id: patient_id.value
    })
        .then(response => {
            let message = 'Isso pode levar alguns instantes... que tal jogar um pouquinho? Afinal, a Aura economiza tempo o suficiente para isso ;)'
            toast.info(message, {
                position: "top-right",
                autoClose: 10000,
                hideProgressBar: false,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                theme: "light",
                transition: "flip",
                icon: "💙"
            });
        })
        .catch(error => {

            // console.log(error);
            toast.error('Erro ao enviar solicitação: ' + (error.response?.data?.error || 'Erro desconhecido'));
            isLoading.value = false;
            showGame.value = false;

            appointmentGenerationStore.setIsGenerating(false);
            //appointmentGenerationStore.reset();


        });
}

//appointmentGenerationStore.reset();

function removeAppointment(index) {
    generatedAppointments.value.splice(index, 1);

    if (form.appointment_type === 'package') {
        form.package_price = generatedAppointments.value.length * form.session_price;
    }
}

function addNewAppointment(recurrence) {
    let recurrenceInterval = 0;
    if (recurrence === 'weekly') {
        recurrenceInterval = 7;
    }

    if (recurrence === 'biweekly') {
        recurrenceInterval = 14;
    }

    if (recurrence === 'monthly') {
        recurrenceInterval = 30;
    }

    if (recurrence === 'custom') {
        recurrenceInterval = 0;
    }

    // Pegar a ultima data dentro de reviewDataRef
    const lastDate = generatedAppointments.value[generatedAppointments.value.length - 1].date;

    // A próxima data será a atual + qtd de dias de acordo com a recorrência
    const newDate = new Date(lastDate);
    newDate.setDate(newDate.getDate() + recurrenceInterval);

    const reminderDateTime = new Date(newDate);
    reminderDateTime.setDate(reminderDateTime.getDate());
    reminderDateTime.setHours(7, 0, 0, 0);

    const formattedReminderDateTime = reminderDateTime.toISOString().slice(0, 16);
    const automatic_reminder_datetime = form.automatic_reminder ? formattedReminderDateTime : null;
    const finance_reminder_datetime = form.sync_with_finance ? formattedReminderDateTime : null;

    // Usa o start_time e end_time do primeiro agendamento do reviewDataRef
    const appointment_start = appointmentGenerationStore.review_data.default_start_time;
    const appointment_end = appointmentGenerationStore.review_data.default_end_time;

    generatedAppointments.value.push({
        date: newDate.toISOString().split('T')[0],
        start_time: appointment_start,
        end_time: appointment_end,
        automatic_reminder_datetime,
        finance_reminder_datetime,
        meet: hasGoogleCalendarIntegration.value && form.meet_conference ? true : false,
        showDetails: false,
    });

    if (form.appointment_type === 'package') {
        form.package_price = generatedAppointments.value.length * form.session_price;
    }
}

function regenerateAppointmentsByRecurrence(recurrence) {
    // Se não houver nenhuma sessão ou não tiver recorrência definida, retorna
    if (generatedAppointments.value.length === 0 || recurrence === 'custom') {
        return;
    }

    // Pega a primeira sessão como referência
    const firstAppointment = generatedAppointments.value[0];

    // Se a primeira sessão não tiver data, não podemos continuar
    if (!firstAppointment.date) {
        toast.error('Por favor, defina a data da primeira sessão antes de configurar a recorrência');
        return;
    }

    // Limpa todas as sessões exceto a primeira
    generatedAppointments.value = [firstAppointment];

    let recurrenceInterval = 0;
    let firstDate = new Date(firstAppointment.date);
    firstDate.setDate(firstDate.getDate() + 1);
    switch (recurrence) {
        case 'weekly':
            generateWeeklyAppointments(firstDate, firstAppointment);
            break;

        case 'biweekly':
            generateBiweeklyAppointments(firstDate, firstAppointment);
            break;

        case 'monthly':
            // Recorrência mensal - até o final do ano
            generateMonthlyAppointments(firstDate, firstAppointment);
            break;
    }
}

// Função auxiliar para gerar sessões semanais
function generateWeeklyAppointments(firstDate, firstAppointment) {
    const year = firstDate.getFullYear();
    const month = firstDate.getMonth();
    const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
    let recurrenceInterval = 7;

    // Data atual para iteração, começando 7 dias após a primeira data
    let currentDate = new Date(firstDate);
    currentDate.setDate(currentDate.getDate() + recurrenceInterval);

    // Enquanto ainda estivermos no mesmo mês
    while (currentDate.getMonth() === month) {
        // Se passamos do último dia do mês, paramos
        if (currentDate.getDate() > lastDayOfMonth) {
            break;
        }

        // Cria uma nova sessão baseada na primeira, mas com data atualizada
        const newAppointment = { ...JSON.parse(JSON.stringify(firstAppointment)) };
        newAppointment.date = formatDateForInput(currentDate);
        newAppointment.showDetails = false;
        newAppointment.errors = {};

        // Adiciona à lista de sessões
        generatedAppointments.value.push(newAppointment);

        // Avança para a próxima semana
        currentDate.setDate(currentDate.getDate() + recurrenceInterval);
    }
}

// Função auxiliar para gerar sessões quinzenais
function generateBiweeklyAppointments(firstDate, firstAppointment) {
    const year = firstDate.getFullYear();
    const month = firstDate.getMonth();
    const lastDayOfMonth = new Date(year, month + 1, 0).getDate();
    let recurrenceInterval = 14;

    // Data atual para iteração, começando 14 dias após a primeira data
    let currentDate = new Date(firstDate);
    currentDate.setDate(currentDate.getDate() + recurrenceInterval);

    // Enquanto ainda estivermos no mesmo mês
    while (currentDate.getMonth() === month) {
        // Se passamos do último dia do mês, paramos
        if (currentDate.getDate() > lastDayOfMonth) {
            break;
        }

        // Cria uma nova sessão baseada na primeira, mas com data atualizada
        const newAppointment = { ...JSON.parse(JSON.stringify(firstAppointment)) };
        newAppointment.date = formatDateForInput(currentDate);
        newAppointment.showDetails = false;
        newAppointment.errors = {};

        // Adiciona à lista de sessões
        generatedAppointments.value.push(newAppointment);

        // Avança para 2 semanas depois
        currentDate.setDate(currentDate.getDate() + recurrenceInterval);
    }
}

// Função auxiliar para gerar sessões mensais
function generateMonthlyAppointments(firstDate, firstAppointment) {
    const year = firstDate.getFullYear();
    const targetDayOfWeek = firstDate.getDay(); // 0-6 (Domingo-Sábado)
    const weekOfMonth = Math.ceil((firstDate.getDate() - targetDayOfWeek) / 7);

    let month = firstDate.getMonth() + 1;
    // Começamos pelo próximo mês e vamos até dezembro
    for (month; month <= 11; month++) {
        // Encontrar o primeiro dia do mês
        const firstDayOfMonth = new Date(year, month, 1);

        // Encontrar o primeiro dia da semana alvo no mês
        let targetDate = new Date(firstDayOfMonth);
        while (targetDate.getDay() !== targetDayOfWeek) {
            targetDate.setDate(targetDate.getDate() + 1);
        }

        // Avançar para a semana correta do mês
        targetDate.setDate((targetDate.getDate()) + (weekOfMonth) * 7);

        // Criar nova sessão
        const newAppointment = { ...JSON.parse(JSON.stringify(firstAppointment)) };
        newAppointment.date = formatDateForInput(targetDate);
        newAppointment.showDetails = false;
        newAppointment.errors = {};

        // Adicionar à lista de sessões
        generatedAppointments.value.push(newAppointment);
    }
}

// Função auxiliar para formatar uma data como string no formato YYYY-MM-DD
function formatDateForInput(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function saveAppointments() {
    loadingSaveAppointments.value = true;

    form.post(route('sessions.store'), {
        onSuccess: (response) => {
            if (response.props.flash.success) {
                toast.success(response.props.flash.success);
                appointmentGenerationStore.setIsGenerating(false);
                appointmentGenerationStore.setExistingReview(false);
                appointmentGenerationStore.setReviewData(null);
            } else {
                toast.error('Eita... Parece que ocorreu um erro ao criar as sessões. \n\nPor favor, tente novamente.');
            }
        },
        onError: (errors) => {
            // console.log(errors);
            if (Object.keys(errors).length > 1) {
                toast.error('Oops! Parece que alguns campos estão inválidos. Corrija-os para criar as sessões.', {
                    position: "top-right",
                    autoClose: 10000,
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                });
            } else {
                const errorMessages = Object.values(errors).flat();
                if (errorMessages.length > 1) {
                    toast.error('Oops! \n' + errorMessages.join(', '), {
                        position: "top-right",
                        autoClose: 10000,
                        hideProgressBar: false,
                        closeOnClick: true,
                        pauseOnHover: true,
                    });
                } else {
                    // Verifica se existe uma mensagem de erro genérica
                    const errorMessage = Object.keys(errors)[0];
                    toast.error('Oops! \n' + errorMessage, {
                        position: "top-right",
                        autoClose: 10000,
                        hideProgressBar: false,
                        closeOnClick: true,
                        pauseOnHover: true,
                    });
                }
            }
        },
        onFinish: () => {
            loadingSaveAppointments.value = false;
        }
    });
}

function goBack() {
    if (existingReviewRef.value) {
        patient_id.value = appointmentGenerationStore.patient_id;
    }

    if (currentStep.value === 3) {
        currentStep.value = 2;
    } else if (currentStep.value === 2) {
        currentStep.value = 1;
    }
}

function getMobileWindowSize() {
    return Math.min(window.innerWidth * 0.95, 400);
}

function updateGameSize() {
    gameSize.value = Math.min(window.innerWidth * 0.95, 400);
}

function updatePromptForPatient() {
    if (appointmentGenerationStore.selectedPatient) {
        patient.value = appointmentGenerationStore.selectedPatient;
        description.value = "Instrua a Aura Intelligence";

        const recurrence = appointmentGenerationStore.selectedPatient.settings?.recurrence;
        if (recurrence === 'weekly') {
            prompt.value = `Crie sessões com recorrência semanal para ${patient.value.name},`;
        } else if (recurrence === 'monthly') {
            prompt.value = `Crie sessões com recorrência mensal para ${patient.value.name},`;
        } else if (recurrence === 'biweekly') {
            prompt.value = `Crie sessões com recorrência quinzenal para ${patient.value.name},`;
        } else if (recurrence === 'custom') {
            prompt.value = `Crie uma sessão única para ${patient.value.name},`;
        } else if (recurrence === 'custom') {
            prompt.value = `Crie sessões com recorrência personalizada para ${patient.value.name},`;
        } else {
            prompt.value = `Crie sessões com recorrência semanal para ${patient.value.name},`;
        }

        const nextMonth = new Date();
        nextMonth.setMonth(nextMonth.getMonth() + 1);
        nextMonth.setDate(1);
        const formattedDate = nextMonth.toLocaleDateString('pt-BR');

        // Primeira letra em maiúscula
        prompt.value += ` agendando a primeira para o dia ${formattedDate}`;

        if (patient.value.settings && patient.value.settings.appointment_start) {
            prompt.value += `, às ${patient.value.settings.appointment_start}`;

            if (patient.value.settings.appointment_end) {
                prompt.value += `, terminando às ${patient.value.settings.appointment_end}.`;
            }
        }

        prompt.value += ` O valor de cada sessão é de R$ ${patient.value.settings.value} e quero que`;

        if (hasGoogleCalendarIntegration.value) {
            prompt.value += ' sincronize com o Google Agenda, gere um link do Google Meet para cada sessão, e crie as cobranças correspondentes.';
        } else {
            prompt.value += ' crie as cobranças correspondentes às sessões.';
        }
    }
}

function processExistingReviewData(reviewData) {
    try {
        if (!reviewData) {
            reviewData = appointmentGenerationStore.reviewData;
            return;
        }

        if (reviewData.patient_id) {
            form.patient_id = reviewData.patient_id;
            patient_id.value = reviewData.patient_id.toString();
            appointmentGenerationStore.setSelectedPatient(props.patients.find(p => p.id.toString() === patient_id.value));
        }

        form.appointment_type = reviewData.appointment_type || 'individual';
        form.default_start_time = reviewData.default_start_time || '';
        form.default_end_time = reviewData.default_end_time || '';
        form.recurrence = reviewData.recurrence || 'weekly';
        form.session_price = reviewData.value || reviewData.session_price || '';
        form.package_price = reviewData.package_price || '';
        form.package_charge_date = reviewData.package_charge_date || '';
        form.package_charge_follow_up_date = reviewData.package_charge_follow_up_date || '';
        form.package_charge_due_date = reviewData.package_charge_due_date || '';
        
        // console.log('processExistingReviewData - package_charge_follow_up_date:', {
        //     fromReviewData: reviewData.package_charge_follow_up_date,
        //     inForm: form.package_charge_follow_up_date
        // });

        if (reviewData.appointments && Array.isArray(reviewData.appointments)) {
            generatedAppointments.value = reviewData.appointments.map((app, index) => {
                return {
                    date: app.date || '',
                    start_time: app.start_time || '',
                    end_time: app.end_time || '',
                    automatic_reminder_datetime: form.automatic_reminder ? (app.automatic_reminder_datetime || null) : null,
                    finance_reminder_datetime: form.sync_with_finance ? (app.finance_reminder_datetime || null) : null,
                    meet: hasGoogleCalendarIntegration.value ? (app.meet !== undefined ? app.meet : form.meet_conference) : false,
                    showDetails: index === 0
                };
            });
        } else if (reviewData.default_start_time && reviewData.default_end_time) {
            const today = new Date();
            const formattedDate = today.toISOString().split('T')[0];

            generatedAppointments.value = [{
                date: formattedDate,
                start_time: reviewData.default_start_time,
                end_time: reviewData.default_end_time,
                automatic_reminder_datetime: null,
                finance_reminder_datetime: null,
                meet: hasGoogleCalendarIntegration.value ? form.meet_conference : false,
                showDetails: true
            }];
        }

        if (reviewData.google_calendar_sync_enabled !== undefined) {
            form.google_calendar_sync_enabled = hasGoogleCalendarIntegration.value ? reviewData.google_calendar_sync_enabled : false;
        } else {
            form.google_calendar_sync_enabled = hasGoogleCalendarIntegration.value;
        }

        if (reviewData.meet_conference !== undefined) {
            form.meet_conference = hasGoogleCalendarIntegration.value ? reviewData.meet_conference : false;
        } else {
            form.meet_conference = false;
        }

        if (reviewData.sync_with_finance !== undefined) {
            form.sync_with_finance = reviewData.sync_with_finance;
        }

        if (reviewData.automatic_reminder !== undefined) {
            form.automatic_reminder = reviewData.automatic_reminder;
        }

        form.appointments = generatedAppointments.value.map(appointment => ({
            date: appointment.date,
            start_time: appointment.start_time,
            end_time: appointment.end_time,
            automatic_reminder_datetime: appointment.automatic_reminder_datetime,
            finance_reminder_datetime: appointment.finance_reminder_datetime,
            // charge_followup_datetime: appointment.charge_followup_datetime,
            charge_due_date: appointment.charge_due_date,
            meet: appointment.meet,
        }));

    } catch (error) {
        console.error('Erro ao processar dados de revisão existentes:', error);
        toast.error('Erro ao processar dados de revisão');
    }
}

function processAppointmentData(appointmentData) {
    if (!appointmentData) return;

    form.patient_id = patient_id.value;
    appointmentGenerationStore.setSelectedPatient(props.patients.find(p => p.id.toString() === patient_id.value));

    if (appointmentData.appointment_type) {
        form.appointment_type = appointmentData.appointment_type;
    }

    if (appointmentData.default_start_time) {
        form.default_start_time = appointmentData.default_start_time;
    }

    if (appointmentData.default_end_time) {
        form.default_end_time = appointmentData.default_end_time;
    }

    if (appointmentData.recurrence) {
        form.recurrence = appointmentData.recurrence;
    }

    if (appointmentData.value) {
        form.session_price = appointmentData.value;
    }

    if (appointmentData.package_price) {
        form.package_price = appointmentData.package_price;
    }

    if (appointmentData.package_charge_date) {
        form.package_charge_date = appointmentData.package_charge_date;
    }

    if (appointmentData.package_charge_follow_up_date) {
        form.package_charge_follow_up_date = appointmentData.package_charge_follow_up_date;
    }

    if (appointmentData.package_charge_due_date) {
        form.package_charge_due_date = appointmentData.package_charge_due_date;
    }

    if (appointmentData.appointments && Array.isArray(appointmentData.appointments)) {
        generatedAppointments.value = appointmentData.appointments.map((app, index) => {
            const automatic_reminder_datetime = form.automatic_reminder ? (app.automatic_reminder_datetime || '') : null;
            const finance_reminder_datetime = form.sync_with_finance ? (app.finance_reminder_datetime || '') : null;

            return {
                date: app.date || '',
                start_time: app.start_time || '',
                end_time: app.end_time || '',
                automatic_reminder_datetime,
                finance_reminder_datetime,
                meet: app.meet !== undefined ? app.meet : form.meet_conference,
                showDetails: index === 0
            };
        });
    }

    if (appointmentData.google_calendar_sync_enabled !== undefined) {
        form.google_calendar_sync_enabled = appointmentData.google_calendar_sync_enabled;
    }

    if (appointmentData.meet_conference !== undefined) {
        form.meet_conference = appointmentData.meet_conference;
    }

    if (appointmentData.sync_with_finance !== undefined) {
        form.sync_with_finance = appointmentData.sync_with_finance;
    }

    if (appointmentData.automatic_reminder !== undefined) {
        form.automatic_reminder = appointmentData.automatic_reminder;
    }
}

function handleFormUpdate(update) {
    if (update.property === 'meet_conference') {
        form.meet_conference = update.value;
    } else if (update.property === 'appointments_meet') {
        generatedAppointments.value.forEach(app => {
            app.meet = update.value;
        });
    }
}

onMounted(() => {
    //console.log(appointmentGenerationStore.existing_review);

    // Força a inicialização do package_charge_follow_up_date quando o tipo de appointment é package
    if (form.appointment_type === 'package' && generatedAppointments.value.length > 0 && generatedAppointments.value[0].date) {
        const firstAppointmentDate = new Date(generatedAppointments.value[0].date);
        const [year, month, day] = firstAppointmentDate.toISOString().split('T')[0].split('-');
        
        // Define as datas
        const followUpDate = new Date(year, month - 1, 12);
        followUpDate.setHours(7, 0, 0, 0);
        form.package_charge_follow_up_date = followUpDate.toISOString().slice(0, 16);
    }

    updateGameSize();
    window.addEventListener('resize', updateGameSize);

    // if (!hasGoogleCalendarIntegration.value && !props.is_generating) {
    //     toast.warning('Você não está integrado ao Google Agenda. Algumas funcionalidades estarão limitadas.', {
    //         position: "top-right",
    //         autoClose: 8000,
    //         hideProgressBar: false,
    //         closeOnClick: true,
    //         pauseOnHover: true,
    //     });
    // }

    if (existingReviewRef.value) {
        appointmentGenerationStore.setExistingReview(true);
        appointmentGenerationStore.setReviewData(props.reviewData);

        if (reviewDataRef.value && reviewDataRef.value.patient_id) {
            patient_id.value = reviewDataRef.value.patient_id.toString();
            appointmentGenerationStore.setSelectedPatient(props.patients.find(p => p.id.toString() === patient_id.value));

            const selectedPatient = appointmentGenerationStore.selectedPatient;
            if (selectedPatient) {
                patient.value = selectedPatient;
                description.value = `Revise os agendamentos de ${selectedPatient.name}`;
                updatePromptForPatient(patient_id.value);
            } else {
                console.warn(`Paciente com ID ${patient_id.value} não encontrado nos dados disponíveis`);
            }
        } else {
            console.warn('reviewData não contém um patient_id válido');
        }

        if (reviewDataRef.value && reviewDataRef.value.prompt) {
            prompt.value = reviewDataRef.value.prompt;
        }

        processExistingReviewData(reviewDataRef.value);
        currentStep.value = 3;
    } else {
        if (props.selectedPatientId) {
            appointmentGenerationStore.setSelectedPatient(props.patients.find(p => p.id.toString() === props.selectedPatientId));
            patient_id.value = appointmentGenerationStore.selectedPatient.id.toString();
        } else if (props.patient_id) {
            appointmentGenerationStore.setSelectedPatient(props.patients.find(p => p.id.toString() === patient_id.value));
            patient_id.value = appointmentGenerationStore.selectedPatient.id.toString();
        }

        if (props.appointmentData) {
            processAppointmentData(props.appointmentData);
            currentStep.value = 2;
        }
    }

    configureEchoListeners();
});

onUnmounted(() => {
    window.removeEventListener('resize', updateGameSize);

    const echo = window.Echo;
    if (echo) {
        echo.leave(`user.${user.id}`);
    }
});

function goToPrompt() {
    if (!patient_id.value) {
        toast.error('Por favor, selecione um paciente antes de continuar');
        return;
    }
    // Atualize o prompt padrão com base no paciente selecionado
    updatePromptForPatient(patient_id.value);
    currentStep.value = 2;
}

// Adicione esta função para limpar o paciente selecionado
function clearSelectedPatient() {
    patient_id.value = '';
    // Também limpe o prompt para evitar inconsistências
    prompt.value = 'Crie sessões com recorrência semanal para o (a) paciente.';
    // Resetar a descrição
    description.value = 'Selecione um paciente para continuar';
    // Se estiver no passo 2, volte para o passo 1
    if (currentStep.value === 2) {
        currentStep.value = 1;
    }
}

const connectGoogleCalendarLaterRef = ref(user.connect_google_calendar_later);
function connectGoogleCalendarLater() {
    connectGoogleCalendarLaterRef.value = true;
    router.put(route('users.update.connectGoogleCalendarLater', user.id));
}

appointmentGenerationStore.setIsGenerating(false);

</script>

<template>
    <AuthenticatedLayout title="Criar Sessões">
        <template #header>
            <div class="max-w-3xl mx-auto space-y-4">
                <div class="flex flex-row items-center justify-between gap-4">
                    <div class="flex flex-col justify-start space-y-2">
                        <div class="flex items-center gap-2">
                            <div>
                                <RedirectBackButton v-if="currentStep == 1" type="left" :outline="false"
                                    :route="route('sessions.create')" />
                                <button v-else @click="goBack" variant="secondary" title="Voltar"
                                    class="rounded-full bg-gray-200 dark:bg-dark-eval-1 p-2 dark:hover:bg-dark-eval-2 hover:bg-gray-300 transition duration-300">
                                    <ArrowLeftIcon class="size-5 text-gray-500 dark:text-gray-400" />
                                </button>
                            </div>
                            <small v-if="currentStep > 1 && !appointmentGenerationStore.isGenerating">
                                {{ currentStep == 2 ? 'Escolher paciente' : 'Instruções' }}
                            </small>
                        </div>
                    </div>

                    <div v-if="currentStep == 1 && !appointmentGenerationStore.isGenerating" class="flex items-center justify-end gap-2">
                        <!-- Botão para adicionar paciente -->
                        <PatientCreate :show="showModal" @close="true" />
                    </div>
                </div>
            </div>
        </template>

        <div class="max-w-3xl mx-auto space-y-4">
            <!-- Alerta para usuários sem integração com Google -->
            <div v-if="!hasGoogleCalendarIntegration && !isLoading && !connectGoogleCalendarLaterRef"
                class="bg-amber-50 dark:bg-amber-800/30 rounded-2xl shadow-md p-4 mb-8 space-y-4">
                <div class="flex flex-row items-center gap-3">
                    <div class="flex-shrink-0 bg-yellow-200 dark:bg-yellow-800 rounded-lg p-3">
                        <svg class="h-6 w-6 text-yellow-500 dark:text-yellow-300" xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                            <path fill-rule="evenodd"
                                d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                clip-rule="evenodd" />
                        </svg>
                    </div>
                    <div class="flex-grow space-y-1">
                        <h3 class="text-sm font-medium text-yellow-800 dark:text-yellow-400">Integração pendente.</h3>
                        <p class="text-xs text-yellow-700 dark:text-yellow-200">Ainda faltam algumas configurações...
                        </p>
                    </div>
                </div>
                <p class="text-xs text-yellow-800 dark:text-yellow-400">
                    Conecte sua conta Aura ao Google Agenda para aproveitar ao máximo essa funcionalidade.
                </p>

                <div class="w-full grid grid-cols-2 gap-4">
                    <button @click="connectGoogleCalendarLater" class="flex items-center justify-center gap-3 p-2 rounded-xl transition-all duration-300 
                        dark:bg-gray-600 dark:hover:bg-gray-700 
                        bg-gray-500 hover:bg-gray-600 
                        text-white shadow-md hover:shadow-lg transform hover:-translate-y-0.5 w-full">
                        Conectar mais tarde
                    </button>

                    <a :href="route('google.calendar.redirect')" class="flex items-center justify-center gap-3 p-2 rounded-xl transition-all duration-300 
                        dark:bg-aura_blue-main dark:hover:bg-aura_blue-dark 
                        bg-indigo-500 hover:bg-aura_blue-main 
                        text-white shadow-md hover:shadow-lg transform hover:-translate-y-0.5 w-full"
                        :title="user.google_calendar_access_token ? 'Google Calendar Conectado' : 'Conectar Google Calendar'">
                        <svg xmlns="http://www.w3.org/2000/svg" class="size-5" preserveAspectRatio="xMidYMid"
                            viewBox="0 0 256 262" id="google">
                            <path fill="#FFFFFF"
                                d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027">
                            </path>
                            <path fill="#FFFFFF"
                                d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1">
                            </path>
                            <path fill="#FFFFFF"
                                d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782">
                            </path>
                            <path fill="#FFFFFF"
                                d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251">
                            </path>
                        </svg>
                        <span class="font-medium">
                            {{ user.google_calendar_access_token ? 'Conectado' : 'Conectar Google Calendar' }}
                        </span>
                        <div v-if="user.google_calendar_access_token" class="flex-shrink-0 ml-1">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                                class="size-5 text-green-300">
                                <path fill-rule="evenodd"
                                    d="M8.603 3.799A4.49 4.49 0 0 1 12 2.25c1.357 0 2.573.6 3.397 1.549a4.49 4.49 0 0 1 3.498 1.307 4.491 4.491 0 0 1 1.307 3.497A4.49 4.49 0 0 1 21.75 12a4.49 4.49 0 0 1-1.549 3.397 4.491 4.491 0 0 1-1.307 3.497 4.491 4.491 0 0 1-3.497 1.307A4.49 4.49 0 0 1 12 21.75a4.49 4.49 0 0 1-3.397-1.549 4.49 4.49 0 0 1-3.498-1.306 4.491 4.491 0 0 1-1.307-3.498A4.49 4.49 0 0 1 2.25 12c0-1.357.6-2.573 1.549-3.397a4.49 4.49 0 0 1 1.307-3.497 4.49 4.49 0 0 1 3.497-1.307Zm7.007 6.387a.75.75 0 1 0-1.22-.872l-3.236 4.53L9.53 12.22a.75.75 0 0 0-1.06 1.06l2.25 2.25a.75.75 0 0 0 1.14-.094l3.75-5.25Z"
                                    clip-rule="evenodd" />
                            </svg>
                        </div>
                    </a>
                </div>
            </div>

            <!-- Jogo da cobrinha durante o carregamento -->
            <div v-show="appointmentGenerationStore.isGenerating || showGame"
                class="space-y-4 max-w-full overflow-hidden">
                <div class="text-center py-2 space-y-4">
                    <div class="inline-block animate-pulse bg-indigo-500 rounded-full p-1.5 sm:p-2 text-white">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-6">
                            <path fill-rule="evenodd"
                                d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z"
                                clip-rule="evenodd" />
                        </svg>
                    </div>
                    <h3 class="text-lg sm:text-xl font-semibold text-gray-800 dark:text-gray-200 mb-1 sm:mb-2">
                        Gerando Agendamentos<span class="loading-dots"><span>.</span><span>.</span><span>.</span></span>
                    </h3>

                    <div class="relative mb-6">
                        <h2 class="text-2xl sm:text-3xl font-bold text-center uppercase tracking-wider">
                            <span
                                class="bg-clip-text text-transparent bg-gradient-to-r from-purple-500 to-pink-500 drop-shadow-[0_0_6px_rgba(159,0,191,0.5)]">SNAKE
                                ARCADE</span>
                        </h2>
                        <p class="text-sm text-center text-gray-400 mt-1">Divirta-se enquanto a Aura Intelligence trabalha</p>
                        <div class="mt-2 bg-purple-900/10 dark:bg-purple-900/20 border border-purple-300/20 dark:border-purple-700/30 rounded-lg p-2 max-w-md mx-auto">
                            <div class="flex items-center space-x-2">
                                <div class="flex-shrink-0">
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" class="size-4 text-purple-400">
                                        <path fill-rule="evenodd" d="M2.25 12c0-5.385 4.365-9.75 9.75-9.75s9.75 4.365 9.75 9.75-4.365 9.75-9.75 9.75S2.25 17.385 2.25 12zm11.378-3.917c-.89-.777-2.366-.777-3.255 0a.75.75 0 01-.988-1.129c1.454-1.272 3.776-1.272 5.23 0 1.513 1.324 1.513 3.518 0 4.842a3.75 3.75 0 01-.837.552c-.676.328-1.028.774-1.028 1.152v.75a.75.75 0 01-1.5 0v-.75c0-1.279 1.06-2.107 1.875-2.502.182-.088.351-.199.503-.331.83-.727.83-1.857 0-2.584zM12 18a.75.75 0 100-1.5.75.75 0 000 1.5z" clip-rule="evenodd" />
                                    </svg>
                                </div>
                                <p class="text-xs text-purple-600 dark:text-purple-300">
                                    Clique no botão "JOGAR" ou pressione as setas no teclado para começar
                                </p>
                            </div>
                        </div>
                    </div>

                    <!-- Pontuação do jogo movida para fora da tela do jogo -->
                    <div class="text-center mb-2 space-y-4">
                        <p
                            class="inline-block bg-gradient-to-r from-purple-900 to-purple-700 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg shadow-purple-500/30 border-2 border-purple-500/30">
                            SCORE: <span class="text-yellow-300 ml-1">{{ snakeScore }}</span>
                        </p>
                    </div>

                    <div class="flex flex-col items-center justify-center">
                        <!-- Responsivo para diferentes tamanhos de tela -->
                        <div
                            class="w-full max-w-[95vw] sm:max-w-[400px] aspect-square relative bg-gradient-to-br from-gray-900 to-slate-800 flex items-center justify-center rounded-lg overflow-hidden shadow-xl shadow-purple-900/20 border-2 border-purple-500/20">
                            <SnakeGame ref="snakeGameRef" :width="gameSize" :height="gameSize" :speed="10"
                                @score-change="updateSnakeScore" class="mx-auto" />
                        </div>

                        <!-- Controles touch para dispositivos móveis - melhorados -->
                        <div class="sm:hidden mt-4 w-full flex flex-col items-center justify-center">
                            <p
                                class="text-sm text-center text-white bg-purple-800 bg-opacity-70 px-3 py-1 rounded-full mb-3 shadow-lg shadow-purple-900/30">
                                Controles da cobra
                            </p>
                            <div class="grid grid-cols-3 gap-3">
                                <div></div>
                                <button @click="snakeGameRef?.moveUp()"
                                    class="bg-purple-700 hover:bg-purple-600 rounded-lg p-3 transform hover:scale-105 active:scale-95 transition-all duration-150 shadow-lg hover:shadow-purple-500/50 border-2 border-purple-500/30 active:bg-purple-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7 text-white drop-shadow-md"
                                        fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                                            d="M5 15l7-7 7 7" />
                                    </svg>
                                </button>
                                <div></div>
                                <button @click="snakeGameRef?.moveLeft()"
                                    class="bg-purple-700 hover:bg-purple-600 rounded-lg p-3 transform hover:scale-105 active:scale-95 transition-all duration-150 shadow-lg hover:shadow-purple-500/50 border-2 border-purple-500/30 active:bg-purple-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7 text-white drop-shadow-md"
                                        fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                                            d="M15 19l-7-7 7-7" />
                                    </svg>
                                </button>
                                <button @click="snakeGameRef?.startGame()"
                                    class="bg-green-600 hover:bg-green-500 rounded-lg p-3 transform hover:scale-110 transition-all duration-200 shadow-lg hover:shadow-green-500/50 border-2 border-green-500/30 animate-pulse active:bg-green-400">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8 text-white drop-shadow-md"
                                        fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                                            d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                                            d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </button>
                                <button @click="snakeGameRef?.moveRight()"
                                    class="bg-purple-700 hover:bg-purple-600 rounded-lg p-3 transform hover:scale-105 active:scale-95 transition-all duration-150 shadow-lg hover:shadow-purple-500/50 border-2 border-purple-500/30 active:bg-purple-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7 text-white drop-shadow-md"
                                        fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                                            d="M9 5l7 7-7 7" />
                                    </svg>
                                </button>
                                <div></div>
                                <button @click="snakeGameRef?.moveDown()"
                                    class="bg-purple-700 hover:bg-purple-600 rounded-lg p-3 transform hover:scale-105 active:scale-95 transition-all duration-150 shadow-lg hover:shadow-purple-500/50 border-2 border-purple-500/30 active:bg-purple-500">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7 text-white drop-shadow-md"
                                        fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"
                                            d="M19 9l-7 7-7-7" />
                                    </svg>
                                </button>
                                <div></div>
                            </div>
                            
                            <!-- Dica para dispositivos móveis -->
                            <div class="mt-3 text-center">
                                <p class="text-xs text-gray-400">
                                    Dica: Toque no <span class="text-green-400">botão verde</span> para iniciar o jogo
                                </p>
                            </div>
                        </div>
                        
                        <!-- Instruções para desktop (apenas visível em telas maiores) -->
                        <div class="hidden sm:block mt-3 bg-gray-100 dark:bg-gray-800 rounded-lg p-3 text-center max-w-xs">
                            <p class="text-sm text-gray-600 dark:text-gray-300 font-medium">Controles no teclado:</p>
                            <div class="flex justify-center gap-1 mt-2">
                                <div class="flex flex-col items-center">
                                    <div class="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center text-gray-700 dark:text-gray-300 font-bold">↑</div>
                                    <div class="flex mt-1">
                                        <div class="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center text-gray-700 dark:text-gray-300 font-bold">←</div>
                                        <div class="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center text-gray-700 dark:text-gray-300 font-bold mx-1">↓</div>
                                        <div class="w-8 h-8 bg-gray-200 dark:bg-gray-700 rounded flex items-center justify-center text-gray-700 dark:text-gray-300 font-bold">→</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div v-show="!appointmentGenerationStore.isGenerating" class="w-full space-y-4">
                <!-- Barra de progresso atualizada para três etapas -->
                <div class="pb-2">
                    <div class="flex items-center justify-between">
                        <div class="flex items-center flex-col space-y-1 cursor-pointer ">
                            <div class="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full"
                                :class="currentStep >= 1 ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white' : 'bg-gray-200 text-gray-600 dark:text-gray-400'">
                                <span class="text-sm sm:text-base">1</span>
                            </div>
                            <div class="text-xs sm:text-sm font-medium"
                                :class="currentStep >= 1 ? 'text-blue-500' : 'text-gray-500'">
                                Paciente
                            </div>
                        </div>
                        <div class="flex-1 h-1 mx-2 sm:mx-4"
                            :class="currentStep >= 2 ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700' : 'bg-gray-200 dark:bg-dark-eval-2'">
                        </div>
                        <div class="flex items-center flex-col space-y-1 cursor-pointer">
                            <div class="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full"
                                :class="currentStep >= 2 ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white' : 'bg-gray-200 text-gray-600 dark:text-gray-400 dark:bg-dark-eval-2'">
                                <span class="text-sm sm:text-base">2</span>
                            </div>
                            <div class="text-xs sm:text-sm font-medium"
                                :class="currentStep >= 2 ? 'text-blue-500' : 'text-gray-500'">
                                Instruções
                            </div>
                        </div>
                        <div class="flex-1 h-1 mx-2 sm:mx-4"
                            :class="currentStep >= 3 ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700' : 'bg-gray-200 dark:bg-dark-eval-2'">
                        </div>
                        <div class="flex items-center flex-col space-y-1 cursor-pointer">
                            <div class="flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full"
                                :class="currentStep >= 3 ? 'bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 text-white' : 'bg-gray-200 text-gray-600 dark:text-gray-400 dark:bg-dark-eval-2'">
                                <span class="text-sm sm:text-base">3</span>
                            </div>
                            <div class="text-xs sm:text-sm font-medium"
                                :class="currentStep >= 3 ? 'text-blue-500' : 'text-gray-500'">
                                Revisar
                            </div>
                        </div>
                    </div>
                </div>

                <div class="">
                    <!-- Passo 1: Seleção do paciente -->
                    <div v-if="currentStep === 1" class="space-y-4">
                        <!-- Cabeçalho da primeira etapa -->
                        <div class="flex items-center">
                            <h3 class="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-100">
                                Selecione um paciente
                            </h3>
                        </div>

                        <!-- Seletor de pacientes -->
                        <div class="space-y-2 mb-4">
                            <div class="relative">
                                <div class="relative">
                                    <InputIconWrapper>
                                        <template #icon>
                                            <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400"
                                                fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                                            </svg>
                                        </template>
                                        <Input withIcon :disabled="isLoading" type="text" v-model="searchQuery"
                                            placeholder="Digite o nome de quem deseja agendar" class="w-full p-3"
                                            rounded="2xl" shadow="sm"
                                            :class="{ 'opacity-50 cursor-not-allowed': isLoading }" />
                                    </InputIconWrapper>
                                </div>

                                <div v-if="showSearchResults && filteredPatients.length > 0"
                                    class="text-sm absolute z-10 mt-1 w-full bg-white dark:bg-dark-eval-0 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                                    <ul class="py-1">
                                        <li v-for="patient in filteredPatients" :key="patient.id"
                                            @click="selectPatient(patient.id)"
                                            class="px-3 py-2 cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200">
                                            {{ patient.name }}
                                        </li>
                                    </ul>
                                </div>

                                <div v-if="showSearchResults && filteredPatients.length === 0 && searchQuery"
                                    class="absolute z-10 mt-1 w-full bg-white dark:bg-dark-eval-0 border border-gray-300 dark:border-gray-600 rounded-lg shadow-lg">
                                    <div class="px-3 py-2 text-gray-500 dark:text-gray-400 text-center text-sm">
                                        Nenhum paciente encontrado
                                    </div>
                                </div>
                            </div>

                            <!-- Exibir paciente selecionado com animação de tremida e botão para remover -->
                            <div v-if="patient_id && appointmentGenerationStore.selectedPatient"
                                class="mt-4 flex items-center ">
                                <div class="w-full rounded-lg flex items-center justify-between p-2 px-3 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 text-sm"
                                    ref="patientTagRef">
                                    <span>Paciente: {{ appointmentGenerationStore.selectedPatient.name }}</span>
                                    <button @click="clearSelectedPatient"
                                        class="ml-2 text-indigo-600 dark:text-indigo-300 hover:text-indigo-800 dark:hover:text-indigo-100 focus:outline-none">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none"
                                            viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M6 18L18 6M6 6l12 12" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- Botão para avançar -->
                        <div class="flex justify-end mt-6">
                            <Button @click="goToPrompt"
                                class="w-full sm:w-auto flex items-center justify-center space-x-2 bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-700 hover:to-blue-700 px-4 py-3 sm:py-2 text-sm sm:text-base rounded-lg"
                                :disabled="isLoading || !patient_id">
                                <span>Continuar</span>
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 sm:h-5 sm:w-5 ml-1" fill="none"
                                    viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M9 5l7 7-7 7" />
                                </svg>
                            </Button>
                        </div>
                    </div>

                    <!-- Passo 2: Entrada de prompt para a IA -->
                    <div v-if="currentStep === 2" class="space-y-4">
                        <!-- Cabeçalho da terceira etapa -->
                        <div class="flex items-center">
                            <h3 class="text-base sm:text-lg font-semibold text-gray-700 dark:text-gray-100">
                                {{ description }}
                            </h3>
                        </div>

                        <!-- Informação do paciente selecionado -->
                        <div class="bg-white dark:bg-dark-eval-1 rounded-2xl p-3 shadow-md">
                            <div class="flex items-center">
                                <div
                                    class="w-10 h-10 bg-gray-100 dark:bg-dark-eval-2 rounded-lg flex items-center justify-center text-gray-600 dark:text-gray-300">
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none"
                                        viewBox="0 0 24 24" stroke="currentColor">
                                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                            d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                    </svg>
                                </div>
                                <div class="ml-3">
                                    <p class="text-sm text-gray-600 dark:text-gray-400">Paciente:</p>
                                    <p class="font-medium text-gray-900 dark:text-gray-100">{{
                                        appointmentGenerationStore.selectedPatient.name }}
                                    </p>
                                </div>
                                <button @click="currentStep = 1"
                                    class="ml-auto mr-2 text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-300">
                                    Alterar
                                </button>
                            </div>
                        </div>

                        <!-- Área do prompt -->
                        <div class="rounded-lg pt-1 space-y-2">
                            <Label for="prompt">O que deseja que a AI faça por você?</Label>
                            <div class="relative">
                                <textarea v-model="prompt" :disabled="isLoading"
                                    class="w-full shadow-md border border-gray-300 dark:border-gray-600 rounded-2xl p-3 text-sm text-gray-600 dark:text-gray-200 bg-white dark:bg-dark-eval-1"
                                    :class="{ 'opacity-50 cursor-not-allowed': isLoading }" rows="6"
                                    placeholder="Ex: Quero marcar 4 sessões quinzenais começando em 15/07 às 14h"></textarea>
                                <div
                                    class="absolute right-2 bottom-2 sm:right-3 sm:bottom-3 flex space-x-2 text-gray-400">
                                    <button @click="prompt = ''"
                                        class="dark:hover:text-gray-200 p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300">
                                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 sm:h-5 sm:w-5"
                                            fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div class="flex justify-end mt-4 gap-2">
                            <Link :disabled="isLoading || !prompt || !patient_id" v-if="existingReviewRef"
                                :href="route('create.withAi')" class="w-full text-white sm:w-auto flex items-center justify-center space-x-2 
                                bg-teal-500 hover:bg-teal-700 dark:bg-teal-600 dark:hover:bg-teal-800 
                                px-4 py-3 sm:py-2 text-sm sm:text-base rounded-xl transition duration-300">
                            <template v-if="isLoading">
                                <span>Processando...</span>
                                <span class="animate-spin ml-2">
                                    <img :src="LoadingSpinner" alt="Loading..." class="w-5 h-5" />
                                </span>
                            </template>
                            <template v-else>
                                <span>Revisar</span>
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 ml-2" fill="none"
                                    viewBox="0 0 24 24" stroke="currentColor">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" />
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                </svg>
                            </template>
                            </Link>
                            <Button @click="generateAppointmentData" :disabled="isLoading || !prompt || !patient_id">
                                <template v-if="isLoading">
                                    <span>Processando...</span>
                                    <span class="animate-spin ml-2">
                                        <img :src="LoadingSpinner" alt="Loading..." class="w-5 h-5" />
                                    </span>
                                </template>
                                <template v-else>
                                    <div class="flex items-center justify-center space-x-2">
                                        <span v-if="existingReviewRef">Gerar novo</span>
                                        <span v-else>Gerar</span>
                                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"
                                            class="size-5">
                                            <path fill-rule="evenodd"
                                                d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z"
                                                clip-rule="evenodd" />
                                        </svg>
                                    </div>
                                </template>
                            </Button>
                        </div>
                    </div>

                    <!-- Passo 3: Revisão e confirmação -->
                    <div v-if="currentStep === 3" class="space-y-4">
                        <!-- Cabeçalho da terceira etapa -->
                        <div class="flex items-center w-full justify-between">
                            <h3 class="text-base sm:text-lg font-medium text-gray-900 dark:text-gray-100">
                                Revisão
                            </h3>
                            <Button @click="currentStep = 2">Alterar instruções</Button>
                        </div>

                        <!-- Passo 3: Usar o componente de revisão com dados apropriados -->
                        <ReviewAppointments v-if="currentStep === 3" :form="form"
                            :selectedPatientName="appointmentGenerationStore.selectedPatient ? appointmentGenerationStore.selectedPatient.name : ''"
                            :generatedAppointments="generatedAppointments"
                            :loadingSaveAppointments="loadingSaveAppointments"
                            :hasGoogleCalendarIntegration="hasGoogleCalendarIntegration" @save="saveAppointments"
                            @add-appointment="addNewAppointment" @change-patient="currentStep = 1"
                            @change-recurrence="regenerateAppointmentsByRecurrence"
                            @remove-appointment="removeAppointment" @update-form="handleFormUpdate" />
                    </div>
                </div>
            </div>

            <!-- Adicionar uma mensagem informativa na parte inferior da tela -->
            <div v-if="currentStep === 1 && patient_id"
                class="mt-3 text-center text-xs text-gray-500 dark:text-gray-400">
                <p>Após iniciar o processamento, você pode continuar navegando em outras páginas.</p>
                <p>Você receberá uma notificação quando seus agendamentos estiverem prontos.</p>
            </div>
        </div>

    </AuthenticatedLayout>
</template>

<style scoped>
.loading-dots {
    display: inline-flex;
}

.loading-dots span {
    opacity: 0;
    animation: loadingDots 2s infinite;
    margin-left: 1px;
}

.loading-dots span:nth-child(1) {
    animation-delay: 0s;
}

.loading-dots span:nth-child(2) {
    animation-delay: 0.5s;
}

.loading-dots span:nth-child(3) {
    animation-delay: 1s;
}

@keyframes loadingDots {
    0% {
        opacity: 0;
    }

    20% {
        opacity: 1;
    }

    60% {
        opacity: 1;
    }

    80% {
        opacity: 0;
    }

    100% {
        opacity: 0;
    }
}
</style>
