<script setup>
import Modal from '@/Components/Modal.vue';
import { ref, computed, watch, nextTick, onMounted } from 'vue';
import { useForm, usePage } from '@inertiajs/vue3';
import { toast } from 'vue3-toastify';
import { formatDate } from '@/Composables/AuraUtils';
import { ArrowsExpandIcon, ChevronDoubleUpIcon, CubeIcon, CurrencyDollarIcon, XIcon } from '@heroicons/vue/outline';
import { InformationCircleIcon } from '@heroicons/vue/solid';
import { onUpdated } from 'vue';
import Input from '@/Components/FormComponentes/Input.vue';
import Label from '@/Components/FormComponentes/Label.vue';
import Button from '@/Components/Button.vue';

const emit = defineEmits(['closeModal']);
const props = defineProps({
    showModal: {
        type: Boolean,
        required: true
    },
    appointmentsWithoutPayments: {
        type: Array,
        required: true
    },
    packagesWithoutPayments: {
        type: Array,
        required: true
    }
})

// Define o tab inicial com base nos dados disponíveis
const initialTab = computed(() => {
    if (props.appointmentsWithoutPayments.length > 0) return 'sessions';
    if (props.packagesWithoutPayments.length > 0) return 'packages';
    return 'sessions'; // Fallback
});

const selectedTab = ref(initialTab.value);

const showAppointmentsWithoutPaymentsModal = ref(props.showModal)

// Watch para expandir o primeiro paciente quando mudar para a tab de pacotes
watch(selectedTab, (newValue) => {
    if (newValue === 'packages' && packagesByPatient.value.length > 0) {
        // Expandir o primeiro paciente
        expandedPatients.value[packagesByPatient.value[0].id] = true;
    }
});

const hasPaymentsToBeCreated = computed(() => {
    return props.appointmentsWithoutPayments.length > 0 || props.packagesWithoutPayments.length > 0;
})

const appointmentsWithoutPaymentsCount = computed(() => {
    let count = 0;
    props.appointmentsWithoutPayments.forEach(appointment => {
        count += appointment.appointments.length;
    });
    return count;
})

// Calcula o valor total do pacote somando o valor de cada sessão
const packageTotalValue = computed(() => {
    if (!packageAppointments.value || packageAppointments.value.length === 0) return 0;
    
    return packageAppointments.value.reduce((sum, appointment) => {
        // Verifica se appointment.value existe e é um número, caso contrário usa 0
        const appointmentValue = !isNaN(parseFloat(appointment.value)) ? parseFloat(appointment.value) : 0;
        return sum + appointmentValue;
    }, 0);
});

// Array para armazenar os IDs das sessões selecionadas
const selectedAppointments = ref([]);

// Array para armazenar os IDs dos pacotes selecionados
const selectedPackages = ref([]);

// Estado para controlar a exibição expandida do card informacional
const infoCardExpanded = ref(true);

// Função para alternar o estado de exibição do card informacional
const toggleInfoCard = () => {
    infoCardExpanded.value = !infoCardExpanded.value;
};

// ID do paciente com sessões selecionadas
const selectedPatientId = ref(null);

// ID do paciente com pacotes selecionados
const selectedPackagePatientId = ref(null);

// Tipo de pagamento (sessão ou pacote)
const paymentType = ref('individual'); // 'individual' ou 'package'

// Data e hora para cobrança do pacote
const packageTotalPrice = ref(0);
const packagePaymentDateTime = ref();
const packageChargeFollowUpDate = ref();
const packagePaymentDueDate = ref();

// Datas e horas para cobrança de sessões individuais
const sessionPaymentDates = ref({});
const packagePaymentDates = ref({});

// Etapa atual do modal
const currentStep = ref(1); // 1: Seleção de sessões, 2: Tipo de pagamento, 3: Configuração de datas

// Formulário para envio
const generatePaymentForm = useForm({
   appointments: [],
   payment_type: 'individual',
   appointment_type: 'individual',
   package_total_price: 0,
   package_payment_datetime: null,
   package_charge_follow_up_date: null,
   package_payment_due_datetime: null,
   patient_id: null,
   create_package: false,
   package_id: null
})


// Avança para a próxima etapa
const nextStep = () => {
    if (currentStep.value === 1 && selectedAppointments.value.length === 0 && selectedPackages.value.length === 0) {
        toast.error('Selecione pelo menos uma sessão ou pacote para continuar');
        return;
    }
    
    if (currentStep.value < 3) {
        currentStep.value++;
    }
};

// Volta para a etapa anterior
const prevStep = () => {
    if (currentStep.value > 1) {
        currentStep.value--;
    }
};

// Inicializa as datas de cobrança para cada sessão com a data atual
const initializeSessionDates = () => {
    let appointmentsData = props.appointmentsWithoutPayments;
    
    if(appointmentsData.length > 0){
        appointmentsData.forEach(data => {
            data.appointments.forEach(appointment => {
                // Converter a data da sessão para um objeto Date
                const sessionDate = new Date(appointment.date);
                
                // Subtrair um dia para a data do lembrete
                const reminderDate = new Date(sessionDate);
                
                // Extrair a hora da sessão (assumindo que appointment.start_time está no formato HH:MM)
                let sessionHour = 12; // Valor padrão caso não tenha hora definida
                let sessionMinute = 0;
                
                if (appointment.start_time) {
                    const timeParts = appointment.start_time.split(':');
                    if (timeParts.length >= 2) {
                        sessionHour = parseInt(timeParts[0]);
                        sessionMinute = parseInt(timeParts[1]);
                    }
                }
                
                let reminderHour = sessionHour;
                if (reminderHour < 0) {
                    reminderHour = 23;
                    // Se a hora ficar negativa, precisamos voltar mais um dia
                    reminderDate.setDate(reminderDate.getDate() - 1);
                }
                
                // Configurar a hora no objeto reminderDate
                reminderDate.setHours(reminderHour, sessionMinute, 0);
                
                // Ajustar para o fuso horário do Brasil (UTC-3)
                const offset = -3;
                reminderDate.setHours(reminderDate.getHours() + offset);
                
                // Formatar a data para o formato datetime-local (YYYY-MM-DDThh:mm)
                const formattedDateTime = reminderDate.toISOString().slice(0, 16);

                // Criar a data de reenvio (follow_up_date) - 3 dias após o lembrete inicial
                let followUpDate = new Date(reminderDate);
                followUpDate.setDate(reminderDate.getDate() + 3);
                const formattedFollowUpDateTime = followUpDate.toISOString().slice(0, 16);

                // Adicionar 6 dias ao reminderDate para o vencimento
                let dueDate = new Date(reminderDate);
                dueDate.setDate(reminderDate.getDate() + 6);
                dueDate.setHours(reminderDate.getHours());
                const formattedDueDateTime = dueDate.toISOString().slice(0, 16);
                
                sessionPaymentDates.value[appointment.id] = {
                    date: appointment.date,
                    charge_date: formattedDateTime,
                    follow_up_date: formattedFollowUpDateTime,
                    due_date: formattedDueDateTime,
                    patient_id: appointment.patient?.id
                };
            });
        });
    }
};

// Atualiza o formulário quando a seleção muda
watch(selectedAppointments, (newValue) => {
    generatePaymentForm.appointments = [...newValue];
});

// Atualiza o formulário quando o tipo de pagamento muda
watch(paymentType, (newValue) => {
    generatePaymentForm.payment_type = newValue;
    
    // Se estiver no step 3 e o tipo for pacote, atualiza packageAppointments
    if (currentStep.value === 3 && newValue === 'package') {
        packageAppointments.value = [];

        if (selectedAppointments.value.length > 0) {
            props.appointmentsWithoutPayments.forEach(data => {
                if(data.patient_id == selectedPatientId.value) {
                    data.appointments.forEach(appointment => {
                        if(selectedAppointments.value.includes(appointment.id)) {
                            packageAppointments.value.push(appointment);
                        }
                    });
                }
            });
        } else if (selectedPackages.value.length > 0) {
            props.packagesWithoutPayments.forEach(pack => {
                if(selectedPackages.value.includes(pack.id)) {
                    packageAppointments.value.push(...pack.appointments);
                }
            });
        }
    }
});

// Atualiza o formulário quando a data/hora do pacote muda
watch([packageTotalPrice, packagePaymentDateTime, packageChargeFollowUpDate, packagePaymentDueDate], () => {
    if(packagePaymentDateTime.value){
        generatePaymentForm.package_payment_datetime = packagePaymentDateTime.value;
    }

    if(packageChargeFollowUpDate.value){
        generatePaymentForm.package_charge_follow_up_date = packageChargeFollowUpDate.value;
    }

    if(packagePaymentDueDate.value){
        generatePaymentForm.package_payment_due_datetime = packagePaymentDueDate.value;
    }

    if(packageTotalPrice.value){
        generatePaymentForm.package_total_price = packageTotalPrice.value;
    }
});

// Watch para atualizar packageAppointments quando avançar para o step 3
watch(currentStep, (newValue) => {
    if (newValue === 3 && paymentType.value === 'package') {
        // Atualiza o packageAppointments para mostrar as sessões no resumo
        packageAppointments.value = [];

        if (selectedAppointments.value.length > 0) {
            props.appointmentsWithoutPayments.forEach(data => {
                if(data.patient_id == selectedPatientId.value) {
                    data.appointments.forEach(appointment => {
                        if(selectedAppointments.value.includes(appointment.id)) {
                            packageAppointments.value.push(appointment);
                        }
                    });
                }
            });
        } else if (selectedPackages.value.length > 0) {
            props.packagesWithoutPayments.forEach(pack => {
                if(selectedPackages.value.includes(pack.id)) {
                    packageAppointments.value.push(...pack.appointments);
                }
            });
        }
    }
});

const generatePayment = () => {
    // Verificar se há sessões selecionadas
    if (paymentType.value === 'individual' && selectedAppointments.value.length === 0) {
        toast.error('Selecione pelo menos uma sessão para criar pagamento');
        return;
    }

    if(paymentType.value === 'package' && (packagePaymentDateTime.value === null || packagePaymentDueDate.value === null || packageChargeFollowUpDate.value === null)){
        toast.error('Defina a data e hora de cobrança e o vencimento do pacote');
        return;
    }
    
    // Atualizar o formulário com as sessões selecionadas
    if (paymentType.value === 'package') {
        // As sessões selecionadas são as que estão no pacote
        packageAppointments.value = [];

        if(selectedAppointments.value.length > 0){
            props.appointmentsWithoutPayments.forEach(data => {
                if(data.patient_id == selectedPatientId.value){
                    data.appointments.forEach(appointment => {
                        if(selectedAppointments.value.includes(appointment.id)){
                            packageAppointments.value.push(appointment);
                        }
                    });
                }
            });
            
            // Se estamos criando um pacote a partir de sessões avulsas
            generatePaymentForm.create_package = true;
            generatePaymentForm.patient_id = selectedPatientId.value;
            generatePaymentForm.package_id = null;
        } else {
            props.packagesWithoutPayments.forEach(pack => {
                if(selectedPackages.value.includes(pack.id)){
                    packageAppointments.value.push(...pack.appointments);
                    generatePaymentForm.package_id = pack.id;
                }
            });
            
            // Se estamos usando um pacote já existente
            generatePaymentForm.create_package = false;
            generatePaymentForm.patient_id = selectedPackagePatientId.value;
        }

        // Para pagamento em pacote, enviamos os IDs das sessões com os valores
        const appointmentsWithValue = [];
        packageAppointments.value.forEach(appointment => {
            appointmentsWithValue.push({
                id: appointment.id,
                date: appointment.date,
                value: appointment.value,
                payment_datetime: packagePaymentDateTime.value,
                charge_follow_up_datetime: packageChargeFollowUpDate.value,
                payment_due_datetime: packagePaymentDueDate.value
            });
        });
        
        generatePaymentForm.appointments = appointmentsWithValue;
        generatePaymentForm.payment_type = paymentType.value;
        generatePaymentForm.package_total_price = packageTotalPrice.value;
        generatePaymentForm.package_payment_datetime = packagePaymentDateTime.value;
        generatePaymentForm.package_charge_follow_up_date = packageChargeFollowUpDate.value;
        generatePaymentForm.package_payment_due_datetime = packagePaymentDueDate.value;
    
    } else {
        // Para pagamento individual, incluímos as datas e horas de cobrança em cada appointment
        const appointmentsWithDates = [];

        selectedAppointments.value.forEach(id => {
            // Buscar o appointment correspondente e seu valor
            const appointment = props.appointmentsWithoutPayments
                .flatMap(data => data.appointments)
                .find(appointment => appointment.id === id);

            const appointmentValue = appointment?.value ?? null;
            const dates = sessionPaymentDates.value[id];

            const appointmentData = {
                id,
                value: appointmentValue,
            };

           

            if (dates) {
                appointmentData.date = dates.date;
                appointmentData.payment_datetime = dates.charge_date;
                appointmentData.charge_follow_up_datetime = dates.follow_up_date;
                appointmentData.payment_due_datetime = dates.due_date;
            }

            appointmentsWithDates.push(appointmentData);
        });
        
        generatePaymentForm.appointments = appointmentsWithDates;
        generatePaymentForm.payment_type = paymentType.value;
        generatePaymentForm.package_payment_datetime = '';
        generatePaymentForm.package_charge_follow_up_date = '';
        generatePaymentForm.package_payment_due_datetime = '';
        generatePaymentForm.create_package = false;
        generatePaymentForm.patient_id = selectedPatientId.value;
    }
    
    generatePaymentForm.post(route('finance.generatePayment'), {
        onSuccess: () => {
            toast.success('Pagamentos criados com sucesso!');
            showAppointmentsWithoutPaymentsModal.value = false;
            emit('closeModal');
        },
        onError: (response) => {
            console.log(response);
             toast.error(response?.message || 'Erro ao criar pagamentos');
        }
    });
}

// Função para verificar se uma sessão está selecionada
const isAppointmentSelected = (appointmentId) => {
    let isSelected = selectedAppointments.value.includes(appointmentId);

    if(isSelected){
        paymentType.value = 'individual';
        return true;
    }
    
    return false;
}

// Função para verificar se um pacote está selecionado
const isPackageSelected = (packageId) => {
    let isSelected = selectedPackages.value.includes(packageId);

    if(isSelected){
        paymentType.value = 'package';
        return true;
    }
    
    return false;
}

// Função para verificar se um paciente pode ter sessões selecionadas
const canSelectPatientAppointments = (patientId) => {
    return selectedPatientId.value === null || selectedPatientId.value === patientId;
}

// Função para verificar se um paciente pode ter pacotes selecionados
const canSelectPatientPackages = (patientId) => {
    return selectedPackagePatientId.value === null || selectedPackagePatientId.value === patientId;
}

// Função para alternar a seleção de uma sessão
const toggleAppointmentSelection = (appointmentId, patientId) => {
    // Se houver pacotes selecionados, limpa a seleção de pacotes
    if (selectedPackages.value.length > 0) {
        selectedPackages.value = [];
        selectedPackagePatientId.value = null;
    }
    
    // Se já existe um paciente selecionado e é diferente do atual, não permite a seleção
    if (selectedPatientId.value !== null && selectedPatientId.value !== patientId) {
        return;
    }
    
    if (isAppointmentSelected(appointmentId)) {
        selectedAppointments.value = selectedAppointments.value.filter(id => id !== appointmentId);
        
        // Se não há mais sessões selecionadas, limpa o paciente selecionado
        if (selectedAppointments.value.length === 0) {
            selectedPatientId.value = null;
        }
        
        // Atualiza as sessões no packageAppointments se estiver no step 3 com tipo package
        if (currentStep.value === 3 && paymentType.value === 'package') {
            // Remove essa sessão do packageAppointments
            packageAppointments.value = packageAppointments.value.filter(apt => apt.id !== appointmentId);
        }
    } else {
        // Se é a primeira sessão selecionada, define o paciente
        if (selectedAppointments.value.length === 0) {
            selectedPatientId.value = patientId;
        }
        
        selectedAppointments.value.push(appointmentId);
        
        // Atualiza as sessões no packageAppointments se estiver no step 3 com tipo package
        if (currentStep.value === 3 && paymentType.value === 'package') {
            // Adiciona a sessão ao packageAppointments
            let appointment = props.appointmentsWithoutPayments
                .flatMap(data => data.appointments)
                .find(apt => apt.id === appointmentId);
                
            if (appointment) {
                packageAppointments.value.push(appointment);
            }
        }
    }
}

const packageAppointments = ref([]);
// Função para alternar a seleção de um pacote
const togglePackageSelection = (packageId, patientId) => {
    // Se houver sessões selecionadas, limpa a seleção de sessões
    if (selectedAppointments.value.length > 0) {
        selectedAppointments.value = [];
        selectedPatientId.value = null;
        return;
    }
    
    // Se o pacote já está selecionado, apenas desmarca
    if (isPackageSelected(packageId)) {
        selectedPackages.value = [];
        selectedPackagePatientId.value = null;
        generatePaymentForm.package_id = null;
        packageAppointments.value = []; // Limpa as sessões do pacote
        return;
    }
    
    // Limpar qualquer outro pacote selecionado anteriormente
    selectedPackages.value = [];
    
    // Selecionar apenas o pacote atual
    selectedPackages.value.push(packageId);
    selectedPackagePatientId.value = patientId;
    paymentType.value = 'package';
    
    // Atualiza as datas de cobrança para o pacote
    const packageData = props.packagesWithoutPayments.find(pack => pack.id === packageId);

    if (packageData) {
        // Data de cobrança do pacote
        packagePaymentDateTime.value = packageData.notify_payment_at;
        packageTotalPrice.value = packageData.total_price;
        // Data de reenvio da cobrança do pacote (2 dias após a data de cobrança)
        packageChargeFollowUpDate.value = new Date(packageData.notify_payment_at);
        let zone_offset = packageChargeFollowUpDate.value.getTimezoneOffset();
        packageChargeFollowUpDate.value = new Date(packageChargeFollowUpDate.value.getTime() - (zone_offset*60000));
        packageChargeFollowUpDate.value.setDate(packageChargeFollowUpDate.value.getDate() + 2);
        packageChargeFollowUpDate.value = packageChargeFollowUpDate.value.toISOString().slice(0, 16);

        // Data de vencimento da cobrança do pacote
        packagePaymentDueDate.value = packageData.charge_due_date;
        generatePaymentForm.package_id = packageId;
        
        // Carrega as sessões do pacote selecionado
        packageAppointments.value = [...packageData.appointments];
    }
}

// Função para selecionar/desmarcar todas as sessões de um paciente
const togglePatientAppointments = (patientId) => {
    // Se já existe um paciente selecionado e é diferente do atual, não permite a seleção
    if (selectedPatientId.value !== null && selectedPatientId.value !== patientId) {
        return;
    }
    
    // Limpa a seleção de pacotes
    selectedPackages.value = [];
    selectedPackagePatientId.value = null;
    
    const patientGroup = appointmentsByPatient.value.find(group => group.id === patientId);
    if (!patientGroup) return;
    
    const allSelected = isAllPatientAppointmentsSelected(patientId);
    
    if (allSelected) {
        selectedAppointments.value = selectedAppointments.value.filter(id => 
            !patientGroup.appointments.some(appointment => appointment.id === id)
        );
        
        // Se não há mais sessões selecionadas, limpa o paciente selecionado
        if (selectedAppointments.value.length === 0) {
            selectedPatientId.value = null;
        }
    } else {
        // Se é a primeira sessão selecionada, define o paciente
        if (selectedAppointments.value.length === 0) {
            selectedPatientId.value = patientId;
        }
        
        const appointmentIds = patientGroup.appointments.map(appointment => appointment.id);
        const newSelection = [...selectedAppointments.value];
        
        appointmentIds.forEach(id => {
            if (!newSelection.includes(id)) {
                newSelection.push(id);
            }
        });
        
        selectedAppointments.value = newSelection;
    }
}

// Função para selecionar/desmarcar todos os pacotes de um paciente
const togglePatientPackages = (patientId) => {
    // Se já existe um paciente com pacotes selecionados e é diferente do atual, não permite a seleção
    if (selectedPackagePatientId.value !== null && selectedPackagePatientId.value !== patientId) {
        return;
    }
    
    // Limpa a seleção de sessões
    selectedAppointments.value = [];
    selectedPatientId.value = null;
    
    const patientGroup = packagesByPatient.value.find(group => group.id === patientId);
    if (!patientGroup) return;
    
    // Se já existe algum pacote selecionado, desmarca todos
    if (selectedPackages.value.length > 0) {
        selectedPackages.value = [];
        selectedPackagePatientId.value = null;
        generatePaymentForm.package_id = null;
        return;
    }
    
    // Selecionar apenas o primeiro pacote do paciente (se houver)
    if (patientGroup.packagesData.length > 0 && patientGroup.packagesData[0].packages.length > 0) {
        const firstPackage = patientGroup.packagesData[0].packages[0];
        selectedPackages.value = [firstPackage.package_code];
        selectedPackagePatientId.value = patientId;
        paymentType.value = 'package';
        generatePaymentForm.package_id = firstPackage.id;
    }
}

const resetModal = () => {
    selectedAppointments.value = [];
    selectedPackages.value = [];
    selectedPatientId.value = null;
    selectedPackagePatientId.value = null;
    paymentType.value = 'individual';
    packageTotalPrice.value = 0;
    packagePaymentDateTime.value = null;
    packageChargeFollowUpDate.value = null;
    packagePaymentDueDate.value = null;
    currentStep.value = 1;
    generatePaymentForm.create_package = false;
    generatePaymentForm.package_id = null;
    initializeSessionDates();
    // Resetar o estado de expansão dos pacientes
    expandedPatients.value = {};
    
    // Expandir o primeiro paciente por padrão
    nextTick(() => {
        if (appointmentsByPatient.value.length > 0) {
            expandedPatients.value[appointmentsByPatient.value[0].id] = true;
        }
    });
}

onMounted(() => {
    resetModal();
});

// Função para agrupar as sessões por paciente
const appointmentsByPatient = computed(() => {
    if (!props.appointmentsWithoutPayments || props.appointmentsWithoutPayments.length === 0) {
        return [];
    }
    
    const grouped = {};
    let appointmentData = props.appointmentsWithoutPayments;
    appointmentData.forEach(data => {
        data.appointments.forEach(appointment => {
            const patientId = appointment.patient?.id || 'sem_paciente';
            const patientName = appointment.patient?.name || 'Paciente sem nome';
            
            if (!grouped[patientId]) {
                grouped[patientId] = {
                    id: patientId,
                    name: patientName,
                    appointments: []
                };
            }
            
            grouped[patientId].appointments.push(appointment);
        });
    });
    
    return Object.values(grouped);
});

// Função para agrupar os pacotes por paciente
const packagesByPatient = computed(() => {
    if (!props.packagesWithoutPayments || props.packagesWithoutPayments.length === 0) {
        return [];
    }

    const grouped = {};
    props.packagesWithoutPayments.forEach(packageData => {
        const patientId = packageData.patient_id || 'sem_paciente';
        const patientName = packageData.patient_name || 'Paciente sem nome';

        if (!grouped[patientId]) {
            grouped[patientId] = {
                id: patientId,
                name: patientName,
                packages: [],
                packageCount: 0
            };
        }

        grouped[patientId].packages.push(packageData);
        grouped[patientId].packageCount++;
    });
    
    return Object.values(grouped);
});

// Controle de quais pacientes estão expandidos
const expandedPatients = ref({});

// Função para alternar a expansão de um paciente
const togglePatientExpansion = (patientId) => {
    expandedPatients.value[patientId] = !expandedPatients.value[patientId];
};

// Função para verificar se um paciente está expandido
const isPatientExpanded = (patientId) => {
    return !!expandedPatients.value[patientId];
};

// Função para verificar se todas as sessões de um paciente estão selecionadas
const isAllPatientAppointmentsSelected = (patientId) => {
    const patientGroup = appointmentsByPatient.value.find(group => group.id === patientId);
    if (!patientGroup) return false;
    
    return patientGroup.appointments.every(appointment => 
        selectedAppointments.value.includes(appointment.id)
    );
};

// Função para verificar se todas os pacotes de um paciente estão selecionados
const isAllPatientPackagesSelected = (patientId) => {
    const patientGroup = packagesByPatient.value.find(group => group.id === patientId);
    if (!patientGroup) return false;
    
    let allPackageCIds = [];
    if (patientGroup.packages) {
        patientGroup.packages.forEach(pack => {
            allPackageCIds.push(pack.id);
        });
    }

    return allPackageCIds.length > 0 && allPackageCIds.every(code => 
        selectedPackages.value.includes(code)
    );
};

const closeModal = () => {
    resetModal();
    emit('closeModal');
}

function getTimeBeforeAppointment(appointmentId, type) {
    const appointmentData = props.appointmentsWithoutPayments;

    let timeBefore = null;

    appointmentData.forEach(data => {
        data.appointments.forEach(appointment => {
            if (appointment.id == appointmentId) {
                const appointmentDateTime = new Date(`${appointment.date}T${appointment.start_time}`);
                const reminderDateTime = new Date(sessionPaymentDates.value[appointmentId].charge_date);
                const followUpDateTime = new Date(sessionPaymentDates.value[appointmentId].follow_up_date);
                const dueDateTime = new Date(sessionPaymentDates.value[appointmentId].due_date);

                // Use a separate variable for the date we're comparing
                let dateToCompare;
                if (type == 'reminder') {
                    dateToCompare = reminderDateTime;
                } else if (type == 'follow_up') {
                    dateToCompare = followUpDateTime;
                } else if (type == 'due') {
                    dateToCompare = dueDateTime;
                }
    
                // Calcular a diferença em milissegundos
                const timeDifference = dateToCompare.getTime() - appointmentDateTime.getTime();
    
                // Determinar se é antes ou depois
                const isBefore = timeDifference < 0;
                const absoluteDifference = Math.abs(timeDifference);
                
                // Converter para horas, minutos
                const totalMinutes = absoluteDifference / (1000 * 60);
                const days = Math.floor(totalMinutes / (24 * 60));
                const hours = Math.floor((totalMinutes % (24 * 60)) / 60);
                const minutes = Math.floor(totalMinutes % 60);
                
                // Função auxiliar para pluralizar
                const pluralize = (value, singular, plural) => value > 1 ? plural : singular;
                
                // Formatar a resposta
                if (days === 0 && hours === 0 && minutes === 0) {
                    timeBefore = "No horário";
                } else if (days === 0 && hours === 0) {
                    timeBefore = `${minutes} ${pluralize(minutes, 'minuto', 'minutos')} ${isBefore ? 'antes' : 'depois'}`;
                } else if (days === 0) {
                    if (minutes === 0) {
                        timeBefore = `${hours} ${pluralize(hours, 'hora', 'horas')} ${isBefore ? 'antes' : 'depois'}`;
                    } else {
                        timeBefore = `${hours} ${pluralize(hours, 'hora', 'horas')} e ${minutes} ${pluralize(minutes, 'minuto', 'minutos')} ${isBefore ? 'antes' : 'depois'}`;
                    }
                } else {
                    if (hours === 0 && minutes === 0) {
                        timeBefore = `${days} ${pluralize(days, 'dia', 'dias')} ${isBefore ? 'antes' : 'depois'}`;
                    } else if (minutes === 0) {
                        timeBefore = `${days} ${pluralize(days, 'dia', 'dias')} e ${hours} ${pluralize(hours, 'hora', 'horas')} ${isBefore ? 'antes' : 'depois'}`;
                    } else if (hours === 0) {
                        timeBefore = `${days} ${pluralize(days, 'dia', 'dias')} e ${minutes} ${pluralize(minutes, 'minuto', 'minutos')} ${isBefore ? 'antes' : 'depois'}`;
                    } else {
                        timeBefore = `${days} ${pluralize(days, 'dia', 'dias')}, ${hours} ${pluralize(hours, 'hora', 'horas')} e ${minutes} ${pluralize(minutes, 'minuto', 'minutos')} ${isBefore ? 'antes' : 'depois'}`;
                    }
                }
            }
        })
    })

    return timeBefore;
}

function formatIsoToDate(isoString) {
    // Formatar a data no padrao brasileiro e hora no padrao brasileiro
    const date = new Date(isoString);
    return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' }) + ', às ' + date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

// Função para desmarcar todas as sessões
const deselectAllAppointments = () => {
    selectedAppointments.value = [];
    selectedPatientId.value = null;
}

// Função para desmarcar todos os pacotes
const deselectAllPackages = () => {
    selectedPackages.value = [];
    selectedPackagePatientId.value = null;
}

function selectPaymentType(type) {
    paymentType.value = type;

    if (type == 'package') {
        // Se o usuário selecionou sessões avulsas e selecionou a forma de cobrança por pacote, definir a data de cobrança do pacote e a data de vencimento do pacote
        if(selectedAppointments.value.length > 0) {
            // Pega o mês e o ano do primeiro agendamento
            const firstAppointmentDate = props.appointmentsWithoutPayments[0].appointments[0].date;
            let month = firstAppointmentDate.split('-')[1];
            const year = firstAppointmentDate.split('-')[0];

            // Define a cobrança para o dia 10 e o vencimento para o dia 15
            packagePaymentDateTime.value = `${year}-${month}-10T12:00:00`;
            packageChargeFollowUpDate.value = `${year}-${month}-12T12:00:00`;
            packagePaymentDueDate.value = `${year}-${month}-15T12:00:00`;

            // Calcula o valor total do pacote somando os valores das sessões selecionadas
            let totalValue = 0;
            props.appointmentsWithoutPayments.forEach(data => {
                if(data.patient_id == selectedPatientId.value) {
                    data.appointments.forEach(appointment => {
                        if(selectedAppointments.value.includes(appointment.id)) {
                            totalValue += parseFloat(appointment.value || 0);
                        }
                    });
                }
            });

            generatePaymentForm.create_package = true;
            packageTotalPrice.value = totalValue;
            generatePaymentForm.package_payment_datetime = packagePaymentDateTime.value;
            generatePaymentForm.package_charge_follow_up_date = packageChargeFollowUpDate.value;
            generatePaymentForm.package_payment_due_datetime = packagePaymentDueDate.value;
        } else if (selectedPackages.value.length > 0) {
            // Se há um pacote selecionado, use o valor do pacote
            const selectedPackage = props.packagesWithoutPayments.find(pack => pack.id === selectedPackages.value[0]);
            if (selectedPackage) {
                packageTotalPrice.value = selectedPackage.total_price;
            }
        }
    } else {
        // Resetar o valor de create_package para false quando o tipo não for pacote
        generatePaymentForm.create_package = false;
    }
}

// Configurações do campo v-money para o valor da sessão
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
</script>

<template>
    <Modal :show="showModal" @close="closeModal">
        <teleport to="body">
            <div class="flex justify-end items-center">
                <div class="fixed inset-0 flex items-center justify-center z-50">
                    <div class="bg-white dark:bg-dark-eval-1 rounded-xl space-y-5 p-4 px-6 max-w-3xl w-full h-[90vh] flex flex-col relative">
                        <!-- Cabeçalho do modal -->
                        <div class="flex items-center justify-between">
                            <div class="flex items-center justify-start gap-2">
                                <div class="p-2 rounded-xl bg-gray-100 dark:bg-dark-eval-2">
                                    <CurrencyDollarIcon class="size-7 text-gray-600 dark:text-gray-400" />
                                </div>
                                <div class="flex flex-col">
                                    <p class="text-base font-bold dark:text-white">Criar pagamentos</p>
                                    <p class="text-sm text-gray-600 dark:text-gray-400">
                                        Crie pagamentos para as sessões que ainda não possuem um.
                                    </p>
                                </div>
                            </div>

                            <button @click="closeModal" class="flex items-center justify-center p-2 rounded-xl hover:bg-gray-200 dark:hover:bg-dark-eval-2 transition-colors duration-300">
                                <XIcon class="size-6 text-gray-600 dark:text-gray-400" />
                            </button>
                        </div>

                        <!-- Divider -->
                        <div class="w-full border-b border-gray-200 dark:border-gray-700"></div>

                        <!-- Indicador de progresso -->
                        <div class="flex items-center justify-between">
                            <div class="flex flex-col items-center">
                                <div class="w-8 h-8 rounded-full flex items-center justify-center" 
                                    :class="currentStep >= 1 ? 'bg-aura_blue-main text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'">
                                    1
                                </div>
                                <span class="text-xs mt-1" :class="currentStep >= 1 ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-500 dark:text-gray-400'">Selecionar</span>
                            </div>
                            
                            <div class="flex-1 h-1 mx-2" :class="currentStep >= 2 ? 'bg-aura_blue-main dark:bg-indigo-500' : 'bg-gray-200 dark:bg-gray-700'"></div>
                            
                            <div class="flex flex-col items-center">
                                <div class="w-8 h-8 rounded-full flex items-center justify-center" 
                                    :class="currentStep >= 2 ? 'bg-aura_blue-main text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'">
                                    2
                                </div>
                                <span class="text-xs mt-1" :class="currentStep >= 2 ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-500 dark:text-gray-400'">Definir</span>
                            </div>
                            
                            <div class="flex-1 h-1 mx-2" :class="currentStep >= 3 ? 'bg-aura_blue-main dark:bg-indigo-500' : 'bg-gray-200 dark:bg-gray-700'"></div>
                            
                            <div class="flex flex-col items-center">
                                <div class="w-8 h-8 rounded-full flex items-center justify-center" 
                                    :class="currentStep >= 3 ? 'bg-aura_blue-main text-white' : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'">
                                    3
                                </div>
                                <span class="text-xs mt-1" :class="currentStep >= 3 ? 'text-indigo-600 dark:text-indigo-400 font-medium' : 'text-gray-500 dark:text-gray-400'">Criar</span>
                            </div>
                        </div>
                        
                        <!-- Conteúdo do modal baseado na etapa atual -->
                        <div v-if="hasPaymentsToBeCreated" class="w-full flex-1 overflow-hidden flex flex-col">
                            <!-- Etapa 1: Seleção de sessões -->
                            <div v-if="currentStep === 1" class="h-full flex flex-col space-y-4 overflow-hidden">
                                <!-- Mostrar tabs apenas se houver mais de um tipo de pagamento disponível -->
                                <div v-if="props.appointmentsWithoutPayments.length > 0 && props.packagesWithoutPayments.length > 0" class="w-full grid grid-cols-2 gap-2">
                                    <template v-for="tab in ['sessions', 'packages']" :key="tab">
                                        <button 
                                            class="w-full rounded-xl p-2 transition-all duration-300" 
                                            @click="selectedTab = tab"
                                            :variant="selectedTab === tab ? 'primary' : 'secondary'"
                                            :class="{
                                                'shadow-md bg-aura_blue-main hover:bg-aura_blue-dark text-white': selectedTab === tab, 
                                                'shadow-none bg-white hover:bg-gray-200 dark:bg-dark-eval-1 dark:hover:bg-dark-eval-2': selectedTab !== tab,
                                            }"
                                        >
                                            <p class="w-full text-center"
                                                :class="{
                                                    'text-white': selectedTab === tab, 
                                                    'text-gray-600 dark:text-gray-400': selectedTab !== tab
                                                }">
                                                {{ tab === 'sessions' ? 'Sessões ' : 'Pacotes (' + props.packagesWithoutPayments.length + ')' }}
                                            </p>
                                        </button>
                                    </template>
                                </div>

                                <!-- Tab de sessões -->
                                <div v-if="selectedTab == 'sessions'" class="flex flex-col flex-1 overflow-hidden space-y-2">
                                    <div v-if="appointmentsByPatient.length > 0" class="flex justify-between items-center">
                                        <div class="flex items-center gap-2">
                                            <span class="text-sm text-gray-600 dark:text-gray-300">
                                                {{ selectedAppointments.length > 0 ? selectedAppointments.length + ' sessões selecionadas' : 'Nenhuma sessão selecionada' }}
                                            </span>
                                        </div>

                                        <div class="flex gap-2">
                                            <button @click="deselectAllAppointments" 
                                            class="text-xs text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300">
                                                Limpar seleção
                                            </button>
                                        </div>
                                    </div>

                                    <!-- Mensagem informativa quando um paciente tem sessões selecionadas -->
                                    <div v-if="selectedPatientId !== null" class="p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                                        <div class="flex items-start">
                                            <div class="flex-shrink-0">
                                                <InformationCircleIcon class="size-4 text-blue-600 dark:text-blue-400"/>
                                            </div>
                                            <div class="ml-2">
                                                <h3 class="text-xs font-medium text-blue-800 dark:text-blue-300">Informação</h3>
                                                <div class="mt-1 text-xs text-blue-700 dark:text-blue-400">
                                                    <p>Você só pode selecionar sessões de um paciente por vez. Desmarque as sessões atuais para selecionar sessões de outro paciente.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <!-- Área com scroll apenas para a lista de sessões agrupadas por paciente -->
                                    <div v-if="appointmentsByPatient.length > 0" class="flex-1 overflow-y-auto max-h-[calc(100vh-380px)]">
                                        <div v-for="patientGroup in appointmentsByPatient" :key="patientGroup.id" class="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                                            <!-- Cabeçalho do grupo de paciente -->
                                            <div class="p-3 bg-gray-50 dark:bg-gray-800 flex justify-between items-center cursor-pointer"
                                                @click="togglePatientExpansion(patientGroup.id)">
                                                <div class="flex items-center gap-2">
                                                    <input 
                                                        type="checkbox" 
                                                        :checked="isAllPatientAppointmentsSelected(patientGroup.id)" 
                                                        @click.stop
                                                        @change="togglePatientAppointments(patientGroup.id)"
                                                        class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                                            :disabled="!canSelectPatientAppointments(patientGroup.id)"
                                                    />
                                                    <span class="font-medium dark:text-gray-300">{{ patientGroup.name }} </span>
                                                </div>
                                                <div class="flex items-center gap-3">
                                                    <span class="text-xs text-gray-500 dark:text-gray-400">
                                                        {{ patientGroup.appointments.length }} sessões
                                                    </span>
                                                    <button @click.stop="togglePatientExpansion(patientGroup.id)" 
                                                    class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none">
                                                        <svg class="size-4 transition-transform duration-300" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"
                                                        :class="{'rotate-180': isPatientExpanded(patientGroup.id)}">
                                                            <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                                                        </svg>
                                                    </button>
                                                </div>
                                            </div>
                                            
                                            <!-- Lista de sessões do paciente (com collapse) -->
                                            <transition name="expand">
                                                <div v-if="isPatientExpanded(patientGroup.id)" class="divide-y divide-gray-100 dark:divide-gray-700">
                                                    <div v-for="appointment in patientGroup.appointments" :key="appointment.id" 
                                                        class="p-2 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                                                            :class="{
                                                                'bg-indigo-50 dark:bg-indigo-900/20': isAppointmentSelected(appointment.id),
                                                                'opacity-50 cursor-not-allowed': !canSelectPatientAppointments(patientGroup.id)
                                                            }"
                                                        @click="toggleAppointmentSelection(appointment.id, patientGroup.id)">
                                                        <div class="flex justify-between items-center">
                                                            <div class="flex items-center gap-3">
                                                                <input 
                                                                    type="checkbox" 
                                                                    :checked="isAppointmentSelected(appointment.id)" 
                                                                    @click.stop 
                                                                        @change="toggleAppointmentSelection(appointment.id, patientGroup.id)"
                                                                    class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                                                        :disabled="!canSelectPatientAppointments(patientGroup.id)"
                                                                />
                                                                <span class="text-sm text-gray-500 dark:text-gray-400">
                                                                    Sessão do dia {{ formatDate(appointment.date) }}, às {{ appointment.start_time || '--:--' }}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </transition>
                                            
                                            <!-- Resumo quando fechado -->
                                            <transition name="fade">
                                                <div v-if="!isPatientExpanded(patientGroup.id) && isAllPatientAppointmentsSelected(patientGroup.id)" class="px-3 py-2 bg-indigo-50 dark:bg-indigo-900/20 text-xs text-indigo-600 dark:text-indigo-400">
                                                    Todas as {{ patientGroup.appointments.length }} sessões selecionadas
                                                </div>
                                                <div v-else-if="!isPatientExpanded(patientGroup.id) && selectedAppointments.some(id => patientGroup.appointments.some(app => app.id === id))" class="px-3 py-2 bg-indigo-50/50 dark:bg-indigo-900/10 text-xs text-indigo-600 dark:text-indigo-400">
                                                    {{ patientGroup.appointments.filter(app => selectedAppointments.includes(app.id)).length }} de {{ patientGroup.appointments.length }} sessões selecionadas
                                                </div>
                                            </transition>
                                        </div>
                                    </div>
                                    <div v-else class="flex pt-10 items-center justify-center">
                                        <div class="text-center">
                                            <p class="text-base font-medium text-gray-600 dark:text-gray-400">Todas as suas sessões já possuem pagamentos registrados...</p>
                                        </div>
                                    </div>
                                </div>
                                
                                <!-- Tab de pacotes -->
                                <div v-if="selectedTab == 'packages'" class="flex flex-col flex-1 overflow-hidden">
                                    <div class="flex justify-between items-center mb-2">
                                        <div class="flex items-center gap-2">
                                            <span class="text-sm text-gray-600 dark:text-gray-300">
                                                {{ selectedPackages.length > 0 ? selectedPackages.length + ' pacotes selecionados' : 'Nenhum pacote selecionado' }}
                                            </span>
                                        </div>
                                        <div class="flex gap-2">
                                            <button 
                                                v-if="selectedPackages.length > 0"
                                                @click="deselectAllPackages" 
                                                class="text-xs text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-300"
                                            >
                                                Limpar seleção
                                            </button>
                                        </div>
                                    </div>

                                    <!-- Mensagem informativa sobre seleção de apenas um pacote -->
                                    <div class="p-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl mb-3">
                                        <div class="flex items-start">
                                            <div class="flex-shrink-0">
                                                <InformationCircleIcon class="size-4 text-blue-600 dark:text-blue-400"/>
                                            </div>
                                            <div class="ml-2">
                                                <h3 class="text-xs font-medium text-blue-800 dark:text-blue-300">Informação</h3>
                                                <div class="mt-1 text-xs text-blue-700 dark:text-blue-400">
                                                    <p>Você só pode selecionar um pacote por vez. Selecionar outro pacote irá desmarcar o pacote anterior.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <!-- Lista de pacotes com rolagem -->
                                    <div class="flex-1 overflow-y-auto max-h-[calc(100vh-390px)]">
                                        <div class="space-y-3">
                                            <div v-for="patientGroup in packagesByPatient" :key="patientGroup.id" class="border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden">
                                                <!-- Cabeçalho do grupo de paciente -->
                                                <div class="p-3 bg-gray-50 dark:bg-gray-800 flex justify-between items-center cursor-pointer"
                                                @click="togglePatientExpansion(patientGroup.id)">
                                                    <div class="flex items-center gap-2">
                                                        <span class="font-medium dark:text-gray-300">{{ patientGroup.name }}</span>
                                                    </div>
                                                    <div class="flex items-center gap-3">
                                                        <span class="text-xs text-gray-500 dark:text-gray-400">
                                                            {{ patientGroup.packageCount }} {{ patientGroup.packageCount > 1 ? 'pacotes' : 'pacote' }}
                                                        </span>
                                                        <button @click.stop="togglePatientExpansion(patientGroup.id)" 
                                                        class="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none">
                                                            <svg class="size-4 transition-transform duration-300" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"
                                                            :class="{'rotate-180': isPatientExpanded(patientGroup.id)}">
                                                                <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                                                            </svg>
                                                        </button>
                                                    </div>
                                                </div>
                                                
                                                <!-- Lista de pacotes do paciente (com collapse) -->
                                                <transition name="expand">
                                                    <div v-if="isPatientExpanded(patientGroup.id)" class="divide-y divide-gray-100 dark:divide-gray-700">
                                                        <div v-for="pack in patientGroup.packages" :key="pack.id" 
                                                        class="p-2 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                                                        :class="{
                                                            'bg-indigo-50 dark:bg-indigo-900/20': isPackageSelected(pack.id)
                                                        }" 
                                                        @click="togglePackageSelection(pack.id, patientGroup.id)">
                                                            <div class="flex justify-between items-center">
                                                                <div class="flex items-center gap-3">
                                                                    <input 
                                                                        type="checkbox" 
                                                                        :checked="isPackageSelected(pack.id)" 
                                                                        @click.stop 
                                                                        @change="togglePackageSelection(pack.id, patientGroup.id)"
                                                                        class="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                                                        :disabled="!canSelectPatientPackages(patientGroup.id)"
                                                                    />
                                                                    <span class="text-sm text-gray-500 dark:text-gray-400">
                                                                        {{ pack.title }}                                                                        
                                                                    </span>
                                                                </div>
                                                                <div class="flex items-center gap-3">
                                                                    <span class="text-xs text-gray-500 dark:text-gray-400">
                                                                        {{ pack.appointments.length }} {{ pack.appointments.length > 1 ? 'sessões' : 'sessão' }}
                                                                    </span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </transition>
                                                
                                                <!-- Resumo quando fechado -->
                                                <transition name="fade">
                                                    <div v-if="!isPatientExpanded(patientGroup.id) && isAllPatientPackagesSelected(patientGroup.id)" class="px-3 py-2 bg-indigo-50 dark:bg-indigo-900/20 text-xs text-indigo-600 dark:text-indigo-400">
                                                        Todos os pacotes selecionados
                                                    </div>
                                                    <div v-else-if="!isPatientExpanded(patientGroup.id) && selectedPackages.some(code => {
                                                        let exists = false;
                                                        if (patientGroup.packages) {
                                                            patientGroup.packages.forEach(pack => {
                                                                if (pack.id === code) exists = true;
                                                            });
                                                        }
                                                        return exists;
                                                    })" class="px-3 py-2 bg-indigo-50/50 dark:bg-indigo-900/10 text-xs text-indigo-600 dark:text-indigo-400">
                                                        Pacotes parcialmente selecionados
                                                    </div>
                                                </transition>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                            
                        <!-- Etapa 2: Tipo de pagamento -->
                        <div v-if="currentStep === 2" class="h-full flex flex-col space-y-4 overflow-y-auto">
                            <div class="">
                                <h3 class="text-md text-gray-600 dark:text-gray-300 font-semibold">Escolha o tipo de pagamento</h3>
                                <span class="text-xs text-gray-600 dark:text-gray-300 mb-3">
                                    Escolhido: {{ paymentType === 'individual' ? 'por sessão' : 'por pacote' }}
                                </span>
                            </div>
                            
                            <div class="grid gap-4"
                            :class="{ 'grid-cols-1 md:grid-cols-2': selectedAppointments.length > 0 && selectedPackages.length == 0 }">
                                <div v-if="selectedAppointments.length > 0"
                                    class="w-full p-3 border rounded-xl cursor-pointer transition-all duration-200 flex flex-col items-center text-center"
                                    :class="paymentType === 'individual' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-700'"
                                    @click="selectPaymentType('individual')"
                                >
                                    <div class="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mb-2">
                                        <CurrencyDollarIcon class="size-5 text-indigo-600 dark:text-indigo-400"/>
                                    </div>
                                    <h4 class="text-base font-medium text-gray-800 dark:text-white mb-1">Pagamento por Sessão</h4>
                                    <p class="text-xs text-gray-600 dark:text-gray-300">Cada sessão terá sua própria data de cobrança.</p>
                                </div>
                                
                                <div v-if="selectedAppointments.length > 0 || selectedPackages.length > 0"
                                    class="w-full p-3 border rounded-xl cursor-pointer transition-all duration-200 flex flex-col items-center text-center"
                                    :class="paymentType === 'package' ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-700'"
                                    @click="selectPaymentType('package')"
                                >
                                    <div class="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mb-2">
                                        <CubeIcon class="size-5 text-indigo-600 dark:text-indigo-400"/>
                                    </div>
                                    <h4 class="text-base font-medium text-gray-800 dark:text-white mb-1">Pagamento por Pacote</h4>
                                    <p class="text-xs text-gray-600 dark:text-gray-300">Todas as sessões serão cobradas em uma única data.</p>
                                </div>
                            </div>
                            
                            <div class="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl">
                                <div class="flex items-start">
                                    <div class="flex-shrink-0">
                                        <InformationCircleIcon class="size-4 text-indigo-600 dark:text-indigo-400"/>
                                    </div>
                                    <div class="ml-2">
                                        <div class="text-xs text-blue-700 dark:text-blue-400">
                                            <p>{{ paymentType === 'individual' ? 'Você poderá definir uma data de cobrança específica para cada sessão.' : 'Todas as sessões selecionadas serão agrupadas em um único pagamento.' }}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                        <!-- Etapa 3: Configuração de datas -->
                        <div v-if="currentStep === 3" class="h-full flex flex-col space-y-3 overflow-hidden">
                            <h3 class="text-md text-gray-600 dark:text-gray-300 font-semibold">
                                {{ paymentType === 'individual' ? 'Configure as datas de cobrança para cada sessão' : 'Configure a data de cobrança do pacote' }}
                            </h3>
                            
                            <!-- Configurações de pagamento por pacote -->
                            <div v-if="paymentType === 'package'" class="p-3  border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 mb-3">
                                <!-- <div class="sm:w-full md:max-w-sm my-2">
                                    <Label class="text-xs">Valor do pacote</Label>
                                    <Input type="number" v-model="packageTotalPrice" class="w-full" required/>
                                </div> -->
                                <div class="sm:w-full md:max-w-sm my-2">
                                    <label for="value" class="block mb-2 text-sm font-medium text-gray-900 dark:text-white">Valor do pacote</label>
                                    <money3 v-model="packageTotalPrice" v-bind="config" class="border border-gray-300 text-gray-900
                                text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block w-full p-2.5
                                dark:bg-transparent dark:border-gray-600 dark:placeholder-gray-400 dark:text-white
                                dark:focus:ring-blue-500 dark:focus:border-blue-500"></money3>
                                <!-- <span class="text-sm text-red-500">{{form.errors.value}}</span> -->
                            </div>

                                <div class="w-full grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div class="w-full space-y-1">
                                        <Label class="text-xs">Envio da cobrança</Label>
                                        <Input type="datetime-local" v-model="packagePaymentDateTime" class="w-full" required/>
                                    </div>

                                    <div class="w-full space-y-1">
                                        <Label class="text-xs">Reenvio da cobrança</Label>
                                        <Input type="datetime-local" v-model="packageChargeFollowUpDate" class="w-full" required/>
                                    </div>
                                    
                                    <div class="w-full space-y-1">
                                        <Label class="text-xs">Vencimento da cobrança</Label>
                                        <Input type="datetime-local" v-model="packagePaymentDueDate" class="w-full" required/>
                                    </div>
                                </div>
                                
                                <div class="mt-3 p-2 px-3 bg-gray-100 dark:bg-gray-700 rounded-xl space-y-1 h-[180px] overflow-y-auto">
                                    <h5 class="text-xs font-medium mb-1">Resumo</h5>
                                    <p class="text-xs text-gray-600 dark:text-gray-300">
                                        - Pacote com {{ packageAppointments.length }} {{ packageAppointments.length > 1 ? 'sessões' : 'sessão' }}
                                    </p>
                                    <p class="text-xs text-gray-600 dark:text-gray-300">
                                        - Valor total do pacote: R$ {{ packageTotalPrice.toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) }}
                                    </p>
                                    <p class="text-xs text-gray-600 dark:text-gray-300">
                                        - Sessões do pacote:
                                    </p>
                                    <p class="ml-3 text-xs text-gray-600 dark:text-gray-300" v-for="appointment in packageAppointments" :key="appointment.id">
                                        - {{ formatDate(appointment.date) }}, 
                                        às {{ appointment.start_time }}
                                        <span v-if="appointment.value">(R$ {{ parseFloat(appointment.value).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2}) }})</span>
                                    </p>
                                </div>
                            </div>
                            
                            <!-- Configurações de pagamento por sessão -->
                            <div v-if="paymentType === 'individual'" class="flex flex-col h-full overflow-hidden">
                                <div class="p-3 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl mb-5 space-y-2 relative">
                                    <div class="flex items-start">
                                        <div class="flex-shrink-0">
                                            <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-blue-600 dark:text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                                                <path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd" />
                                            </svg>
                                        </div>
                                        <div class="ml-2">
                                            <h3 class="text-xs font-semibold text-blue-800 dark:text-blue-300">Envios de cobrança</h3>
                                        </div>
                                    </div>
                                    <transition name="fade">
                                        <div v-if="infoCardExpanded" class="space-y-2 text-xs text-blue-700 dark:text-blue-400 pb-2">
                                            <p>Para cada pagamento, haverão 3 lembretes de cobrança:</p> 
                                            <ul class="list-decimal list-inside space-y-1">
                                                <li>Lembrete padrão: informando o paciente sobre o pagamento da sessão.</li>
                                                <li>Lembrete de reenvio: será enviado apenas se o paciente não pagar antes da data de reenvio.</li>
                                                <li>Lembrete de vencimento: será enviado se o pagamento ainda constar como pendente na data de vencimento.</li>
                                            </ul>
                                        </div>
                                    </transition>
                                    
                                    <!-- Botão de toggle na borda inferior -->
                                    <div class="absolute -bottom-4 left-1/2 transform -translate-x-1/2">
                                        <button 
                                            @click="toggleInfoCard"
                                            class="px-2 w-auto inline-flex items-center justify-center h-6 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-full hover:bg-blue-100 dark:hover:bg-blue-800/40 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                                        >
                                            <div class="flex items-center justify-center space-x-2">
                                                <svg class="size-4 transition-transform duration-100 text-blue-600 dark:text-blue-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor"
                                                :class="{'rotate-180': infoCardExpanded}">
                                                    <path fill-rule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clip-rule="evenodd" />
                                                </svg>

                                                <span class="text-xs text-blue-600 dark:text-blue-400">
                                                    {{ infoCardExpanded ? 'Ver menos' : 'Ver mais' }}
                                                </span>
                                            </div>
                                        </button>
                                    </div>
                                </div>
                                
                                <!-- Área com scroll apenas para a lista de sessões com datas -->
                                <div class="flex-1 overflow-y-auto max-h-[calc(100vh-380px)] pr-1">
                                    <div class="space-y-4">
                                        <div v-for="appointmentId in selectedAppointments" :key="appointmentId">
                                            <div class="p-4 border border-indigo-100 dark:border-indigo-900/30 rounded-xl bg-white dark:bg-dark-eval-1 shadow-sm hover:shadow-md transition-shadow duration-300">
                                                <div class="flex flex-col gap-3">
                                                    <div class="flex justify-start items-center gap-1 pb-3 border-b border-gray-200 dark:border-gray-700">
                                                        <div class="flex items-center gap-2">
                                                            <div class="w-3 h-3 rounded-full bg-indigo-500 dark:bg-indigo-400"></div>
                                                            <span class="font-medium text-sm text-gray-800 dark:text-gray-200">
                                                                {{ props.appointmentsWithoutPayments.flatMap(data => 
                                                                    data.appointments.filter(a => a.id === appointmentId)
                                                                )[0]?.patient?.name || 'Paciente' }}
                                                            </span>
                                                        </div>
                                                        <span class="text-xs text-gray-500 dark:text-gray-400 ml-1">
                                                            - {{ formatDate(props.appointmentsWithoutPayments.flatMap(data => 
                                                                data.appointments.filter(a => a.id === appointmentId)
                                                            )[0]?.date) }}, 
                                                            às {{ props.appointmentsWithoutPayments.flatMap(data => 
                                                                data.appointments.filter(a => a.id === appointmentId)
                                                            )[0]?.start_time }}
                                                        </span>
                                                    </div>
                                                
                                                    <div class="w-full grid grid-cols-1 sm:grid-cols-3 gap-4">
                                                        <div class="w-full space-y-2">
                                                            <Label class="text-xs text-indigo-700 dark:text-indigo-300 font-medium">Envio da cobrança</Label>
                                                            <div class="bg-indigo-50/50 dark:bg-indigo-900/10 p-0.5 rounded-lg">
                                                                <Input class="w-full border-indigo-200 dark:border-indigo-800 focus:border-indigo-500 focus:ring focus:ring-indigo-500/20" 
                                                                    type="datetime-local" 
                                                                    v-model="sessionPaymentDates[appointmentId].charge_date" />
                                                            </div>
                                                            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                                <span class="inline-flex items-center">
                                                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mr-1 text-indigo-500 dark:text-indigo-400" viewBox="0 0 20 20" fill="currentColor">
                                                                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd" />
                                                                    </svg>
                                                                    {{ getTimeBeforeAppointment(appointmentId, 'reminder') }} da sessão
                                                                </span>
                                                            </p>
                                                        </div>

                                                        <div class="w-full space-y-2">
                                                            <Label class="text-xs text-orange-600 dark:text-orange-300 font-medium">Reenvio da cobrança</Label>
                                                            <div class="bg-orange-50/50 dark:bg-orange-900/10 p-0.5 rounded-lg">
                                                                <Input class="w-full border-orange-200 dark:border-orange-800 focus:border-orange-500 focus:ring focus:ring-orange-500/20" 
                                                                    type="datetime-local" 
                                                                    v-model="sessionPaymentDates[appointmentId].follow_up_date" />
                                                            </div>
                                                            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                                <span class="inline-flex items-center">
                                                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mr-1 text-orange-500 dark:text-orange-400" viewBox="0 0 20 20" fill="currentColor">
                                                                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd" />
                                                                    </svg>
                                                                    {{ getTimeBeforeAppointment(appointmentId, 'follow_up') }} da sessão
                                                                </span>
                                                            </p>
                                                        </div>

                                                        <div class="w-full space-y-2">
                                                            <Label class="text-xs text-red-600 dark:text-red-300 font-medium">Vencimento da cobrança</Label>
                                                            <div class="bg-red-50/50 dark:bg-red-900/10 p-0.5 rounded-lg">
                                                                <Input class="w-full border-red-200 dark:border-red-800 focus:border-red-500 focus:ring focus:ring-red-500/20" 
                                                                    type="datetime-local" 
                                                                    v-model="sessionPaymentDates[appointmentId].due_date" />
                                                            </div>
                                                            <p class="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                                <span class="inline-flex items-center">
                                                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-3 w-3 mr-1 text-red-500 dark:text-red-400" viewBox="0 0 20 20" fill="currentColor">
                                                                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd" />
                                                                    </svg>
                                                                    {{ getTimeBeforeAppointment(appointmentId, 'due') }} da sessão
                                                                </span>
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Botões de navegação -->
                        <div class="flex justify-between my-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                            <button v-if="currentStep > 1" 
                                @click="prevStep" 
                                class="px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors duration-200 flex items-center text-sm"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                                    <path fill-rule="evenodd" d="M9.707 14.707a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 1.414L7.414 9H15a1 1 0 110 2H7.414l2.293 2.293a1 1 0 010 1.414z" clip-rule="evenodd" />
                                </svg>
                                Voltar
                            </button>

                            <div v-else></div>
                            
                            <div class="flex items-center justify-between">
                                <button 
                                    v-if="currentStep < 3 && (selectedPackages.length > 0 || selectedAppointments.length > 0)" 
                                    @click="nextStep" 
                                    class="px-3 py-1.5 bg-aura_blue-main text-white rounded-md hover:bg-aura_blue-dark transition-colors duration-200 flex items-center text-sm"
                                    :disabled="currentStep === 1 && (selectedAppointments.length === 0 && selectedPackages.length === 0)"
                                    :class="{ 'opacity-50 cursor-not-allowed': currentStep === 1 && (selectedAppointments.length === 0 && selectedPackages.length === 0) }"
                                >
                                    Próximo
                                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 ml-1" viewBox="0 0 20 20" fill="currentColor">
                                        <path fill-rule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clip-rule="evenodd" />
                                    </svg>
                                </button>
                                
                                <button 
                                    v-if="currentStep === 3" 
                                    @click="generatePayment" 
                                    :disabled="generatePaymentForm.processing"
                                    class="px-3 py-1.5 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors duration-200 flex items-center text-sm"
                                >
                                    <svg v-if="!generatePaymentForm.processing" xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor">
                                        <path fill-rule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-8-8a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clip-rule="evenodd" />
                                    </svg>
                                    <svg v-else class="animate-spin h-4 w-4 mr-1" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    {{ generatePaymentForm.processing ? 'Processando...' : 'Finalizar e criar pagamentos' }}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </teleport>
    </Modal>
</template>