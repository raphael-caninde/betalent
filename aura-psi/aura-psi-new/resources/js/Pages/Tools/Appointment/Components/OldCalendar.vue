<script setup>
import { onMounted, ref, nextTick, computed, watch } from "vue";
import { usePage, useForm, router } from "@inertiajs/vue3";
import { toast } from "vue3-toastify";

const emit = defineEmits(['update-session']);

const props = defineProps({
    daysOfWeek: {
        type: Array,
        default: () => []
    },
    dateNow: {
        type: String,
        default: () => new Date().toISOString().split('T')[0]
    },
    startHour: {
        type: Number,
        default: 6
    },
    endHour: {
        type: Number,
        default: 22
    },
    interval: {
        type: Number,
        default: 30
    },
    activeView: {
        type: String,
        required: true
    }
});

const appointments = ref([]);
const sessionsWeeks = ref([]);
const calendarRef = ref(null);
const selectedCell = ref(null);
const isDragging = ref(false);
const startX = ref(0);
const startY = ref(0);
const scrollLeft = ref(0);
const scrollTop = ref(0);

// Adicionar refs para controle do drag and drop
const draggingSession = ref(null);
const dragOverCell = ref(null);

// Adicionar ref para armazenar a posição do scroll
const scrollPosition = ref({ left: 0, top: 0 });

// Adicionar ref para controlar se já fez o scroll inicial
const initialScrollDone = ref(false);

const page = usePage();

// Constantes de scroll
const scrollSpeed = 25;
const scrollThreshold = 250;
const headerOffset = 140; // Aumentado para considerar todo o cabeçalho + navegação
const scrollInterval = 16;

// Função auxiliar para converter horário em minutos
function timeToMinutes(time) {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
}

// Calcula os horários com base nas props
const hours = computed(() => {
    const slotsPerHour = 60 / props.interval;
    const totalHours = props.endHour - props.startHour;
    const totalSlots = totalHours * slotsPerHour;

    return Array.from({ length: totalSlots }, (_, i) => {
        const totalMinutes = (props.startHour * 60) + (i * props.interval);
        const hour = Math.floor(totalMinutes / 60).toString().padStart(2, "0");
        const minutes = (totalMinutes % 60).toString().padStart(2, "0");
        return `${hour}:${minutes}`;
    });
});

onMounted(() => {
    initializeCalendar();
    // Só fazer scroll para o horário atual na primeira vez e se não estiver na view semanal
    if (!initialScrollDone.value && props.activeView !== 'weekly_appointments') {
        scrollToCurrentTime();
        initialScrollDone.value = true;
    }
    initializeDragScroll();
});

// Observar mudanças na view ativa
watch(() => props.activeView, (newView) => {
    // Se mudar para a view diária e ainda não fez o scroll inicial
    if (newView === 'daily_appointments' && !initialScrollDone.value) {
        scrollToCurrentTime();
        initialScrollDone.value = true;
    }
});

function initializeDragScroll() {
    const calendar = calendarRef.value;
    if (!calendar) return;

    calendar.addEventListener('mousedown', startDragging);
    window.addEventListener('mousemove', drag);
    window.addEventListener('mouseup', stopDragging);

    // Previne seleção de texto durante o arraste
    calendar.addEventListener('selectstart', (e) => {
        if (isDragging.value) e.preventDefault();
    });
}

function startDragging(e) {
    // Não iniciar drag do calendário se estivermos arrastando uma sessão
    if (e.target.closest('[draggable="true"]')) return;
    
    if (!calendarRef.value) return;

    isDragging.value = true;
    startX.value = e.pageX - calendarRef.value.offsetLeft;
    startY.value = e.pageY - calendarRef.value.offsetTop;
    scrollLeft.value = calendarRef.value.scrollLeft;
    scrollTop.value = calendarRef.value.scrollTop;

    calendarRef.value.style.cursor = 'grabbing';
    document.body.style.userSelect = 'none';
}

function drag(e) {
    // Não fazer scroll se estivermos arrastando uma sessão
    if (draggingSession.value || !isDragging.value || !calendarRef.value) return;

    e.preventDefault();
    const x = e.pageX - calendarRef.value.offsetLeft;
    const y = e.pageY - calendarRef.value.offsetTop;
    const walkX = (x - startX.value) * 1.5;
    const walkY = (y - startY.value) * 1.5;

    calendarRef.value.scrollLeft = scrollLeft.value - walkX;
    calendarRef.value.scrollTop = scrollTop.value - walkY;
}

function stopDragging() {
    isDragging.value = false;
    if (calendarRef.value) {
        calendarRef.value.style.cursor = 'grab';
    }
    document.body.style.userSelect = '';
}

function initializeCalendar() {
    sessionsWeeks.value = props.daysOfWeek
        .filter(day => day.session_count > 0)
        .map(day => ({
            date: day.date,
            sessions: day.sessions
        }));

    if (props.daysOfWeek?.length > 0) {
        const initialDay = props.daysOfWeek.find(day => day.date === props.dateNow);
        if (initialDay) {
            appointments.value = initialDay.sessions;
        }
    }
}

function scrollToCurrentTime() {
    nextTick(() => {
        // Não fazer scroll se estiver na view semanal
        if (props.activeView === 'weekly_appointments') return;

        const now = new Date();
        const currentHour = now.getHours();
        const currentMinutes = now.getMinutes();

        // Encontra o slot de tempo mais próximo com base no intervalo
        const roundedMinutes = Math.floor(currentMinutes / props.interval) * props.interval;
        const timeString = `${currentHour.toString().padStart(2, "0")}:${roundedMinutes.toString().padStart(2, "0")}`;

        const rowElement = calendarRef.value?.querySelector(`[data-hour="${timeString}"]`);
        if (rowElement) {
            // Usar scrollTo em vez de scrollIntoView para mais controle
            const topOffset = rowElement.offsetTop - (calendarRef.value.clientHeight / 2);
            calendarRef.value.scrollTo({
                top: topOffset,
                behavior: "smooth"
            });
            rowElement.classList.add('border-l-4', 'border-indigo-500');
        }
    });
}

function hasSessionsForDate(date) {
    return sessionsWeeks.value.some(session => session.date === date);
}

function getSessionAtTime(date, time) {
    const daySession = sessionsWeeks.value.find(session => session.date === date);
    if (!daySession?.sessions) return null;

    const slotMinutes = timeToMinutes(time);
    const slotEndMinutes = slotMinutes + props.interval;

    return Object.values(daySession.sessions).find(session => {
        const sessionMinutes = timeToMinutes(session.start_time);
        return sessionMinutes >= slotMinutes && sessionMinutes < slotEndMinutes;
    }) || null;
}

function getStatusClasses(status) {
    const baseClasses = 'absolute inline-flex h-full w-full rounded-full';
    const statusClasses = {
        pending: 'bg-amber-400',
        confirmed: 'bg-emerald-400',
        cancelled: 'bg-rose-400'
    };
    return `${baseClasses} ${statusClasses[status] || ''}`;
}

function selectCell(date, time) {
    if (!isDragging.value) {
        selectedCell.value = `${date}-${time}`;
    }
}

function isCurrentTimeSlot(time) {
    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const slotMinutes = timeToMinutes(time);
    return currentMinutes >= slotMinutes && currentMinutes < (slotMinutes + props.interval);
}

function formatDate(dateString) {
    const [year, month, day] = dateString.split('-');
    const date = new Date(year, month - 1, day);

    return new Intl.DateTimeFormat('pt-BR', {
        day: 'numeric',
        month: 'numeric'
    }).format(date);
}

function getCardClasses(status) {
    const baseClasses = 'flex items-center gap-2 p-1.5 rounded-lg shadow-sm border transition-all duration-200 hover:shadow-md';
    const statusClasses = {
        pending: 'bg-amber-50 dark:bg-amber-900/20 border-amber-200 dark:border-amber-800',
        confirmed: 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800',
        cancelled: 'bg-rose-50 dark:bg-rose-900/20 border-rose-200 dark:border-rose-800'
    };
    return `${baseClasses} ${statusClasses[status] || ''}`;
}

// Melhorar o tooltip da sessão
function getSessionTooltip(session) {
    const status = {
        pending: '🕒 Aguardando Confirmação',
        confirmed: '✅ Confirmada',
        cancelled: '❌ Cancelada'
    };
    
    const duration = calculateSessionDuration(session.start_time, session.end_time);
    
    return `${session.patient.name}
        Horário: ${session.start_time} - ${session.end_time}
        Duração: ${duration}
        Status: ${status[session.status]}
    `;
}

// Adicionar função para lidar com clique na sessão
function handleSessionClick(session) {
    if (!isDragging.value) {
        window.location.href = route('sessions.edit', session.id);
    }
}

// Função para verificar se um slot está dentro do período de uma sessão
function isWithinSessionPeriod(date, time) {
    const daySession = sessionsWeeks.value.find(session => session.date === date);
    if (!daySession?.sessions) return false;

    return Object.values(daySession.sessions).some(session => {
        const slotMinutes = timeToMinutes(time);
        const sessionStartMinutes = timeToMinutes(session.start_time);
        const sessionEndMinutes = timeToMinutes(session.end_time);
        
        // Incluir o horário de início mas não o de término
        return slotMinutes >= sessionStartMinutes && slotMinutes < sessionEndMinutes;
    });
}

// Função para obter as classes do período da sessão
function getSessionPeriodClasses(date, time) {
    const daySession = sessionsWeeks.value.find(session => session.date === date);
    if (!daySession?.sessions) return '';

    const session = Object.values(daySession.sessions).find(session => {
        const slotMinutes = timeToMinutes(time);
        const sessionStartMinutes = timeToMinutes(session.start_time);
        const sessionEndMinutes = timeToMinutes(session.end_time);
        
        return slotMinutes >= sessionStartMinutes && slotMinutes < sessionEndMinutes;
    });

    if (!session) return '';

    const statusClasses = {
        pending: 'bg-amber-400/70 dark:bg-amber-900/50',
        confirmed: 'bg-emerald-50/50 dark:bg-emerald-900/30',
        cancelled: 'bg-rose-50/50 dark:bg-rose-900/30'
    };

    return statusClasses[session.status] || '';
}

// Função para calcular a duração da sessão
function calculateSessionDuration(startTime, endTime) {
    const start = timeToMinutes(startTime);
    const end = timeToMinutes(endTime);
    const durationInMinutes = end - start;
    
    const hours = Math.floor(durationInMinutes / 60);
    const minutes = durationInMinutes % 60;
    
    if (hours > 0) {
        return `${hours}h${minutes > 0 ? minutes + 'min' : ''}`;
    }
    
    return `${minutes}min`;
}

// Função para verificar se o horário está disponível
function isTimeSlotAvailable(date, time) {
    const daySession = sessionsWeeks.value.find(session => session.date === date);
    if (!daySession?.sessions) return true;

    const targetMinutes = timeToMinutes(time);
    
    return !Object.values(daySession.sessions).some(session => {
        const sessionStartMinutes = timeToMinutes(session.start_time);
        const sessionEndMinutes = timeToMinutes(session.end_time);
        return targetMinutes >= sessionStartMinutes && targetMinutes < sessionEndMinutes;
    });
}

// Funções para drag and drop
function handleDragStart(e, session) {
    draggingSession.value = session;
    e.target.classList.add('dragging');
    
    // Adicionar feedback visual ao cursor
    const dragImage = e.target.cloneNode(true);
    dragImage.style.opacity = '0.6';
    dragImage.style.position = 'absolute';
    dragImage.style.top = '-1000px';
    document.body.appendChild(dragImage);
    e.dataTransfer.setDragImage(dragImage, 0, 0);
    
    // Remover o elemento clone após o drag
    setTimeout(() => document.body.removeChild(dragImage), 0);
}

function handleDragEnd(e) {
    e.stopPropagation();
    draggingSession.value = null;
    dragOverCell.value = null;
    e.target.classList.remove('dragging');
    stopAutoScroll();
}

function handleAutoScroll(e) {
    // Só fazer auto-scroll se estiver arrastando uma sessão E mouse estiver próximo às bordas
    if (!calendarRef.value || !draggingSession.value) return;
    
    const container = calendarRef.value;
    const rect = container.getBoundingClientRect();
    const mouseY = e.clientY;
    
    // Aumentar a área "segura" onde não acontece auto-scroll
    const safeArea = 80; // Área maior onde não acontece scroll
    
    // Se o mouse estiver longe das bordas, não fazer scroll
    if (mouseY > rect.top + headerOffset + safeArea && 
        mouseY < rect.bottom - safeArea) {
        stopAutoScroll();
        return;
    }
    
    // Calcular velocidade baseada na distância da borda
    if (mouseY < rect.top + headerOffset + safeArea) {
        const scrollAmount = 5; // Velocidade reduzida
        if (container.scrollTop > 0) {
            container.scrollTop -= scrollAmount;
        }
    } else if (mouseY > rect.bottom - safeArea) {
        const scrollAmount = 5; // Velocidade reduzida
        if (container.scrollTop < container.scrollHeight - container.clientHeight) {
            container.scrollTop += scrollAmount;
        }
    }
}

function handleDragOver(e, date, time) {
    if (!draggingSession.value) return;
    
    e.preventDefault();
    
    // Verificar se o horário está disponível
    if (isTimeSlotAvailable(date, time)) {
        dragOverCell.value = { date, time };
        e.dataTransfer.dropEffect = 'move';
        
        // Usar requestAnimationFrame para melhor performance
        requestAnimationFrame(() => {
            // Só chamar handleAutoScroll se o mouse estiver próximo às bordas
            const rect = calendarRef.value.getBoundingClientRect();
            const mouseY = e.clientY;
            const safeArea = 80;
            
            if (mouseY < rect.top + headerOffset + safeArea || 
                mouseY > rect.bottom - safeArea) {
                handleAutoScroll(e);
            }
        });
    } else {
        dragOverCell.value = null;
        e.dataTransfer.dropEffect = 'none';
        stopAutoScroll();
    }
}

function handleDrop(e, date, time) {
    e.preventDefault();
    if (!draggingSession.value || !isTimeSlotAvailable(date, time)) return;

    // Salvar o horário para fazer scroll depois
    const targetTime = time;

    // Calcular a diferença de tempo para manter a mesma duração
    const sessionDuration = timeToMinutes(draggingSession.value.end_time) - 
                          timeToMinutes(draggingSession.value.start_time);
    
    const newStartMinutes = timeToMinutes(time);
    const newEndMinutes = newStartMinutes + sessionDuration;
    const newEndTime = `${Math.floor(newEndMinutes / 60).toString().padStart(2, '0')}:${(newEndMinutes % 60).toString().padStart(2, '0')}`;

    handleUpdateSession({
        sessionId: draggingSession.value.id,
        newDate: date,
        newStartTime: time,
        newEndTime: newEndTime,
        targetTime: targetTime // Passar o horário alvo
    });
}

// Adicionar nova função para scroll até o horário da sessão
function scrollToSessionTime(timeString) {
    setTimeout(() => {
        const rowElement = calendarRef.value?.querySelector(`[data-hour="${timeString}"]`);
        if (rowElement) {
            const container = calendarRef.value;
            const containerHeight = container.clientHeight;
            const rowTop = rowElement.offsetTop;
            const scrollPosition = rowTop - (containerHeight * 0.4);
            
            container.scrollTo({
                top: scrollPosition,
                behavior: "smooth"
            });
        }
    }, 100);
}

const handleUpdateSession = async ({ sessionId, newDate, newStartTime, newEndTime, targetTime }) => {
  

    router.visit(route('sessions.reschedule.calendar.week', sessionId), {
        method: 'put',
        preserveScroll: true,
        preserveState: true,
        data: {
            date: newDate,
            start_time: newStartTime,
            end_time: newEndTime
        },
        onSuccess: (response) => {
            // Atualizar dados e fazer scroll
            const newData = response.props;
            sessionsWeeks.value = newData.daysOfWeek
                .filter(day => day.session_count > 0)
                .map(day => ({
                    date: day.date,
                    sessions: day.sessions
                }));

            toast('Sessão atualizada com sucesso!', {
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.SUCCESS
            });
            
            scrollToSessionTime(targetTime);
           
        },
        onError: () => {
            toast('Erro ao atualizar sessão!', {
                position: toast.POSITION.TOP_RIGHT,
                type: toast.TYPE.ERROR
            });
         
        },
        onFinish: () => {
           
        }
    });
};

function stopAutoScroll() {
    if (autoScrollInterval.value) {
        clearInterval(autoScrollInterval.value);
        autoScrollInterval.value = null;
    }
}

</script>

<template>
    <div class="overflow-hidden rounded-2xl bg-white dark:bg-dark-eval-1 shadow-md border dark:border-gray-700">
        <!-- Adicionar legenda -->
        <div class="p-3 border-b dark:border-gray-700">
            <div class="flex items-center justify-end gap-4 text-xs">
                <div class="flex items-center gap-2">
                    <span class="h-2.5 w-2.5 rounded-full bg-amber-400"></span>
                    <span class="text-gray-600 dark:text-gray-400">Aguardando Confirmação</span>
                </div>
                <div class="flex items-center gap-2">
                    <span class="h-2.5 w-2.5 rounded-full bg-emerald-400"></span>
                    <span class="text-gray-600 dark:text-gray-400">Confirmada</span>
                </div>
                <div class="flex items-center gap-2">
                    <span class="h-2.5 w-2.5 rounded-full bg-rose-400"></span>
                    <span class="text-gray-600 dark:text-gray-400">Cancelada</span>
                </div>
            </div>
        </div>

        <div
            ref="calendarRef"
            class="relative overflow-x-auto overflow-y-scroll max-h-[500px] custom-scrollbar"
            :class="{
                'cursor-grab': !draggingSession,
                'cursor-grabbing': isDragging && !draggingSession
            }"
        >
            <table class="w-full text-sm">
                <!-- Cabeçalho -->
                <thead class="sticky top-0 z-20 bg-white dark:bg-dark-eval-1 shadow-sm">
                    <tr>
                        <th scope="col" class="px-4 py-3 border-b dark:border-gray-700"></th>
                        <th
                            v-for="day in daysOfWeek"
                            :key="day.date"
                            scope="col"
                            class="px-4 py-3 text-center border-b dark:border-gray-700"
                            :class="{
                                'bg-indigo-50 dark:bg-indigo-900/30 border-b-2 border-indigo-500': day.date === dateNow,
                                'font-semibold': day.date === dateNow
                            }"
                        >
                            <div class="flex flex-col items-center gap-0.5">
                                <span class="font-medium text-gray-900 dark:text-white">
                                    {{ day.day_name }}
                                </span>
                                <span class="text-xs" :class="{
                                    'text-indigo-600 dark:text-indigo-400': day.date === dateNow,
                                    'text-gray-500 dark:text-gray-400': day.date !== dateNow
                                }">
                                    {{ formatDate(day.date) }}
                                </span>
                            </div>
                        </th>
                    </tr>
                </thead>

                <!-- Corpo -->
                <tbody>
                    <tr
                        v-for="time in hours"
                        :key="time"
                        :data-hour="time"
                        :class="[
                            {'bg-indigo-50/50 dark:bg-indigo-900/10': isCurrentTimeSlot(time)},
                            // Destacar a linha da hora quando houver drag over
                            {'bg-indigo-50/30 dark:bg-indigo-900/20': dragOverCell?.time === time}
                        ]"
                    >
                        <th 
                            scope="row" 
                            class="sticky left-0 z-10 bg-white dark:bg-dark-eval-1 px-4 py-3 font-medium text-gray-500 dark:text-gray-400 text-center border-r dark:border-gray-700 text-xs"
                            :class="{'text-indigo-600 dark:text-indigo-400': dragOverCell?.time === time}"
                        >
                            {{ time }}
                        </th>
                        <td
                            v-for="day in daysOfWeek"
                            :key="day.date"
                            class="px-2 py-2 relative group"
                            :class="[
                                getSessionPeriodClasses(day.date, time),
                                {
                                    'drag-over': dragOverCell?.date === day.date && dragOverCell?.time === time && isTimeSlotAvailable(day.date, time),
                                    'hover:bg-gray-50/50 dark:hover:bg-dark-eval-2/20': !getSessionAtTime(day.date, time)
                                }
                            ]"
                            @click="selectCell(day.date, time)"
                            @dragover="handleDragOver($event, day.date, time)"
                            @drop="handleDrop($event, day.date, time)"
                        >
                            <!-- Div para o background do dia atual -->
                            <div 
                                v-if="day.date === dateNow" 
                                class="absolute inset-0 bg-indigo-50/20 dark:bg-indigo-900/10 z-0"
                            ></div>
                            
                            <!-- Div para o background do período da sessão -->
                            <div 
                                :class="[
                                    'absolute inset-0 z-1',
                                    getSessionPeriodClasses(day.date, time)
                                ]"
                            ></div>
                            
                            <!-- Conteúdo da célula -->
                            <div 
                                class="relative z-2"
                                :class="{'drag-over': dragOverCell?.date === day.date && dragOverCell?.time === time && isTimeSlotAvailable(day.date, time)}"
                                @click="selectCell(day.date, time)"
                                @dragover="handleDragOver($event, day.date, time)"
                                @drop="handleDrop($event, day.date, time)"
                            >
                                <div
                                    v-if="getSessionAtTime(day.date, time)"
                                    :class="[
                                        getCardClasses(getSessionAtTime(day.date, time).status),
                                        'cursor-move hover:scale-[1.02] active:scale-[0.98]',
                                        'hover:shadow-md transition-all duration-200'
                                    ]"
                                    draggable="true"
                                    @dragstart="handleDragStart($event, getSessionAtTime(day.date, time))"
                                    @dragend="handleDragEnd($event)"
                                    :title="getSessionTooltip(getSessionAtTime(day.date, time))"
                                >
                                    <span class="relative flex h-2.5 w-2.5 flex-shrink-0">
                                        <span
                                            :class="[
                                                getStatusClasses(getSessionAtTime(day.date, time).status),
                                                {'animate-ping opacity-75': getSessionAtTime(day.date, time).status === 'pending'}
                                            ]"
                                        ></span>
                                        <span
                                            class="relative inline-flex rounded-full h-2.5 w-2.5"
                                            :class="getStatusClasses(getSessionAtTime(day.date, time).status)"
                                        ></span>
                                    </span>
                                    <div class="flex flex-col min-w-0">
                                        <span class="text-xs font-medium text-gray-700 dark:text-gray-200 truncate">
                                            {{ getSessionAtTime(day.date, time).patient.name }}
                                        </span>
                                        <div class="flex items-center gap-1 text-[10px] text-gray-500 dark:text-gray-400">
                                            <span>{{ getSessionAtTime(day.date, time).start_time }} - {{ getSessionAtTime(day.date, time).end_time }}</span>
                                            <span class="text-gray-400 dark:text-gray-500">•</span>
                                            <span>{{ calculateSessionDuration(
                                                getSessionAtTime(day.date, time).start_time,
                                                getSessionAtTime(day.date, time).end_time
                                            ) }}</span>
                                        </div>
                                    </div>
                                </div>
                                <div
                                    v-else
                                    class="h-7 rounded-lg border-2 border-dashed border-transparent 
                                           group-hover:border-gray-200 dark:group-hover:border-gray-700 
                                           transition-colors duration-200"
                                    :title="`Horário disponível: ${time}`"
                                ></div>
                            </div>
                        </td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
</template>

<style scoped>
.custom-scrollbar {
    scrollbar-width: thin;
    scrollbar-color: #cbd5e1 transparent;
    scroll-behavior: smooth;
}

.custom-scrollbar::-webkit-scrollbar {
    width: 8px;
    height: 8px;
}

.custom-scrollbar::-webkit-scrollbar-track {
    background: transparent;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 4px;
    border: 2px solid transparent;
    background-clip: padding-box;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
    border: 2px solid transparent;
    background-clip: padding-box;
}

.dark .custom-scrollbar {
    scrollbar-color: #475569 transparent;
}

.dark .custom-scrollbar::-webkit-scrollbar-thumb {
    background: #475569;
}

/* Adicionar animações suaves */
[data-hour] {
    transition: none;
}

/* Melhorar visibilidade do horário atual */
[data-hour].current-time {
    position: relative;
}

[data-hour].current-time::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    height: 2px;
    background: linear-gradient(90deg, #6366f1 0%, transparent 100%);
    animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
    0%, 100% {
        opacity: 1;
    }
    50% {
        opacity: 0.5;
    }
}

/* Ajustar células */
td {
    transition: none;
    height: 31px;
    min-height: 31px;
    border-bottom: 1px solid rgb(209 213 219 / 0.3);
}

.dark td {
    border-bottom: 1px solid rgb(55 65 81 / 0.3);
}

/* Remover completamente as bordas das células com sessão */
td[class*="bg-amber"],
td[class*="bg-emerald"],
td[class*="bg-rose"] {
    border-bottom: none !important;
}

.dark td[class*="bg-amber"],
.dark td[class*="bg-emerald"],
.dark td[class*="bg-rose"] {
    border-bottom: none !important;
}

/* Estilos para drag and drop */
.dragging {
    opacity: 0.6;
    transform: scale(0.95);
    transition: all 0.2s ease;
    box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
}

.drag-over {
    background-color: rgba(99, 102, 241, 0.1) !important;
    border: 2px dashed rgb(99, 102, 241) !important;
    box-shadow: inset 0 0 10px rgba(99, 102, 241, 0.1);
    transition: all 0.2s ease !important;
}

.dark .drag-over {
    background-color: rgba(99, 102, 241, 0.2) !important;
    border: 2px dashed rgb(99, 102, 241) !important;
    box-shadow: inset 0 0 10px rgba(99, 102, 241, 0.2);
}

/* Cursor move para indicar que o card é arrastável */
[draggable="true"] {
    cursor: move;
    transition: all 0.2s ease;
}

/* Remover ou ajustar os indicadores de auto-scroll */
.custom-scrollbar::before,
.custom-scrollbar::after {
    display: none; /* Remover completamente os indicadores */
}

/* Se quiser manter apenas o indicador inferior */
/*.custom-scrollbar::before {
    display: none;
}

.custom-scrollbar::after {
    content: '';
    position: absolute;
    left: 0;
    right: 0;
    height: 150px;
    bottom: 0;
    pointer-events: none;
    opacity: 0;
    transition: opacity 0.3s;
    z-index: 30;
    background: linear-gradient(to top, rgba(99, 102, 241, 0.3), transparent);
}*/

/* Garantir que os backgrounds das sessões tenham prioridade */
[class*="bg-amber"],
[class*="bg-emerald"],
[class*="bg-rose"] {
    position: relative;
    z-index: 1;
}

/* Reduzir a intensidade do background do dia atual */
.bg-indigo-50\/10 {
    z-index: 0;
}

/* Manter o destaque do drag-over sempre visível */
.drag-over {
    z-index: 2 !important;
}

/* Remover z-index e usar mix-blend-mode */
td[class*="bg-amber"],
td[class*="bg-emerald"],
td[class*="bg-rose"] {
    mix-blend-mode: multiply;
}

.dark td[class*="bg-amber"],
.dark td[class*="bg-emerald"],
.dark td[class*="bg-rose"] {
    mix-blend-mode: screen;
}

/* Manter apenas o z-index do drag-over */
.drag-over {
    z-index: 2;
    position: relative;
}

.z-0 {
    z-index: 0;
}
.z-1 {
    z-index: 1;
}
.z-2 {
    z-index: 2;
}

/* Adicionar transição suave para o destaque da hora */
[data-hour] {
    transition: background-color 0.2s ease;
}

/* Destacar a hora na coluna do horário */
[data-hour].highlight-time th {
    color: rgb(79 70 229) !important;
    font-weight: 600;
}

.dark [data-hour].highlight-time th {
    color: rgb(129 140 248) !important;
}
</style>
