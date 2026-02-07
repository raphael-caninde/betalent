import { useCalendarStore } from "../Stores/calendarStore";
import { useModalManager } from "./modalManager";
import { useNotifications } from "@/utils/notifications";
import { eventsAreEqual, organizeForBackend } from "../Utils/eventUtils";
import { timeToMinutes, intervalsOverlap } from "../Utils/calendarDateUtils";
import {
    generateUniqueId,
    findFirstConflict,
    hasTimeConflict,
    generateRecurringEvents,
} from "../Utils/calendarLogic.js";
import { format, parseISO } from "date-fns";
import { router } from "@inertiajs/vue3";
import { ref } from "vue";

/**
 * @module useEventManagement
 * @description O "cérebro" que cuida de tudo sobre os eventos do calendário.
 * Ele cria, muda, e apaga os eventos, como um controle remoto.
 */
export function useEventManagement() {
    // --- PEGA AS FERRAMENTAS E AJUDANTES ---
    const store = useCalendarStore(); // Onde guardamos os eventos na tela
    const { modalData, openModal, closeModal } = useModalManager(); // O ajudante que abre e fecha janelinhas
    const { showError, showSuccess } = useNotifications(); // O ajudante que mostra mensagens
    const isLoading = ref(false); // Para saber se está carregando algo

    // Junta as ferramentas de tempo para usar depois
    const dateUtils = { timeToMinutes, intervalsOverlap };

    /**
     * Pega os dados de um novo evento e o salva.
     * @param {object} eventData - As informações do novo evento, como "festa de aniversário".
     */
    const createEvent = (eventData) => {
        const baseEventId = generateUniqueId();
        const baseEvent = { ...eventData, id: baseEventId, status: "pending" };
        const potentialOccurrences = generateRecurringEvents(baseEvent);
        const isSeries = potentialOccurrences.length > 0;

        switch (isSeries) {
            case true:
                isLoading.value = true;
                baseEvent.recurrence_id = baseEventId;
                baseEvent.status = "pending";

                const allNewEvents = [baseEvent, ...potentialOccurrences];
                // const conflict = findFirstConflict(
                //     allNewEvents,
                //     store.events,
                //     dateUtils
                // );

                // if (conflict) {
                //     isLoading.value = false;
                //     return showError(
                //         "Eita :(",
                //         `Já tem algo marcado nesse horário em ${format(
                //             parseISO(conflict.date),
                //             "dd/MM/yyyy"
                //         )}.`
                //     );
                // }

                const organizedDataForBackend = organizeForBackend(allNewEvents);

                router.post(
                    route("tool.calendar.events.store.multiple"),
                    organizedDataForBackend,
                    {
                        preserveState: true,
                        preserveScroll: true,
                        onSuccess: (page) => {
                            // Verifica se há dados de sucesso antes de acessar
                            if (!page.props.flash.success) {
                                showError("Eita :(", "Erro ao tentar agendar...");
                                isLoading.value = false;
                                return;
                            }

                            const eventsCreated = page.props.flash.success.events;
                            const message = page.props.flash.success.message;

                            if (eventsCreated) {
                                store.addEvents(eventsCreated);
                                if (message) showSuccess("Uhulll!!", message);
                                closeModal();
                            }
                        },
                        onError: (error) => {
                            showError("Eita :(", "Erro ao tentar agendar...");
                        },
                        onFinish: () => {
                            isLoading.value = false;
                        },
                    }
                );

                break;
            case false:
                isLoading.value = true;

                router.post(
                    route("tool.calendar.events.store.single"),
                    baseEvent,
                    {
                        preserveState: true,
                        preserveScroll: true,
                        onSuccess: (page) => {
                            console.log("onSuccess chamado", page.props.flash);
                            
                            // Verifica se há dados de sucesso antes de acessar
                            if (!page.props.flash.success) {
                                console.log("Sem flash.success - mostrando erro");
                                showError("Eita :(", "Erro ao tentar agendar...");
                                isLoading.value = false;
                                return;
                            }

                            const eventCreated = page.props.flash.success.event;
                            const message = page.props.flash.success.message;

                            if (eventCreated) {
                                console.log("Evento criado com sucesso - fechando modal");
                                store.addEvents(eventCreated);
                                if (message) showSuccess("Uhulll!!", message);
                                closeModal();
                            }
                        },
                        onError: (errors) => {
                            console.log("onError chamado", errors);
                            showError("Eita :(", "Erro ao tentar agendar...");
                        },
                        onFinish: () => {
                            console.log("onFinish chamado");
                            isLoading.value = false;
                        },
                    }
                );

                break;
        }
    };

    /**
     * Altera o estado de um evento para um novo status específico ('pending', 'done', 'canceled', etc.).
     * Faz uma atualização otimista na store para resposta rápida da UI.
     * @param {object} payload - O payload da operação.
     * @param {object} payload.event - O objeto do evento a ser atualizado.
     * @param {string} payload.to - O novo status para o evento ('done', 'pending', 'canceled').
     */
    const changeEventStatus = ({ event, to: newStatus }) => {
        // 1. Valida se o evento foi fornecido
        if (!event) {
            console.error("Evento não fornecido para alterar o status.");
            return;
        }

        // Não faz nada se o status já for o desejado
        if (event.status === newStatus) {
            console.log("parando aqui");
            return;
        }

        // 2. Guarda o status original para reverter em caso de erro
        const originalStatus = event.status;
        const eventId = event.id;

        // 3. Envia a requisição para o backend
        // Sugestão: considere renomear a rota para 'events.change-status' para refletir a nova funcionalidade
        router.put(
            route("tool.calendar.events.toggle-status", eventId),
            { status: newStatus },
            {
                preserveState: true,
                preserveScroll: true,
                onSuccess: () => {
                    // Atualiza o evento na store localmente
                    store.updateEvent(eventId, { ...event, status: newStatus });

                    if (modalData.event !== undefined) {
                        if (modalData.event.id === eventId) {
                            modalData.event = store.findEventById(eventId);
                        }
                    }

                    // Mapeia os status para mensagens de notificação mais claras
                    const notificationDetails = {
                        done: {
                            title: "Sessão Realizada!",
                            description: "A sessão foi marcada como realizada.",
                        },
                        confirmed: {
                            title: 'Sessão Confirmada!',
                            description: 'A sessão foi marcada como confirmada.'
                        },
                        pending: {
                            title: "Status Pendente",
                            description: "A sessão foi marcada como pendente.",
                        },
                        canceled: {
                            title: "Sessão Cancelada",
                            description: "A sessão foi devidamente cancelada.",
                        },
                        patient_absent: {
                            title: "Paciente Ausente",
                            description:
                                "A sessão foi marcada como paciente ausente.",
                        },
                    };

                    // Seleciona a mensagem apropriada ou usa uma padrão
                    const details = notificationDetails[newStatus] || {
                        title: "Status Atualizado!",
                        description: `A sessão agora está como '${newStatus}'.`,
                    };

                    showSuccess(details.title, details.description);
                },
                onError: () => {
                    // Reverte a mudança na store em caso de falha
                    store.updateEvent(eventId, {
                        ...event,
                        status: originalStatus,
                    });
                    showError(
                        "Opa, algo deu errado",
                        "Não foi possível salvar a alteração. Tente novamente."
                    );
                },
            }
        );
    };

    /**
     * Pega um evento que já existe e muda as informações dele.
     * @param {object} editedEvent - O evento com as informações novas.
     */
    const eventUpdator = (editedEvent) => {
        const originalEvent = store.findEventById(editedEvent.id);
        if (!originalEvent) return;

        if (eventsAreEqual(originalEvent, editedEvent)) {
            closeModal();
            return;
        }

        const isSeries =
            originalEvent.recurrence_id ||
            store.events.some((e) => e.recurrence_id === originalEvent.id);

        if (isSeries) {
            openModal("updateRecurringConfirmation", { event: editedEvent });
        } else {
            // const thisMonthEvents = store.currentMonthEvents;

            // if (hasTimeConflict(editedEvent, thisMonthEvents, dateUtils)) {
            //     return showError(
            //         "Eita :(",
            //         `Esse horário no dia ${format(
            //             parseISO(editedEvent.date),
            //             "dd/MM"
            //         )} já está ocupado.`
            //     );
            // }

            if (editedEvent.recurrence && editedEvent.recurrence !== "none") {
                const baseEventRecurrenceId = generateUniqueId();
                editedEvent.recurrence_id = baseEventRecurrenceId;

                const newBaseEvent = {
                    ...editedEvent,
                    id: editedEvent.id,
                    recurrence_id: editedEvent.recurrence_id,
                };
                const newOccurrences = generateRecurringEvents(newBaseEvent);
                // const conflict = findFirstConflict(
                //     newOccurrences,
                //     [...thisMonthEvents, newBaseEvent],
                //     dateUtils
                // );

                // if (conflict) {
                //     return showError(
                //         "Eita :(",
                //         `Conflito ao repetir a sessão em ${format(
                //             parseISO(conflict.date),
                //             "dd/MM"
                //         )}.`
                //     );
                // }

                const organizedDataForBackend = organizeForBackend([
                    editedEvent,
                    ...newOccurrences,
                ]);

                router.put(
                    route(
                        "tool.calendar.events.update.multiple",
                        originalEvent
                    ),
                    organizedDataForBackend,
                    {
                        preserveState: true,
                        preserveScroll: true,
                        onSuccess: (page) => {
                            const eventsUpdated =
                                page.props.flash.success.events;
                            const message = page.props.flash.success.message;

                            if (eventsUpdated) {
                                const newEvents = eventsUpdated.filter(
                                    (e) => e.id !== editedEvent.id
                                );

                                if (newEvents) {
                                    store.removeEvent(originalEvent.id);
                                    store.addEvents(newEvents);
                                }

                                if (message) showSuccess("Uhulll!!", message);
                            }
                        },
                        onError: () =>
                            showError(
                                "Eita :(",
                                "Erro ao tentar mudar a sessão..."
                            ),
                        onFinish: () => {
                            isLoading.value = false;
                        },
                    }
                );
            } else {
                // Evento sem recorrência
                isLoading.value = true;

                const singleEventData = organizeForBackend([editedEvent]);

                router.put(
                    route(
                        "tool.calendar.events.update.multiple",
                        originalEvent
                    ),
                    singleEventData,
                    {
                        preserveState: true,
                        preserveScroll: true,
                        onSuccess: (page) => {
                            const eventUpdated =
                                page.props.flash.success.events;
                            const message = page.props.flash.success.message;

                            if (eventUpdated) {
                                const newEvent = eventUpdated[0];
                                // store.removeEvent(originalEvent.id);
                                // store.addEvents(newEvent);
                                store.updateEvent(originalEvent.id, newEvent);

                                if (message) showSuccess("Uhulll!!", message);
                            }

                            // Para eventos simples, apenas fecha o modal de edição (não todos)
                            closeModal();
                        },
                        onError: () =>
                            showError(
                                "Eita :(",
                                "Erro ao tentar mudar a sessão..."
                            ),
                        onFinish: () => {
                            isLoading.value = false;
                        },
                    }
                );
            }

            closeModal();
        }
    };

    /**
     * Muda um evento que se repete.
     * @param {string} option - O que o usuário escolheu: "só este", "este e os futuros", ou "todos".
     */
    const updateRecurringEvent = (option) => {
        var editedEvent = modalData.event;
        const originalEvent = store.findEventById(editedEvent.id);
        const thisPatientMonthEvents = store.getPatientMonthEvents(
            originalEvent.patient_id
        );
        const thisMonthEvents = store.currentMonthEvents;

        if (!editedEvent || !originalEvent) return;

        isLoading.value = true;

        switch (option) {
            case "only-this":
                // // 1. Verificar conflitos de horário
                // if (hasTimeConflict(editedEvent, thisMonthEvents, dateUtils)) {
                //     return showError(
                //         "Ops...",
                //         `Já existe uma sessão no dia ${format(
                //             parseISO(editedEvent.date),
                //             "dd/MM"
                //         )}, às ${editedEvent.time.slice(0, 5)}.`
                //     );
                // }

                const singleEventData = {
                    patient_id: editedEvent.patient_id,
                    title: editedEvent.title,
                    description: editedEvent.description,
                    time: editedEvent.time.slice(0, 5),
                    type: editedEvent.type,
                    duration: editedEvent.duration,
                    recurrence_id: editedEvent.recurrence_id,
                    recurrence: editedEvent.recurrence,
                    recurrence_duration: editedEvent.recurrence_duration,
                    status: editedEvent.status,
                    send_reminder: editedEvent.send_reminder,
                    send_reminder_at: editedEvent.send_reminder_at,
                    sync_google_calendar: editedEvent.sync_google_calendar,
                    date: editedEvent.date,
                };

                // 3. Manda pro back usando o endpoint de evento único
                router.put(
                    route("tool.calendar.events.update.single", originalEvent),
                    singleEventData,
                    {
                        preserveState: true,
                        preserveScroll: true,
                        onSuccess: (page) => {
                            const message = page.props.flash.success;
                            store.updateEvent(
                                originalEvent.id,
                                singleEventData
                            );
                            showSuccess("Uhulll!!", message);
                        },
                        onError: () => {
                            showError(
                                "Eita :(",
                                "Erro ao tentar editar a sessão..."
                            );
                        },
                        onFinish: () => {
                            isLoading.value = false;
                        },
                    }
                );

                break;
            case "this-and-future":
                // 1. Check if this is a standalone event
                // Either: no recurrence_id and no other events reference its id
                // Or: has recurrence_id but no other events in the same series exist
                const checkSeriesId =
                    originalEvent.recurrence_id || originalEvent.id;
                const seriesEvents = store.events.filter(
                    (e) =>
                        (e.recurrence_id === checkSeriesId ||
                            e.id === checkSeriesId) &&
                        e.id !== originalEvent.id
                );
                const isStandaloneEvent = seriesEvents.length === 0;

                if (isStandaloneEvent) {
                    // For standalone events, reset serie and redefines it accordingly with the edited event
                    // // 1. Verificar conflitos de horário
                    // if (
                    //     hasTimeConflict(editedEvent, thisMonthEvents, dateUtils)
                    // ) {
                    //     return showError(
                    //         "Ops...",
                    //         `Já existe uma sessão no dia ${format(
                    //             parseISO(editedEvent.date),
                    //             "dd/MM"
                    //         )}, às ${editedEvent.time.slice(0, 5)}.`
                    //     );
                    // }

                    // Regenerate dates for the new serie
                    const regeneratedDates = generateRecurringEvents(
                        editedEvent
                    ).map((e) => e.date);
                    const newSerieDates = [
                        editedEvent.date,
                        ...regeneratedDates,
                    ];

                    // Get the ids from all events of this month before originalEvent.id
                    const thisPatientMonthEventsIds =
                        thisPatientMonthEvents.map((e) => e.id);

                    // 2. Prepara os dados para o backend - apenas uma data
                    const newEventSerieData = {
                        patient_id: editedEvent.patient_id,
                        title: editedEvent.title,
                        description: editedEvent.description,
                        time: editedEvent.time.slice(0, 5),
                        type: editedEvent.type,
                        duration: editedEvent.duration,
                        recurrence: editedEvent.recurrence,
                        recurrence_id: editedEvent.recurrence_id,
                        recurrence_duration: editedEvent.recurrence_duration,
                        send_reminder: editedEvent.send_reminder,
                        send_reminder_at: editedEvent.send_reminder_at,
                        status: editedEvent.status,
                        sync_google_calendar: editedEvent.sync_google_calendar,
                        dates: newSerieDates,
                        event_ids: thisPatientMonthEventsIds,
                    };

                    router.put(
                        route(
                            "tool.calendar.events.update.multiple",
                            originalEvent
                        ),
                        newEventSerieData,
                        {
                            preserveState: true,
                            preserveScroll: true,
                            onSuccess: (page) => {
                                const eventsUpdated =
                                    page.props.flash.success.events;
                                const message =
                                    page.props.flash.success.message;

                                if (eventsUpdated) {
                                    // Remove os eventos antigos do store
                                    store.removeEvents(
                                        thisPatientMonthEventsIds
                                    );

                                    // Adiciona o novo evento ao store
                                    store.addEvents(eventsUpdated);

                                    if (message) {
                                        showSuccess("Uhulll!!", message);

                                        setTimeout(() => {
                                            showSuccess(
                                                "Ah!",
                                                "Ja avisei sobre o reagendamento ;)"
                                            );
                                        }, 1000);
                                    }
                                }
                            },
                            onError: () =>
                                showError(
                                    "Eita :(",
                                    "Erro ao tentar editar a sessão..."
                                ),
                            onFinish: () => {
                                isLoading.value = false;
                                closeModal();
                            },
                        }
                    );

                    break;
                }

                // 2. For recurring events, proceed with normal logic
                const seriesId =
                    originalEvent.recurrence_id || originalEvent.id;
                const refDateTime = new Date(
                    `${editedEvent.date}T${editedEvent.time || "00:00"}`
                );

                // Pega todos os eventos da série que são >= ao evento editado
                const futureEvents = store.events.filter((e) => {
                    const isSameSeries =
                        e.recurrence_id === seriesId || e.id === seriesId;
                    if (!isSameSeries) return false;

                    const eventDateTime = new Date(
                        `${e.date}T${e.time || "00:00"}`
                    );
                    return eventDateTime >= refDateTime;
                });

                // 2. Calcula a diferença de tempo entre o evento original e o editado
                const originalDateTime = new Date(
                    `${originalEvent.date}T${originalEvent.time || "00:00"}`
                );
                const editedDateTime = new Date(
                    `${editedEvent.date}T${editedEvent.time || "00:00"}`
                );
                const timeDifference = editedDateTime - originalDateTime;

                // 3. Aplica a mesma diferença para todos os eventos futuros
                const updatedFutureEvents = futureEvents.map((event) => {
                    if (event.id === editedEvent.id) {
                        // Para o evento sendo editado, usa os dados editados diretamente
                        return {
                            ...editedEvent,
                            recurrence_id: event.recurrence_id, // Mantém o recurrence_id original
                        };
                    } else {
                        // Para os outros eventos, aplica a diferença de tempo
                        const originalEventDateTime = new Date(
                            `${event.date}T${event.time || "00:00"}`
                        );
                        const newEventDateTime = new Date(
                            originalEventDateTime.getTime() + timeDifference
                        );

                        return {
                            ...event,
                            ...editedEvent, // Aplica as mudanças do evento editado
                            id: event.id, // Mantém o ID original
                            date: newEventDateTime.toISOString().split("T")[0],
                            time: newEventDateTime.toTimeString().slice(0, 8),
                            recurrence_id: event.recurrence_id, // Mantém o recurrence_id original
                        };
                    }
                });

                // 4. Verifica conflitos para todos os eventos atualizados
                const eventsToCheck = store.events.filter((e) => {
                    const isSameSeries =
                        e.recurrence_id === seriesId || e.id === seriesId;
                    return !isSameSeries; // Exclui eventos da mesma série da verificação
                });

                // const conflict = findFirstConflict(
                //     updatedFutureEvents,
                //     eventsToCheck,
                //     dateUtils
                // );

                // if (conflict) {
                //     isLoading.value = false;
                //     return showError(
                //         "Eita :(",
                //         `Conflito de horário encontrado em ${format(
                //             parseISO(conflict.date),
                //             "dd/MM/yyyy"
                //         )} às ${conflict.time.slice(0, 5)}.`
                //     );
                // }

                // 5. Prepara os dados para o backend - apenas as datas e dados comuns
                const newEventDates = Array.from(
                    new Set([
                        editedEvent.date,
                        ...updatedFutureEvents.map((event) => event.date),
                    ])
                );

                const seriesEventIds = [
                    originalEvent.id,
                    ...futureEvents.map((event) => event.id),
                ];

                const updateData = {
                    patient_id: editedEvent.patient_id,
                    title: editedEvent.title,
                    description: editedEvent.description,
                    time: editedEvent.time.slice(0, 5),
                    type: editedEvent.type,
                    duration: editedEvent.duration,
                    recurrence: editedEvent.recurrence,
                    recurrence_id: editedEvent.recurrence_id,
                    recurrence_duration: editedEvent.recurrence_duration,
                    send_reminder: editedEvent.send_reminder,
                    send_reminder_at: editedEvent.send_reminder_at,
                    status: editedEvent.status,
                    sync_google_calendar: editedEvent.sync_google_calendar,
                    dates: newEventDates,
                    event_ids: seriesEventIds,
                };

                // 6. Envia para o backend
                router.put(
                    route(
                        "tool.calendar.events.update.multiple",
                        originalEvent
                    ),
                    updateData,
                    {
                        preserveState: true,
                        preserveScroll: true,
                        onSuccess: (page) => {
                            const eventsUpdated =
                                page.props.flash.success.events;
                            const message = page.props.flash.success.message;

                            if (eventsUpdated) {
                                // Remove os eventos antigos do store
                                store.removeEvents(seriesEventIds);

                                // Adiciona os novos eventos ao store
                                store.addEvents(eventsUpdated);

                                if (message) {
                                    showSuccess("Uhulll!!", message);

                                    setTimeout(() => {
                                        showSuccess(
                                            "Ah!",
                                            "Ja avisei sobre o reagendamento ;)"
                                        );
                                    }, 1000);
                                }
                            }
                        },
                        onError: () =>
                            showError(
                                "Eita :(",
                                "Erro ao tentar editar as sessões..."
                            ),
                        onFinish: () => {
                            isLoading.value = false;
                            closeModal();
                        },
                    }
                );

                break;
            case "all":
                // Pega o ID da série
                const allSeriesId =
                    originalEvent.recurrence_id || originalEvent.id;

                // Pega todos os eventos da série
                const allSeriesEvents = store.events.filter((e) => {
                    return (
                        e.recurrence_id === allSeriesId || e.id === allSeriesId
                    );
                });

                // Verifica se é um evento standalone
                const isStandAlone = allSeriesEvents.length <= 1;

                if (isStandAlone) {
                    // For standalone events, reset serie and redefines it accordingly with the edited event
                    // // 1. Verificar conflitos de horário
                    // if (
                    //     hasTimeConflict(editedEvent, thisMonthEvents, dateUtils)
                    // ) {
                    //     return showError(
                    //         "Ops...",
                    //         `Já existe uma sessão no dia ${format(
                    //             parseISO(editedEvent.date),
                    //             "dd/MM"
                    //         )}, às ${editedEvent.time.slice(0, 5)}.`
                    //     );
                    // }

                    // Regenerate dates for the new serie
                    const regeneratedDates = generateRecurringEvents(
                        editedEvent
                    ).map((e) => e.date);
                    const newSerieDates = [
                        editedEvent.date,
                        ...regeneratedDates,
                    ];

                    // Get the ids from all events of this month before originalEvent.id
                    const thisPatientMonthEventsIds =
                        thisPatientMonthEvents.map((e) => e.id);

                    // 2. Prepara os dados para o backend - apenas uma data
                    const newEventSerieData = {
                        patient_id: editedEvent.patient_id,
                        title: editedEvent.title,
                        description: editedEvent.description,
                        time: editedEvent.time.slice(0, 5),
                        type: editedEvent.type,
                        duration: editedEvent.duration,
                        recurrence: editedEvent.recurrence,
                        recurrence_id: editedEvent.recurrence_id,
                        recurrence_duration: editedEvent.recurrence_duration,
                        send_reminder: editedEvent.send_reminder,
                        send_reminder_at: editedEvent.send_reminder_at,
                        status: editedEvent.status,
                        sync_google_calendar: editedEvent.sync_google_calendar,
                        dates: newSerieDates,
                        event_ids: thisPatientMonthEventsIds,
                    };

                    router.put(
                        route(
                            "tool.calendar.events.update.multiple",
                            originalEvent
                        ),
                        newEventSerieData,
                        {
                            preserveState: true,
                            preserveScroll: true,
                            onSuccess: (page) => {
                                const eventsUpdated =
                                    page.props.flash.success.events;
                                const message =
                                    page.props.flash.success.message;

                                if (eventsUpdated) {
                                    // Remove os eventos antigos do store
                                    store.removeEvents(
                                        thisPatientMonthEventsIds
                                    );

                                    // Adiciona o novo evento ao store
                                    store.addEvents(eventsUpdated);

                                    if (message) {
                                        showSuccess("Uhulll!!", message);

                                        setTimeout(() => {
                                            showSuccess(
                                                "Ah!",
                                                "Ja avisei sobre o reagendamento ;)"
                                            );
                                        }, 1000);
                                    }
                                }
                            },
                            onError: () =>
                                showError(
                                    "Eita :(",
                                    "Erro ao tentar editar a sessão..."
                                ),
                            onFinish: () => {
                                isLoading.value = false;
                                closeModal();
                            },
                        }
                    );

                    break;
                }

                // 2. Calcula a diferença de tempo entre o evento original e o editado
                const originalAllDateTime = new Date(
                    `${originalEvent.date}T${originalEvent.time || "00:00"}`
                );
                const editedAllDateTime = new Date(
                    `${editedEvent.date}T${editedEvent.time || "00:00"}`
                );
                const allTimeDifference =
                    editedAllDateTime - originalAllDateTime;

                // 3. Aplica as mudanças para todos os eventos da série
                const updatedAllEvents = allSeriesEvents.map((event) => {
                    if (event.id === editedEvent.id) {
                        // Para o evento sendo editado, usa os dados editados diretamente
                        return {
                            ...editedEvent,
                            recurrence_id: event.recurrence_id, // Mantém o recurrence_id original
                        };
                    } else {
                        // Para os outros eventos, aplica a diferença de tempo
                        const originalEventAllDateTime = new Date(
                            `${event.date}T${event.time || "00:00"}`
                        );
                        const newEventAllDateTime = new Date(
                            originalEventAllDateTime.getTime() +
                            allTimeDifference
                        );

                        return {
                            ...event,
                            ...editedEvent, // Aplica as mudanças do evento editado (título, descrição, etc.)
                            id: event.id, // Mantém o ID original
                            date: newEventAllDateTime
                                .toISOString()
                                .split("T")[0],
                            time: newEventAllDateTime
                                .toTimeString()
                                .slice(0, 8),
                            recurrence_id: event.recurrence_id, // Mantém o recurrence_id original
                        };
                    }
                });

                // 4. Verifica conflitos para todos os eventos atualizados
                const eventsToCheckAll = store.events.filter((e) => {
                    const isSameSeries =
                        e.recurrence_id === allSeriesId || e.id === allSeriesId;
                    return !isSameSeries; // Exclui eventos da mesma série da verificação
                });

                // const conflictAll = findFirstConflict(
                //     updatedAllEvents,
                //     eventsToCheckAll,
                //     dateUtils
                // );

                // if (conflictAll) {
                //     isLoading.value = false;
                //     return showError(
                //         "Eita :(",
                //         `Conflito de horário encontrado em ${format(
                //             parseISO(conflictAll.date),
                //             "dd/MM/yyyy"
                //         )} às ${conflictAll.time.slice(0, 5)}.`
                //     );
                // }

                // 5. Prepara os dados para o backend - apenas as datas e dados comuns
                const allDates = updatedAllEvents.map((event) => event.date);
                const allEventIds = allSeriesEvents.map((event) => event.id);
                const updateAllData = {
                    patient_id: editedEvent.patient_id,
                    title: editedEvent.title,
                    description: editedEvent.description,
                    time: editedEvent.time.slice(0, 5),
                    type: editedEvent.type,
                    duration: editedEvent.duration,
                    recurrence: editedEvent.recurrence,
                    recurrence_id: editedEvent.recurrence_id,
                    recurrence_duration: editedEvent.recurrence_duration,
                    send_reminder: editedEvent.send_reminder,
                    send_reminder_at: editedEvent.send_reminder_at,
                    status: editedEvent.status,
                    sync_google_calendar: editedEvent.sync_google_calendar,
                    dates: allDates,
                    event_ids: allEventIds,
                };

                if (updateAllData.recurrence == "none") {
                    updateAllData.recurrence_duration = null;
                    updateAllData.recurrence_id = null;
                    updateAllData.dates = [allDates[0]];
                }

                // 6. Envia para o backend
                router.put(
                    route(
                        "tool.calendar.events.update.multiple",
                        originalEvent
                    ),
                    updateAllData,
                    {
                        preserveState: true,
                        preserveScroll: true,
                        onSuccess: (page) => {
                            const eventsUpdated =
                                page.props.flash.success.events;
                            const message = page.props.flash.success.message;

                            if (eventsUpdated) {
                                // Remove os eventos antigos do store
                                allSeriesEvents.forEach((event) => {
                                    store.removeEvents(event.id);
                                });

                                // Adiciona os novos eventos ao store
                                store.addEvents(eventsUpdated);

                                if (message) {
                                    showSuccess("Uhulll!!", message);

                                    setTimeout(() => {
                                        showSuccess(
                                            "Ah!",
                                            "Toda a série foi reagendada ;)"
                                        );
                                    }, 1000);
                                }
                            }
                        },
                        onError: () =>
                            showError(
                                "Eita :(",
                                "Erro ao tentar editar toda a série..."
                            ),
                        onFinish: () => {
                            isLoading.value = false;
                            closeModal();
                        },
                    }
                );

                break;
        }

        closeModal();
        isLoading.value = false;
    };

    /**
     * Pergunta ao usuário se ele quer mesmo apagar um evento.
     * @param {object} event - O evento que talvez será apagado.
     */
    const requestDeletion = (event) => {
        if (!event) return;
        const isSeries = event.recurrence_id || store.events.some((e) => e.recurrence_id === event.id);
        openModal(isSeries ? "deleteRecurring" : "deleteSingle", { event });
    };

    /**
     * Apaga um ou mais eventos de verdade.
     * @param {string} option - O que o usuário escolheu: "só este", "este e os futuros", ou "todos".
     */
    const deleteEvent = (option) => {
        const eventToDelete = modalData.event;

        if (!eventToDelete) return;
        let idsToRemove = getIdsToRemove(option, eventToDelete);

        const availableOptions = ["only-this", "this-and-future", "all"];

        if (!availableOptions.includes(option)) {
            console.error("Opção inválida:", option);
            closeModal();
            return;
        }

        switch (option) {
            case "only-this":
                if (eventToDelete.recurrence_id) {
                    const seriesId = eventToDelete.recurrence_id;
                    const seriesEvents = store.events.filter(
                        (e) => e.recurrence_id === seriesId
                    );

                    // Se o evento for o penúltimo da serie, encerrar a série
                    if (seriesEvents.length === 2) {
                        const remainingEvent = seriesEvents.find(
                            (e) => e.id !== eventToDelete.id
                        );

                        remainingEvent.recurrence = "none";
                        remainingEvent.recurrence_id = null;
                        remainingEvent.recurrence_duration = null;

                        router.put(route("tool.calendar.events.update.single", remainingEvent.id), remainingEvent, {
                            onSuccess: () => {
                                store.updateEvent(
                                    remainingEvent.id,
                                    remainingEvent
                                );
                                showSuccess(
                                    "Uhulll!!",
                                    `Evento apagado. Série encerrada.`
                                );

                                closeModal();
                            },
                            onError: () =>
                                showError(
                                    "Eita :(",
                                    "Erro ao tentar encerrar a série..."
                                ),
                            onFinish: () => {
                                isLoading.value = false;
                            },
                        });
                    }

                    // Se o evento for o último da série, apagar a série toda
                    else if (seriesEvents.length === 1) {
                        deleteMultipleIds([eventToDelete.id]);
                        return;
                    }
                }

                deleteMultipleIds(idsToRemove);
                break;
            default:
                deleteMultipleIds(idsToRemove);
        }

        closeModal();
    };

    const getIdsToRemove = (eventType, rootEvent) => {
        const seriesId = rootEvent.recurrence_id || rootEvent.id;

        const allSeriesEvents = store.events.filter(
            (e) => e.recurrence_id === seriesId || e.id === seriesId
        );

        switch (eventType) {
            case "only-this":
                return [rootEvent.id];
            case "this-and-future":
                const refDateTime = new Date(
                    `${rootEvent.date}T${rootEvent.time || "00:00"}`
                );
                return allSeriesEvents
                    .filter(
                        (e) =>
                            new Date(`${e.date}T${e.time || "00:00"}`) >=
                            refDateTime
                    )
                    .map((e) => e.id);
            case "all":
                return allSeriesEvents.map((e) => e.id);
            default:
                console.error("Tipo de evento inválido:", eventType);
                return [];
        }
    };

    const deleteMultipleIds = (eventIds) => {
        router.post(route("tool.calendar.events.destroy.multiple"), { event_ids: eventIds }, {
            onSuccess: () => {
                store.removeEvents(eventIds);
                showSuccess("Uhulll!!", `Eventos apagados.`);
            },
            onError: (response) => {
                console.log(response)
                showError("Eita :(", "Erro ao tentar deletar as sessões...")
            },
            onFinish: () => {
                isLoading.value = false;
            },
        });
    };

    /**
     * Muda a data e a hora de um evento, como arrastar e soltar.
     * @param {object} event - O evento que foi arrastado.
     * @param {string} newDate - A nova data.
     * @param {string} newTime - O novo horário.
     */
    const rescheduleEvent = (event, newDate, newTime) => {
        eventUpdator({ ...event, date: newDate, time: newTime });
    };

    return {
        isLoading,

        // Funções principais
        createEvent,
        changeEventStatus,
        eventUpdator,
        updateRecurringEvent,
        deleteEvent,

        // Ações da tela
        requestDeletion,
        rescheduleEvent,
    };
}
