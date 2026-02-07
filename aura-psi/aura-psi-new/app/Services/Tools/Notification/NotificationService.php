<?php

declare(strict_types = 1);

namespace App\Services\Tools\Notification;

use App\Enums\Cache\CacheKeysEnum;
use App\Enums\Tools\Appointments\ToolAppointmentEnum;
use App\Enums\Tools\AuraCalendar\{CalendarEventTypeEnum};
use App\Enums\Tools\Finance\ToolFinanceEnum;
use App\Enums\Tools\Notifications\ToolNotificationEnum;
use App\Jobs\SendUserNotificationJob;
use App\Models\{Notification};
use App\Traits\CacheableTrait;
use Carbon\Carbon;
use Illuminate\Support\Facades\{Auth, Http, Log};
use Illuminate\Support\Facades\{Cache, DB, Mail};

class NotificationService implements NotificationServiceInterface
{
    use CacheableTrait;

    public $user_id;

    public $zapi_url;

    public $zapi_client_token;

    public function __construct()
    {
        $this->user_id           = Auth::id();
        $this->zapi_url          = config('zapi.url');
        $this->zapi_client_token = config('zapi.client_token');
    }

    public static function CalendarEventMessage(
        string|int $user_id,
        string $patient_name,
        string $name,
        string $date,
        string $start_time,
        ?string $meet_conference_link
    ) {
        try {

            $message = Notification::query()
                ->select(['message'])
                ->where('user_id', $user_id)
                ->where('type', ToolAppointmentEnum::class::KEY->value)
                ->first();

            $date = Carbon::parse($date)->format('d/m/Y');

            if ($message) {
                // Substituir os placeholders corretos pelos valores
                return str_replace(
                    ['{patient}', '{name}', '{date}', '{start_time}', '{meet_conference_link}'],
                    [$patient_name, $name, $date, $start_time, $meet_conference_link],
                    $message->message
                );
            }
        } catch (\Exception $exception) {
            Log::error($exception->getMessage());

            return false;
        }
    }

    public static function AppointmentMessage(
        string|int $user_id,
        string $patient_name,
        string $name,
        string $date,
        string $start_time,
        ?string $meet_conference_link
    ) {
        return self::CalendarEventMessage($user_id, $patient_name, $name, $date, $start_time, $meet_conference_link);
    }

    public static function FinanceMessage(
        string|int $user_id,
        string $patient_name,
        string $name,
        string $date,
        string $time,
        float $value,
        Notification $notification,
    ) {
        try {

            $date = Carbon::parse($date)->format('d/m/Y');

            $formattedValue = number_format($value, 2, ',', '.');

            if ($notification->message) {

                return str_replace(
                    ['{patient}', '{name}', '{date}', '{start_time}', '{appointment_value}'],
                    [$patient_name, $name, $date, $time, $formattedValue],
                    $notification->message
                );
            }
        } catch (\Exception $exception) {
            Log::error($exception->getMessage());
        }
    }

    public static function FinancePackageMessage(
        string|int $user_id,
        string $patient_name,
        Notification $notification,
        string $name,
        array $dates,
        float $appointment_package_value
    ): ?string {
        try {
            if ($notification->message) {
                // Formatar as datas para uma string legível
                $formattedDates = implode("\n", array_map(fn ($date) => "- $date", $dates));

                // Valor total das sessões, formatado com duas casas decimais e separador de milhar
                $formattedTotal = number_format($appointment_package_value, 2, ',', '.');

                // Substituir os placeholders pelos valores corretos na mensagem
                return str_replace(
                    ['{patient}', '{name}', '{dates}', '{package_value}'],
                    [$patient_name, $name, $formattedDates, $formattedTotal],
                    $notification->message
                );
            }
        } catch (\Exception $exception) {
            // Log detalhado do erro para facilitar o rastreamento
            Log::error("Erro ao gerar mensagem de pacote financeiro para o usuário $user_id: " . $exception->getMessage());
        }

        // Retornar null ou uma mensagem padrão em caso de erro
        return null;
    }

    public static function FinancePackageMessageToResponsible(
        string|int $user_id,
        string $user_phone,
        string $user_name,
        string $patient_name,
        string $contact_name,
        array $dates,
        float $appointment_package_value,
        string $package_title
    ) {
        try {
            $formattedDates = implode("\n", array_map(fn ($date) => "- $date", $dates));
            $formattedTotal = number_format($appointment_package_value, 2, ',', '.');

            $message = "Olá, *{$contact_name}*! Aqui é a Aura.\n\n"
                . "Passando para avisar que o paciente *{$patient_name}* tem pagamento(s) pendentes.\n\n"
                . "Referente ao pacote: *{$package_title}*\n\n"
                . "*Sessões do pacote:* \n\n"
                . $formattedDates . "\n\n"
                . "*Valor total do pacote:* R$ {$formattedTotal}\n\n"
                . "Por favor, entre em contato com *{$user_name}* através do número *{$user_phone}* para acertar o pagamento.\n\n"
                . "Atenciosamente,\nAura 💙";

            return str_replace(
                ['{patient}', '{name}', '{dates}', '{package_value}'],
                [$patient_name, $contact_name, $formattedDates, $formattedTotal],
                $message
            );
        } catch (\Exception $exception) {
            Log::channel('package_reminders')->error($exception->getMessage());
        }
    }

    public static function FinanceIndividualMessageToResponsible(
        string $user_phone,
        string $user_name,
        string $patient_name,
        string $contact_name,
        string $date,
        string $time,
        float $value
    ) {
        try {
            $date           = Carbon::parse($date)->format('d/m/Y');
            $formattedTotal = number_format($value, 2, ',', '.');

            $message = "Olá, *{$contact_name}*! Aqui é a Aura.\n\n"
                . "Passando para avisar que o paciente *{$patient_name}* tem pagamento(s) pendentes.\n\n"
                . "*Referente a sessão:* \n\n"
                . $date . ' às ' . $time . "\n\n"
                . "*Valor da sessão:* R$ {$formattedTotal}\n\n"
                . "Por favor, entre em contato com *{$user_name}* através do número *{$user_phone}* para acertar o pagamento.\n\n"
                . "Atenciosamente,\nAura 💙";

            return $message;
        } catch (\Exception $exception) {
            Log::channel('package_reminders')->error($exception->getMessage());
        }
    }

    public static function sendFollowPackageUpMessageToPsi($package, $totalPrice, $datesArray, $contactNames = null, $followUp = true)
    {

        $totalPrice = (float) $totalPrice;
        $totalPrice = number_format($totalPrice, 2, ',', '.');

        $sendTo = $package->patient->name;

        if ($contactNames && is_array($contactNames)) {
            $sendTo = implode("\n", $contactNames);
        } else if ($contactNames && is_string($contactNames)) {
            $sendTo = $contactNames;
        }

        $tipoCobranca = $followUp ? 'um follow up de cobrança do' : 'uma cobrança referente ao';

        $mssageToPsi = "Olá, *{$package->user->name}*! Aqui é a Aura.\n\n"
            . "Foi enviado {$tipoCobranca}  *{$package->title}* do paciente *{$package->patient->name}* para: \n\n"
            . $sendTo . "\n\n"
            . "Referente as sessões de:\n\n"
            . implode("\n", $datesArray) . "\n\n"
            . "O valor total do pacote: R$ {$totalPrice}\n\n";

        Log::channel('package_reminders')->info('Mensagem para o PSI', [
            'message'      => $mssageToPsi,
            'package'      => $package,
            'totalPrice'   => $totalPrice,
            'datesArray'   => $datesArray,
            'contactNames' => $contactNames,
        ]);

        SendUserNotificationJob::dispatch($package->user->phone, $mssageToPsi);
    }

    public static function sanitizePhoneNumber(string $phone): string
    {
        // Remove todos os caracteres que não sejam dígitos
        $phone = preg_replace('/\D/', '', $phone);

        return "{$phone}";
    }

    public static function sendNotifyWhatsappEvolution(string $number, $message): bool
    {
        try {
            $sanitizedNumber = self::sanitizePhoneNumber($number);
            $evolution_url   = 'https://evolutionv2.aurapsi.com.br/message/sendText/Aura';

            $response = Http::withHeaders([
                'Content-Type' => 'application/json',
                'apikey'       => '429683C4C977415CAAFCCE10F7D57E11',
            ])->post($evolution_url, [
                'number' => $sanitizedNumber,
                'text'   => $message,
            ]);

            $logData = ['number' => $sanitizedNumber, 'message' => $message];

            if (! $response->failed()) {
                Log::channel('whatsapp')->info('Mensagem enviada com sucesso via Evolution', $logData);

                return true;
            }

            Log::channel('whatsapp')->warning('Falha ao enviar mensagem via Evolution', $logData);

            return false;
        } catch (\Exception $exception) {
            self::handleException('Erro ao enviar mensagem via Evolution', $exception, compact('number', 'message'));

            return false;
        }
    }

    public static function notifyAdmins(string $message, bool $evolution = true): void
    {
        try {
            // Evita enviar a mesma mensagem várias vezes em um curto período
            static $lastMessages = [];
            $messageHash         = md5($message);

            // Se a mesma mensagem foi enviada nos últimos 5 minutos, não envia novamente
            if (isset($lastMessages[$messageHash]) && (time() - $lastMessages[$messageHash]) < 300) {
                Log::channel('whatsapp')->info('Mensagem duplicada ignorada', ['message_hash' => $messageHash]);

                return;
            }

            // Registra esta mensagem
            $lastMessages[$messageHash] = time();

            $admins = config('aura.staff');
            Log::channel('whatsapp')->info('Notificando administradores', ['admins' => $admins]);

            foreach ($admins as $admin) {
                try {
                    // Se não for via Evolution, envia via Evolution
                    if (! $evolution) {
                        self::sendNotifyWhatsappEvolution($admin['phone'], $message);
                    }
                } catch (\Throwable $e) {
                    Log::channel('whatsapp')->warning("Falha ao enviar WhatsApp para admin {$admin['email']}: {$e->getMessage()}");
                }

                try {
                    // Envia via e-mail
                    self::sendEmailNotification($admin['email'], 'Notificação Administrativa', $message);
                } catch (\Throwable $e) {
                    Log::channel('whatsapp')->warning("Falha ao enviar e-mail para admin {$admin['email']}: {$e->getMessage()}");
                }
            }
        } catch (\Throwable $th) {
            // Registra o erro mas não tenta notificar novamente para evitar recursão
            Log::channel('whatsapp')->error("Erro geral ao notificar os administradores: {$th->getMessage()}", [
                'message' => $message,
                'trace'   => $th->getTraceAsString(),
            ]);
        }
    }

    public static function sendNotifyWhatsapp(string $number, $message, $buttons = null, bool $manualBilling = false): bool
    {
        try {
            $sanitizedNumber = self::sanitizePhoneNumber($number);
            $zapiConfig      = [
                'url'     => 'https://api.z-api.io/instances/3D791A1FCF4D20E22E6CBA68CA125D91/token/398797AD1EEF5EF305876461/send-button-actions',
                'headers' => [
                    'Content-Type' => 'application/json',
                    'Client-Token' => 'Fbc63e706153141dd8ff76a52bae77b54S',
                ],
            ];

            $zapiResponse = Http::withHeaders($zapiConfig['headers'])->post($zapiConfig['url'], [
                'phone'         => $sanitizedNumber,
                'message'       => $message,
                'buttonActions' => $buttons,
            ]);

            $statusCode   = $zapiResponse->status();
            $responseBody = $zapiResponse->body();

            if (! $zapiResponse->failed()) {
                Log::channel('whatsapp')->info('Mensagem enviada com sucesso via Z-API', [
                    'env'           => config('app.env'),
                    'number'        => $sanitizedNumber,
                    'message'       => $message,
                    'status_code'   => $statusCode,
                    'response_body' => $responseBody,
                ]);

                return true;
            } else {
                Log::channel('whatsapp')->error('Falha ao enviar mensagem via Z-API', [
                    'number'   => $sanitizedNumber,
                    'message'  => $message,
                    'response' => $zapiResponse->body(),
                ]);
            }

            if (self::sendNotifyWhatsappEvolution($number, $message)) {
                Log::channel('whatsapp')->info('Mensagem enviada com sucesso via Evolution', compact('sanitizedNumber', 'message'));

                return true;
            }

            // Apenas uma notificação de falha no final, se ambos os métodos falharem
            self::handleFailure('Falha no envio da mensagem: Z-API e Evolution falharam', $number, $message);

            return false;
        } catch (\Throwable $exception) {
            self::handleException('Erro ao enviar notificação via WhatsApp', $exception, compact('number', 'message'));

            return false;
        }
    }

    private static function handleFailure(string $errorMessage, string $number, string $message): void
    {
        Log::channel('whatsapp')->error($errorMessage, compact('number', 'message'));

        // Evita enviar a mesma mensagem várias vezes em um curto período
        static $lastFailures = [];
        $failureHash         = md5($number . $errorMessage);

        // Se a mesma falha foi notificada nos últimos 15 minutos, não notifica novamente
        if (isset($lastFailures[$failureHash]) && (time() - $lastFailures[$failureHash]) < 900) {
            Log::channel('whatsapp')->info('Notificação de falha duplicada ignorada', ['number' => $number]);

            return;
        }

        // Registra esta falha
        $lastFailures[$failureHash] = time();

        foreach (config('aura.staff') as $admin) {
            try {
                self::sendEmailNotification($admin['email'], 'Falha no Envio de Mensagem WhatsApp - Aura', $errorMessage);
            } catch (\Throwable $e) {
                Log::channel('whatsapp')->error("Falha ao enviar e-mail de notificação para {$admin['email']}: {$e->getMessage()}");
            }
        }
    }

    private static function handleException(string $context, \Throwable $exception, array $data = []): void
    {
        Log::channel('whatsapp')->error($context, array_merge($data, [
            'error' => $exception->getMessage(),
            'trace' => $exception->getTraceAsString(),
        ]));

        // Evita recursão se o contexto já for sobre notificação de administradores
        if (! str_contains($context, 'Erro ao notificar os administradores')) {
            try {
                self::notifyAdmins($context);
            } catch (\Throwable $e) {
                // Se falhar, apenas registra no log sem tentar notificar novamente
                Log::channel('whatsapp')->error("Falha ao notificar administradores: {$e->getMessage()}");
            }
        }
    }

    private static function sendEmailNotification(string $email, string $subject, string $message): void
    {
        try {
            Mail::raw("{$message}\n\nVerifique os logs para mais detalhes.", function ($mail) use ($email, $subject) {
                $mail->to($email)->subject($subject);
            });

            Log::channel('whatsapp')->info('E-mail enviado com sucesso', [
                'to'      => $email,
                'subject' => $subject,
            ]);
        } catch (\Throwable $e) {
            Log::channel('whatsapp')->error("Falha ao enviar e-mail: {$e->getMessage()}", [
                'to'      => $email,
                'subject' => $subject,
            ]);
            // Não propaga a exceção para evitar falhas em cascata
        }
    }

    public function updateMessage(Notification $notification, array $data): Notification|bool
    {
        try {

            $notification->update($data);
            $key = $this->getCacheKeyUserWithRelationships($this->user_id);
            $this->removeOnCache(CacheKeysEnum::NOTIFICATIONS->value);
            $this->forgetCache($key);

            return $notification;
        } catch (\Exception $e) {
            Log::error($e->getMessage());

            return false;
        }
    }

    public static function create(array $data, string|int $user_id): Notification|bool
    {

        try {

            return Notification::create([
                'tool_id'     => $data['toolId'],
                'user_id'     => $user_id,
                'title'       => $data['description'],
                'description' => self::setToolDescription($data['toolKey']),
                'whatsapp'    => true,
                'email'       => false,
                'message'     => self::setToolMessage($data['toolKey']),
                'type'        => $data['toolKey'],
            ]);
        } catch (\Exception $exception) {
            Log::error($exception->getMessage());

            return false;
        }
    }

    public static function setToolDescription(string $toolKey): string
    {
        if ($toolKey == ToolFinanceEnum::KEY->value) {
            return 'Cobrança da Sessão';
        }

        return 'Confirmação de Sessão';
    }

    public static function setToolMessage(string $toolKey, bool $package = false): string
    {

        if ($toolKey == ToolFinanceEnum::KEY->value) {

            if ($package) {
                self::CreateFinancePackageMessage();
            }

            return self::CreateFinanceMessage();
        }

        return self::CreateCalendarEventMessage();
    }

    public static function CreateCalendarEventMessage(): string
    {
        return "Olá, *{patient}*! Aqui é a Aura.\n\n"
            . "Passando para lembrar que você tem uma sessão com *{name}* no dia *{date}*, às *{time}* horas.\n\n"
            . "Nos informe nos botões abaixo o que deseja fazer.\n\n"
            . "Atenciosamente,\nAura 💙";
    }

    public static function CreateApointmentMessage(): string
    {
        return self::CreateCalendarEventMessage();
    }

    public static function CreateFinanceMessage(): string
    {
        return "Olá, *{patient}*! Aqui é a Aura.\n\n"
            . 'Passando para avisar que você tem um pagamento em aberto com seu psi *{name}* referente a sessão do dia '
            . "*{date}*, às *{time}* horas.\n\n"
            . "*Valor da sessão*:  *R$* *{appointment_value}*\n\n"
            . "Após o pagamento nos envie o comprovante para avisarmos seu psi que está tudo certo!\n\n"
            . "Atenciosamente,\nAura 💙";
    }

    public static function CreateFinancePackageMessage(): string
    {
        return "Olá, *{patient}*! Aqui é a Aura.\n\n"
            . "Passando para avisar que você tem algumas sessões com seu psi *{name}* aguardando pagamento.\n\n"
            . "*Datas das sessões:*\n"
            . "{dates}\n\n"
            . "*Valor total*:  R$ {package_value}\n\n"
            . "Após o pagamento nos envie o comprovante para avisarmos seu psi que está tudo certo!\n\n"
            . "Atenciosamente,\nAura 💙";
    }

    public static function CreateFinancePackageMessageFollowUp(): string
    {
        return "Olá, *{patient}*! Aqui é a Aura.\n\n"
            . "*{name}* ainda não recebeu o pagamento das sessões abaixo:\n"
            . "{dates}\n\n"
            . "*Valor total*:  R$ {package_value}\n\n"
            . "Após o pagamento nos envie o comprovante para avisarmos seu psi que está tudo certo!\n\n"
            . "Atenciosamente,\nAura 💙";
    }

    /**
     * New code set on refactor
     */
    public static function createNotification(string|int $user_id, string $title, string $description, string $type, string $message_type)
    {
        try {
            return Notification::create([
                'user_id'      => $user_id,
                'title'        => $title,
                'description'  => $description,
                'whatsapp'     => true,
                'email'        => false,
                'message'      => self::defineMessage($description),
                'type'         => $type,
                'message_type' => $message_type,
            ]);
        } catch (\Exception $exception) {
            Log::error($exception->getMessage());

            return false;
        }
    }

    public static function defineMessage(string $description)
    {

        return match ($description) {
            ToolNotificationEnum::SESSION_CHARGE->value         => self::CreateFinanceMessage(),
            ToolNotificationEnum::SESSION_CONFIRMATION->value   => self::CreateCalendarEventMessage(),
            ToolNotificationEnum::SESSION_PACKAGE_CHARGE->value => self::CreateFinancePackageMessage(),
            default                                             => throw new \Exception('Mensagem não encontrada'),
        };

    }

    public function setNotifications(int|string $user_id): void
    {
        try {

            DB::beginTransaction();

            self::createNotification(
                $user_id,
                'Sessões',
                ToolNotificationEnum::SESSION_CONFIRMATION->value,
                ToolAppointmentEnum::KEY->value,
                CalendarEventTypeEnum::ATENDIMENTO->value,
            );

            self::createNotification(
                $user_id,
                'Financeiro',
                ToolNotificationEnum::SESSION_CHARGE->value,
                ToolFinanceEnum::KEY->value,
                CalendarEventTypeEnum::ATENDIMENTO->value,
            );

            self::createNotification(
                $user_id,
                'Avisos',
                ToolNotificationEnum::SESSION_PACKAGE_CHARGE->value,
                ToolNotificationEnum::KEY->value,
                CalendarEventTypeEnum::OUTRO->value,
            );

            DB::commit();

        } catch (\Exception $e) {
            DB::rollBack();

            Log::error([
                'user_id' => $user_id,
                'message' => $e->getMessage(),
                'file'    => $e->getFile(),
                'line'    => $e->getLine(),
                'trace'   => $e->getTraceAsString(),
            ]);

        }

    }

    public function all()
    {

        return Notification::query()
            ->where('user_id', Auth::id())
            ->get();

    }

    public function removeOnCache(string $key): void
    {
        Cache::forget($key);
    }
}
