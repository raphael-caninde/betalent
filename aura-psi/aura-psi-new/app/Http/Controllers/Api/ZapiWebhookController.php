<?php

namespace App\Http\Controllers\Api;

use App\Enums\Tools\AuraCalendar\CalendarEventStatusEnum;
use App\Enums\Tools\Finance\ToolFinanceStatusEnum;
use App\Enums\WhatsApp\WhatsAppButtonReplyEnum;
use App\Http\Controllers\Controller;
use App\Jobs\{ProcessDocumentJob};
use App\Jobs\{SendUserNotificationJob};
use App\Jobs\{SendWhatsAppMessageOnSessionCancelled, SendWhatsAppMessageOnSessionConfirmation};
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Models\{PaymentProof};
use App\Models\{Finance};
use App\Models\Patients\Patient as PatientsPatient;
use App\Services\Tools\Notification\NotificationService;
use App\Traits\CacheableTrait;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\{Cache};
use Illuminate\Support\Facades\{DB, URL};
use Illuminate\Support\Facades\{Log};

class ZapiWebhookController extends Controller
{
    use CacheableTrait;

    public function handleReceivedMessage(Request $request)
    {
        $received_message = $request->all();

        Log::channel('whatsapp')->info('Mensagem recebida no webhook', [
            'received_data' => $received_message,
        ]);

        Log::info('Received:', array_merge($received_message, [
            'line' => __LINE__,
            'file' => __FILE__,
        ]));

        $sender_data = [
            'name'            => $received_message['senderName'],
            'phone'           => $received_message['phone'],
            'connected_phone' => $received_message['connectedPhone'],
        ];

        if (isset($received_message['document']) || isset($received_message['image'])) {
            $this->processDocument($received_message);
        }

        Log::info('Mensagem recebida de', array_merge($sender_data, [
            'line' => __LINE__,
            'file' => __FILE__,
        ]));

        $action = null;

        if (isset($received_message['buttonReply'])) {
            $action = $received_message['buttonReply'];

            switch ($action['message']) {
                case 'Confirmar':
                    $calendar_event = AuraCalendarEvent::with(
                        [
                            'user:id,name,phone',
                            'patient:id,name,phone',
                        ]
                    )
                        ->select('id', 'date', 'time', 'status', 'user_id', 'patient_id', 'meet_url', 'event_id')
                        ->where('id', $action['buttonId'])
                        ->first();

                    if ($calendar_event) {
                        Log::info('Calendar Event Found:', [
                            'calendar_event_id' => $calendar_event->id,
                            'line'              => __LINE__,
                            'file'              => __FILE__,
                        ]);

                        $calendar_event->update([
                            'status' => CalendarEventStatusEnum::CONFIRMED->value,
                        ]);

                        $cacheKey = $this->getCacheKeyUserWithPatientsAndAppointments($calendar_event->user_id);
                        $this->forgetCache($cacheKey);

                        $user = $calendar_event->user;

                        Log::info("Enviando aviso de confirmação de sessão ao psi {$user->name}", [
                            'line' => __LINE__,
                            'file' => __FILE__,
                        ]);

                        // Avisa o psi que o paciente confirmou a sessão
                        SendWhatsAppMessageOnSessionConfirmation::dispatch($calendar_event);

                        $sender_data['user'] = $user->name;
                        $sender_data['name'] = $calendar_event->patient->name;
                        Log::info('Enviando mensagem para o paciente dizendo que está tudo ok com a confirmação da sessão', [
                            'line' => __LINE__,
                            'file' => __FILE__,
                        ]);

                        $this->feedbackMessageToPatient($sender_data);

                        if ($calendar_event->meet_url && $calendar_event->event_id) {
                            $meet_url = $calendar_event->meet_url;
                            $this->sendMeetLinkToPatient($sender_data, $user->name, $meet_url, $calendar_event->date, $calendar_event->time);
                        }

                        // return [
                        //     'appointment'      => true,
                        //     'patientName'      => $patient->name,
                        //     'psiName'          => $user->name,
                        //     'appointmentDate'  => Carbon::parse($appointment->date)->format('d/m/Y'),
                        //     'appointmentStart' => $appointment->start_time,
                        // ];
                    } else {
                        Log::info('Sessão não encontrada... confirmação falhou', [
                            'line' => __LINE__,
                            'file' => __FILE__,
                        ]);

                        $this->appointmentNotFoundMessage($sender_data);
                    }

                    break;

                case 'Reagendar':
                    $calendar_event = AuraCalendarEvent::with(
                        [
                            'user:id,name,phone',
                            'patient:id,name,phone',
                        ]
                    )
                        ->select('id', 'user_id', 'patient_id', 'date', 'time')
                        ->where('id', $action['buttonId'])
                        ->first();

                    if (!$calendar_event) {
                        Log::info('Sessão não encontrada... reagendamento falhou', [
                            'calendar_event' => $calendar_event,
                            'line'           => __LINE__,
                            'file'           => __FILE__,
                        ]);

                        $this->appointmentNotFoundMessage($sender_data);

                        return;
                    }

                    $patient = $calendar_event->patient;
                    $user    = $calendar_event->user;

                    $url       = URL::route('dashboard');
                    $chat_link = "https://wa.me/{$sender_data['phone']}";
                    $date      = Carbon::parse($calendar_event->date)->format('d/m/Y');
                    $time      = Carbon::parse($calendar_event->time)->format('H:i');

                    $message = "Olá, {$user->name}! 👋\n\n"
                        . "Informamos que *{$patient->name}* solicitou o *reagendamento* da sessão agendada para:\n\n"
                        . "📅 Data: *{$date}*\n"
                        . "⏰ Horário: *{$time}*\n\n"
                        . "📱 Para falar diretamente com o paciente: {$chat_link}\n\n"
                        . "🔄 Para reagendar a sessão, acesse sua conta:\n"
                        . "{$url}\n\n"
                        . "Estamos à disposição para qualquer dúvida!\n\n"
                        . "Atenciosamente,\nAura 💙";

                    $patient = [
                        'name'  => $patient->name,
                        'phone' => $patient->phone,
                        'user'  => $user->name,
                    ];

                    SendUserNotificationJob::dispatch($user->phone, $message);
                    $this->feedbackMessageToPatient($patient);

                    break;

                case 'Cancelar':
                    $calendar_event = AuraCalendarEvent::with(
                        [
                            'user:id,name,phone',
                            'patient:id,name,phone',
                        ]
                    )
                        ->select('id', 'status', 'user_id', 'patient_id', 'meet_url')
                        ->where('id', $action['buttonId'])
                        ->first();

                    if ($calendar_event) {
                        Log::info('Calendar Event Found:', [
                            'calendar_event_id' => $calendar_event->id,
                            'line'              => __LINE__,
                            'file'              => __FILE__,
                        ]);

                        $calendar_event->update([
                            'status' => CalendarEventStatusEnum::CANCELED->value,
                        ]);

                        $cacheKey = $this->getCacheKeyUserWithPatientsAndAppointments($calendar_event->user_id);
                        $this->forgetCache($cacheKey);

                        $user = $calendar_event->user;

                        Log::info("Enviando aviso de cancelamento de sessão ao psi {$user->name}", [
                            'line' => __LINE__,
                            'file' => __FILE__,
                        ]);

                        // Avisa o psi que o paciente cancelou a sessão
                        SendWhatsAppMessageOnSessionCancelled::dispatch($calendar_event);

                        $sender_data['user'] = $user->name;
                        $sender_data['name'] = $calendar_event->patient->name;
                        Log::info('Enviando mensagem para o paciente dizendo que está tudo ok com o cancelamento da sessão', [
                            'line' => __LINE__,
                            'file' => __FILE__,
                        ]);
                        $this->feedbackMessageToPatient($sender_data);

                        // return [
                        //     'appointment'      => true,
                        //     'patientName'      => $patient->name,
                        //     'psiName'          => $user->name,
                        //     'appointmentDate'  => Carbon::parse($appointment->date)->format('d/m/Y'),
                        //     'appointmentStart' => $appointment->start_time,
                        // ];
                    } else {
                        Log::info('Sessão não encontrada... cancelamento falhou', [
                            'line' => __LINE__,
                            'file' => __FILE__,
                        ]);
                        $this->appointmentNotFoundMessage($sender_data);
                    }

                    break;
                case 'Marcar como pago':

                    $this->markPaymentAsPaid($sender_data, $action['buttonId']);

                    break;

                case 'Suporte':
                    Log::info('Suporte solicitado por', array_merge($sender_data, [
                        'line' => __LINE__,
                        'file' => __FILE__,
                    ]));

                    // Enviar a mensagem ao suporte
                    $this->sendSupportRequestMessage($sender_data);

                    // Enviar mensagem ao paciente
                    $message_to_sender = "Olá! Sua solicitação de suporte foi recebida com sucesso! 🎯\n\nJá encaminhamos para nossa equipe e em breve um de nossos atendentes entrará em contato com você para ajudar com sua dúvida.\n\nAgradecemos sua paciência! 💙";
                    NotificationService::sendNotifyWhatsapp($sender_data['phone'], $message_to_sender);
            }
        }
    }

    private function markPaymentAsPaid($sender_data, $actionId)
    {
        try {

            DB::beginTransaction();

            Log::info('Marcar como pago solicitado por', array_merge($sender_data, [
                'line' => __LINE__,
                'file' => __FILE__,
            ]));

            $financeId = $actionId;
            $finance   = Finance::select('id', 'user_id', 'patient_id', 'status', 'paid_at', 'notify_status', 'description')
                ->with('user:id,name', 'patient:id,name')
                ->where('id', $financeId)
                ->first();

            if (!$finance) {
                Log::info('Finance not found', [
                    'line' => __LINE__,
                    'file' => __FILE__,
                ]);

                return;
            }

            $finance->update([
                'status'        => ToolFinanceStatusEnum::PAID->value,
                'paid_at'       => Carbon::now(),
                'notify_status' => 'done',
            ]);

            $url = URL::route('dashboard');

            $message = "Tudo certo {$finance->user->name}!\n\n "
                . "O pagamento referente a *{$finance->description}* foi marcado como pago e o comprovante já está anexado. 📎\n\n"
                . "Você pode acompanhar todos os detalhes no seu painel de controle.\n\n"
                . "Acesse aqui: {$url}\n\n"
                . "Qualquer dúvida, estamos à disposição!\n\n"
                . "Abraços,\nEquipe Aura 💙";

            SendUserNotificationJob::dispatch($sender_data['phone'], $message);

            Log::channel('IA')->info('Pagamento marcado como pago', [
                'user_id'      => $finance->user_id,
                'user_name'    => $finance->user->name,
                'patient_id'   => $finance->patient_id,
                'patient_name' => $finance->patient->name,
                'finance_id'   => $finance->id,
                'line'         => __LINE__,
                'file'         => __FILE__,
            ]);

            DB::commit();
        } catch (\Throwable $th) {

            $url = URL::route('dashboard');

            $message = "Oops! Não consegui marcar o pagamento como pago.\n\n"
                . "Acesse sua conta para marcar manualmente ou entre em contato com o suporte.\n\n"
                . "{$url}\n\n"
                . "Atenciosamente,\nAura 💙";

            $buttons = [
                [
                    'id'    => WhatsAppButtonReplyEnum::SUPPORT->value,
                    'type'  => 'REPLY',
                    'label' => 'Suporte',
                ],
            ];

            SendUserNotificationJob::dispatch($sender_data['phone'], $message, $buttons);

            Log::channel('IA')->error('Erro ao marcar pagamento como pago pelo botão', [
                'error' => $th->getMessage(),
                'line'  => __LINE__,
                'file'  => __FILE__,
            ]);

            DB::rollBack();
        }
    }

    private function sendSupportRequestMessage($sender_data)
    {
        $chat_link = "https://wa.me/{$sender_data['phone']}";
        $message   = "*SUPORTE*\n\n*{$sender_data['name']}* está precisando de ajuda.\n\n📱 Entre em contato imediatamente através do link: {$chat_link}";

        foreach (config('aura.staff') as $member) {
            if ($member['notify']) {
                NotificationService::sendNotifyWhatsapp($member['phone'], $message);
            }
        }
    }

    private function feedbackMessageToPatient($patient)
    {
        $message = "Olá, *{$patient['name']}*! 👋\n\n"
            . "Já informamos *{$patient['user']}* sobre sua resposta e em breve você receberá um retorno.\n\n"
            . "Se precisar de qualquer assistência adicional, estamos sempre à disposição para ajudar! 😊\n\n"
            . "Atenciosamente,\nAura 💙";

        $buttons = [
            [
                'id'    => WhatsAppButtonReplyEnum::SUPPORT->value,
                'type'  => 'REPLY',
                'label' => 'Suporte',
            ],
        ];
        SendUserNotificationJob::dispatch($patient['phone'], $message, $buttons);
    }

    private function sendMeetLinkToPatient($patient_data, $psi_name, $meet_link, $date, $start_time)
    {
        $date       = Carbon::parse($date)->format('d/m/Y');
        $start_time = Carbon::parse($start_time)->format('H:i');

        $message = "Olá *{$patient_data['name']}* 👋\n\n"
            . "Segue um resuminho da sua sessão com *{$psi_name}*:\n\n"
            . "📅 Data: *{$date}*\n"
            . "⏰ Horário: *{$start_time}*\n"
            . "🔗 Link do Google Meet: {$meet_link}\n\n"
            . "Lembre-se de entrar alguns minutos antes para testar sua conexão.\n\n"
            . "Atenciosamente,\nAura 💙";

        $buttons = [
            "phone"         => $patient_data['phone'],
            "message"       => $message,
            "title"         => "Acessar reunião",
            "footer"        => "Aura 💙",
            "buttonActions" => [
                [
                    "id"    => WhatsAppButtonReplyEnum::MEET_LINK->value,
                    "type"  => "URL",
                    "label" => "Acessar",
                ],
            ],
        ];

        // $buttons = [
        //     'id' => WhatsAppButtonReplyEnum::MEET_LINK->value,
        //     'type' => 'URL',
        //     'url' => $meet_link,
        //     'label' => 'Acessar reunião',
        // ];

        SendUserNotificationJob::dispatch($patient_data['phone'], $message, $buttons);
    }

    private function appointmentNotFoundMessage($patient)
    {
        $message = "Olá {$patient['name']}, não consegui encontrar essa sessão no sistema. Parece que ela pode ter sido cancelada ou já foi realizada. Se precisar de ajuda, por favor, entre em contato com o suporte clicando no botão abaixo.";

        $buttons = [
            [
                'id'    => 3,
                'type'  => 'REPLY',
                'label' => 'Suporte',
            ],
        ];

        SendUserNotificationJob::dispatch($patient['phone'], $message, $buttons);
    }

    private function processDocument($received_message)
    {
        // Identificar o paciente pelo telefone
        $patient = $this->identifyPatient($received_message);

        if (!$patient) {
            Log::channel('IA')->warning('Paciente não encontrado para o telefone', [
                'phone' => $received_message['phone'] ?? 'unknown',
                'line'  => __LINE__,
                'file'  => __FILE__,
            ]);

            return;
        }

        // Obter URL do documento
        $documentUrl = $this->getDocumentUrl($received_message);

        if (!$documentUrl) {
            Log::channel('IA')->warning('URL do documento não encontrada na mensagem', [
                'line' => __LINE__,
                'file' => __FILE__,
            ]);

            return;
        }

        $messageId = $received_message['messageId'] ?? null;

        // Verificar se o documento já foi processado anteriormente
        if ($this->isDocumentAlreadyProcessed($messageId, $patient)) {
            $this->notifyPatientAboutDuplicateDocument($patient);

            return;
        }

        // Dispatch do job para processar o documento em background
        ProcessDocumentJob::dispatch(
            $documentUrl,
            $patient->id,
            $messageId,
            $received_message
        );

        // Notificar o paciente que o documento foi recebido e está sendo processado
        //$this->notifyPatientAboutDocumentReceived($patient);
    }

    /**
     * Identifica o paciente pelo telefone
     */
    private function identifyPatient($received_message)
    {
        $phone = $received_message['phone'] ?? null;

        if (!$phone) {
            return null;
        }

        return PatientsPatient::where('phone', $phone)->first();
    }

    /**
     * Obtém a URL do documento da mensagem
     */
    private function getDocumentUrl($received_message)
    {
        if (isset($received_message['document'])) {
            return $received_message['document']['documentUrl'] ?? null;
        }

        if (isset($received_message['image'])) {
            return $received_message['image']['imageUrl'] ?? null;
        }

        return null;
    }

    // /**
    //  * Obtém o tipo de mídia do documento
    //  */
    // private function getDocumentMimeType($received_message)
    // {
    //     if (isset($received_message['document'])) {
    //         return $received_message['document']['mimeType'] ?? null;
    //     }

    //     if (isset($received_message['image'])) {
    //         return $received_message['image']['mimeType'] ?? null;
    //     }

    //     return null;
    // }

    /**
     * Verifica se o documento já foi processado anteriormente
     */
    private function isDocumentAlreadyProcessed($messageId, $patient)
    {

        // Verificar se já existe um comprovante com este message_id
        $existingProof = PaymentProof::where('message_id', $messageId)
            ->where('patient_id', $patient->id)
            ->first();

        return $existingProof !== null;
    }

    /**
     * Notifica o paciente que o documento foi recebido e está sendo processado
     */
    // private function notifyPatientAboutDocumentReceived($patient)
    // {
    //     $firstName = explode(' ', trim($patient->name))[0];
    //     $message   = "Oii {$firstName}! ��\n\n"
    //         . "Recebemos seu documento e estamos processando.\n\n"
    //         . "Em breve você receberá uma confirmação.\n\n"
    //         . "Abraços,\nAura 💙";

    //     SendUserNotificationJob::dispatch($patient->phone, $message);
    // }

    /**
     * Notifica o paciente que o documento enviado não é um comprovante válido
     */
    // private function notifyPatientAboutInvalidDocument($patient)
    // {
    //     $message = "O documento enviado não parece ser um comprovante de pagamento válido. 📄❌ Se precisar de ajuda, clique no botão *Suporte* abaixo. 👇";
    //     $buttons = [
    //         [
    //             'id'    => 3,
    //             'type'  => 'REPLY',
    //             'label' => 'Suporte',
    //         ],
    //     ];
    //     SendUserNotificationJob::dispatch($patient->user->phone, $message, $buttons);
    //     Log::channel('IA')->info('Paciente notificado sobre documento inválido', [
    //         'patient_id' => $patient->id,
    //         'line'       => __LINE__,
    //         'file'       => __FILE__,
    //     ]);
    // }

    /**
     * Notifica o paciente sobre um erro no processamento
     */
    // private function notifyPatientAboutError($patient)
    // {
    //     $message = "Não foi possível processar o documento enviado. 📄❌ Se precisar de ajuda, clique no botão *Suporte* abaixo. 👇";

    //     $buttons = [
    //         [
    //             'id'    => 3,
    //             'type'  => 'REPLY',
    //             'label' => 'Suporte',
    //         ],
    //     ];

    //     SendUserNotificationJob::dispatch($patient->user->phone, $message, $buttons);

    //     Log::channel('IA')->info('Paciente notificado sobre erro no processamento', [
    //         'patient_id' => $patient->id,
    //         'line'       => __LINE__,
    //         'file'       => __FILE__,
    //     ]);
    // }

    /**
     * Notifica o paciente que o documento enviado já foi processado anteriormente
     * Limita a 3 notificações por dia para evitar spam
     */
    private function notifyPatientAboutDuplicateDocument($patient)
    {
        // Chave de cache para o dia atual
        $cacheKeyBase  = 'duplicate_notification_' . $patient->id . '_' . date('Ymd');
        $cacheKeyCount = $cacheKeyBase . '_count';

        // Verificar quantas notificações já foram enviadas hoje
        $notificationCount = Cache::get($cacheKeyCount, 0);

        // Limitar a 3 notificações por dia
        if ($notificationCount >= 3) {
            Log::channel('IA')->info('Limite de notificações de documento duplicado atingido para hoje', [
                'patient_id' => $patient->id,
                'count'      => $notificationCount,
                'line'       => __LINE__,
                'file'       => __FILE__,
            ]);

            return;
        }

        // Verificar se já enviamos esta notificação na última hora (evitar spam imediato)
        $cacheKeyHour = $cacheKeyBase . '_' . date('H');

        if (Cache::has($cacheKeyHour)) {
            Log::channel('IA')->info('Notificação de documento duplicado já enviada na última hora', [
                'patient_id' => $patient->id,
                'line'       => __LINE__,
                'file'       => __FILE__,
            ]);

            return;
        }

        $message = "Olá! 😊\n\n"
            . "Percebemos que você enviou um comprovante de pagamento que já processamos anteriormente.\n\n"
            . "Se você acha que houve um engano ou quer enviar um comprovante diferente, clique no botão *Suporte* abaixo. 👇\n\n"
            . "Entraremos em contato com você em breve! 📞\n\n"
            . "Abraços,\nEquipe Aura 💙";

        $buttons = [
            [
                'id'    => 3,
                'type'  => 'REPLY',
                'label' => 'Suporte',
            ],
        ];

        SendUserNotificationJob::dispatch($patient->user->phone, $message, $buttons);

        // Incrementar o contador de notificações para hoje
        Cache::put($cacheKeyCount, $notificationCount + 1, now()->endOfDay());

        // Marcar que enviamos notificação na última hora
        Cache::put($cacheKeyHour, true, 3600); // 1 hora

        Log::channel('IA')->info('Paciente notificado sobre documento duplicado', [
            'patient_id'         => $patient->id,
            'notification_count' => $notificationCount + 1,
            'line'               => __LINE__,
            'file'               => __FILE__,
        ]);
    }

    /**
     * Notifica o profissional sobre um comprovante pendente
     */
    // private function notifyProfessionalAboutPendingPayment($patient, $useIA = false)
    // {

    //     $message = "Olá! {$patient->user->name} 👋\n\n"
    //         . "O paciente *{$patient->name}* acabou de enviar um comprovante de pagamento. 📄💰\n\n"
    //         . (!$useIA ? "Você pode anexar o comprovante ao editar o pagamento.\n\n" : "")
    //         . "Atenciosamente,\nEquipe Aura 💙";

    //     SendUserNotificationJob::dispatch($patient->user->phone, $message);
    // }

    /**
     * Notifica o profissional sobre um comprovante pendente que está sendo processado pela IA
     */
    // private function notifyProfessionalAboutProcessingPaymentProof($patient)
    // {
    //     $message = "Olá! 😊\n\n"
    //         . "Informamos que o comprovante de pagamento enviado pelo paciente *{$patient->name}* está sendo analisado pela *Aura Intelligence*.\n\n"
    //         . "Em breve, retornaremos com os resultados da análise. Agradecemos pela sua paciência.\n\n"
    //         . "Atenciosamente,\nEquipe Aura 💙";

    //     SendUserNotificationJob::dispatch($patient->user->phone, $message);
    // }

    /**
     * Envia o documento para o profissional
     */
    // private function sendDocumentToProfessional($patient, $documentUrl, $fileName, $mimeType)
    // {
    //     Log::channel('WhatsApp')->info('Enviando documento para o profissional', [
    //         'patient_id'   => $patient->id,
    //         'document_url' => $documentUrl,
    //         'file_name'    => $fileName,
    //         'mime_type'    => $mimeType,
    //         'line'         => __LINE__,
    //         'file'         => __FILE__,
    //     ]);

    //     SendDocumentJob::dispatch($patient->user->phone, $documentUrl, $fileName, $mimeType);
    // }
}
