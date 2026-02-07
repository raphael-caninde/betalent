<?php

namespace App\Traits;

use App\Enums\Patients\PatientContactTypeEnum;
use App\Enums\Tools\Notifications\ToolNotificationStatusEnum;
use App\Jobs\SendUserNotificationJob;
use App\Models\{Notification, User};
use App\Models\Patients\Patient;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use App\Services\Tools\Notification\NotificationService;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Log;

trait ChekPaymentRemindersTrait
{
    protected function dispatchNotifications(
        User $user,
        Patient $patient,
        ?AuraCalendarEvent $calendarEvent = null,
        ?Collection $paymentGroup = null,
        ?string $paymentType = null
    ): void {
        $responsibleContacts = $this->checkResponsibleContacts($patient);

        if ($responsibleContacts->isNotEmpty()) {
            $is_sent = $this->notifyResponsibleContacts($user, $patient, $calendarEvent, $responsibleContacts, $paymentGroup, $paymentType);
        } else {
            $is_sent = $this->notifyPatientPendingPayment($user, $patient, $calendarEvent, $paymentGroup, $paymentType);
        }

        if ($is_sent) {
            $this->NotifyPsiChargeHasBeenSent($user, $patient, $calendarEvent, $responsibleContacts, $paymentGroup, $paymentType);
        }

        $status = $is_sent ? ToolNotificationStatusEnum::DONE->value : ToolNotificationStatusEnum::FAILED->value;

        $this->logNotificationStatus($calendarEvent, $paymentGroup, $paymentType, $status);
    }

    protected function logNotificationStatus(?AuraCalendarEvent $calendarEvent, ?Collection $paymentGroup, ?string $paymentType, string $status): void
    {
        if (!is_null($paymentGroup) && $paymentGroup->isNotEmpty()) {
            Log::info('[PAYMENT_GROUP_NOTIFIED] Grupo de pagamento notificado', [
                'payment_group_hash' => $paymentGroup->first()->payment_group_hash,
                'events_count' => $paymentGroup->count(),
                'payment_type' => $paymentType,
                'status' => $status,
            ]);
        } else if (!is_null($calendarEvent)) {
            Log::info('[CALENDAR_EVENT_NOTIFIED] Evento individual notificado', [
                'event_id' => $calendarEvent->id,
                'payment_hash' => $calendarEvent->payment_hash,
                'payment_type' => $paymentType,
                'status' => $status,
            ]);
        }
    }

    protected function checkResponsibleContacts(Patient $patient): Collection
    {
        return $patient->contacts()
            ->where('type', PatientContactTypeEnum::RESPONSIBLE->value)
            ->where('billing_receiver', true)
            ->get(['name', 'phone']);
    }

    protected function notifyResponsibleContacts(
        User $user,
        Patient $patient,
        ?AuraCalendarEvent $calendarEvent,
        Collection $responsibleContacts,
        ?Collection $paymentGroup = null,
        ?string $paymentType = null
    ): bool {
        $is_sent = false;

        foreach ($responsibleContacts as $contact) {
            $contactName = $contact->name ?? 'Responsável';
            $contactPhone = $contact->phone ?? '';

            if (!is_null($paymentGroup) && $paymentGroup->isNotEmpty()) {
                $dates = $paymentGroup->map(function ($event) {
                    $eventDate = $event->date instanceof Carbon ? $event->date : Carbon::parse($event->date);
                    return $eventDate->format('d/m/Y') . ' ' . $event->time;
                })->toArray();

                $totalPrice = $patient->paymentSetting->price * $paymentGroup->count();

                $message = $this->buildResponsibleGroupMessage(
                    $user->name,
                    $patient->name,
                    $contactName,
                    $dates,
                    $totalPrice,
                    $paymentType
                );

                SendUserNotificationJob::dispatch($contactPhone, $message);
            } else if (!is_null($calendarEvent)) {
                $eventDate = $calendarEvent->date instanceof Carbon ? $calendarEvent->date : Carbon::parse($calendarEvent->date);
                $date = $eventDate->format('Y-m-d');
                $time = $calendarEvent->time;
                $value = $patient->paymentSetting->price;

                $message = NotificationService::FinanceIndividualMessageToResponsible(
                    $user->phone,
                    $user->name,
                    $patient->name,
                    $contactName,
                    $date,
                    $time,
                    $value
                );

                SendUserNotificationJob::dispatch($contactPhone, $message);
            }

            $is_sent = true;
        }

        return $is_sent;
    }

    protected function buildResponsibleGroupMessage(
        string $userName,
        string $patientName,
        string $contactName,
        array $dates,
        float $totalPrice,
        ?string $paymentType
    ): string {
        $formattedPrice = number_format($totalPrice, 2, ',', '.');
        $formattedDates = implode("\n", array_map(fn($date) => "• $date", $dates));

        return "Olá *{$contactName}*! Aqui é a Aura.\n\n"
            . "Cobrança referente às sessões do paciente *{$patientName}* com o psicólogo *{$userName}*:\n\n"
            . "*Sessões:*\n{$formattedDates}\n\n"
            . "*Valor total:* R$ {$formattedPrice}\n\n"
            . "Por favor, efetue o pagamento e envie o comprovante.\n\n"
            . "Atenciosamente,\nAura 💙";
    }

    protected function notifyPatientPendingPayment(
        User $user,
        Patient $patient,
        ?AuraCalendarEvent $calendarEvent,
        ?Collection $paymentGroup = null,
        ?string $paymentType = null
    ): bool {
        try {
            $chargeMessage = $this->getChargeMessage($user, $patient, $calendarEvent, $paymentGroup, $paymentType);

            SendUserNotificationJob::dispatch($patient->phone, $chargeMessage);

            return true;
        } catch (\Throwable $th) {
            Log::channel('finance')->error('[NOTIFY_PATIENT_PENDING_PAYMENT_ERRO]', [
                'message' => $th->getMessage(),
                'line' => $th->getLine(),
                'file' => $th->getFile(),
                'patient_id' => $patient->id,
                'user_id' => $user->id,
            ]);

            return false;
        }
    }

    protected function NotifyPsiChargeHasBeenSent(
        User $user,
        Patient $patient,
        ?AuraCalendarEvent $calendarEvent,
        ?Collection $responsibleContacts = null,
        ?Collection $paymentGroup = null,
        ?string $paymentType = null
    ): void {
        $hasResponsibleContacts = $responsibleContacts && $responsibleContacts instanceof Collection && $responsibleContacts->isNotEmpty();

        $message = '';
        $date = '';
        $time = '';
        $value = '';
        $formattedDates = [];
        $count_appointments = 0;
        $totalValue = 0;

        if (!is_null($calendarEvent) && (is_null($paymentGroup) || $paymentGroup->isEmpty())) {
            $eventDate = $calendarEvent->date instanceof Carbon ? $calendarEvent->date : Carbon::parse($calendarEvent->date);
            $date = $eventDate->format('d/m/Y');
            $time = $calendarEvent->time;
            $value = number_format($patient->paymentSetting->price, 2, ',', '.');
        }

        if (!is_null($paymentGroup) && $paymentGroup->isNotEmpty()) {
            $count_appointments = $paymentGroup->count();
            $formattedDates = $paymentGroup->map(function ($event) {
                $eventDate = $event->date instanceof Carbon ? $event->date : Carbon::parse($event->date);
                return $eventDate->format('d/m/Y') . ' ' . $event->time;
            })->toArray();
            $totalValue = $patient->paymentSetting->price * $count_appointments;
        }

        $contactNamesFormatted = [];
        if ($hasResponsibleContacts) {
            $contactNames = $responsibleContacts->pluck('name')->toArray();
            $contactNamesFormatted = array_map(fn($name) => "- $name", $contactNames);
        }

        if ($hasResponsibleContacts) {
            if (!is_null($paymentGroup) && $paymentGroup->isNotEmpty()) {
                $message = "Olá, *{$user->name}*! Aqui é a Aura.\n\n"
                    . "Foi enviada uma cobrança para os responsáveis do paciente *{$patient->name}*.\n\n"
                    . "*Referente às sessões:*\n"
                    . implode("\n", $formattedDates) . "\n\n"
                    . "*Valor total:* R$ " . number_format($totalValue, 2, ',', '.') . "\n\n"
                    . "*Responsáveis:*\n" . implode("\n", $contactNamesFormatted) . "\n\n"
                    . "Atenciosamente,\nAura 💙";
            } else {
                $message = "Olá, *{$user->name}*! Aqui é a Aura.\n\n"
                    . "Foi enviada uma cobrança para os responsáveis do paciente *{$patient->name}*.\n\n"
                    . "*Referente a sessão de:*\n"
                    . $date . ' às ' . $time . "\n\n"
                    . "*Valor*: R$ " . $value . "\n\n"
                    . "*Responsáveis:*\n" . implode("\n", $contactNamesFormatted) . "\n\n"
                    . "Atenciosamente,\nAura 💙";
            }
        } else {
            $message = "Olá, *{$user->name}*! Aqui é a Aura.\n\n"
                . "Foi enviada uma cobrança para o paciente *{$patient->name}*.\n\n";

            if (!is_null($paymentGroup) && $paymentGroup->isNotEmpty()) {
                $message .= "*Referente às sessões:*\n"
                    . implode("\n", $formattedDates) . "\n\n"
                    . "*Valor total:* R$ " . number_format($totalValue, 2, ',', '.') . "\n\n";
            } else {
                $message .= "*Referente a sessão de:*\n"
                    . $date . ' ' . $time . "\n\n"
                    . "*Valor:* R$ " . $value . "\n\n";
            }

            $message .= "Atenciosamente,\nAura 💙";
        }

        if (!is_null($paymentGroup) && $paymentGroup->isNotEmpty()) {
            SendUserNotificationJob::dispatch($user->phone, $message);
        } else if (!is_null($calendarEvent)) {
            SendUserNotificationJob::dispatch($user->phone, $message);
        }
    }

    protected function getChargeMessage(
        User $user,
        Patient $patient,
        ?AuraCalendarEvent $calendarEvent,
        ?Collection $paymentGroup = null,
        ?string $paymentType = null
    ): string {
        $message_type = (!is_null($paymentGroup) && $paymentGroup->isNotEmpty())
            ? 'package'
            : 'individual';

        $notification = Notification::where('type', 'finance')
            ->where('user_id', $user->id)
            ->where('message_type', $message_type)
            ->first();

        if (!$notification) {
            return $this->chargeMessageFallback($user, $patient, $calendarEvent, $paymentGroup, $paymentType);
        }

        if (!is_null($paymentGroup) && $paymentGroup->isNotEmpty()) {
            $dates = $paymentGroup->map(function ($event) {
                $eventDate = $event->date instanceof Carbon ? $event->date : Carbon::parse($event->date);
                return $eventDate->format('d/m/Y') . ' ' . $event->time;
            })->toArray();

            $totalPrice = $patient->paymentSetting->price * $paymentGroup->count();

            return NotificationService::FinancePackageMessage(
                $user->id,
                $patient->name,
                $notification,
                $user->name,
                $dates,
                $totalPrice
            );
        } else if (!is_null($calendarEvent)) {
            $eventDate = $calendarEvent->date instanceof Carbon ? $calendarEvent->date : Carbon::parse($calendarEvent->date);

            return NotificationService::FinanceMessage(
                $user->id,
                $patient->name,
                $user->name,
                $eventDate->format('Y-m-d'),
                $calendarEvent->time,
                $patient->paymentSetting->price,
                $notification
            );
        }

        return $this->chargeMessageFallback($user, $patient, $calendarEvent, $paymentGroup, $paymentType);
    }


    protected function chargeMessageFallback(
        User $user,
        Patient $patient,
        ?AuraCalendarEvent $calendarEvent,
        ?Collection $paymentGroup = null,
        ?string $paymentType = null
    ): string {
        if (!is_null($paymentGroup) && $paymentGroup->isNotEmpty()) {
            $dates = $paymentGroup->map(function ($event) {
                $eventDate = $event->date instanceof Carbon ? $event->date : Carbon::parse($event->date);
                return $eventDate->format('d/m/Y') . ' ' . $event->time;
            })->toArray();

            $totalValue = number_format($patient->paymentSetting->price * $paymentGroup->count(), 2, ',', '.');
            $formattedDates = implode("\n", $dates);

            return "Olá, *{$patient->name}*! Aqui é a Aura.\n\n"
                . "Passando para avisar que você tem sessões com seu psi *{$user->name}* aguardando pagamento.\n\n"
                . "*Sessões:*\n{$formattedDates}\n\n"
                . "*Valor total:* R$ {$totalValue}\n\n"
                . "Após o pagamento nos envie o comprovante para avisarmos seu psi que está tudo certo!\n\n"
                . "Atenciosamente,\nAura 💙";
        } else if (!is_null($calendarEvent)) {
            $eventDate = $calendarEvent->date instanceof Carbon ? $calendarEvent->date : Carbon::parse($calendarEvent->date);
            $date = $eventDate->format('d/m/Y');
            $time = $calendarEvent->time;
            $value = number_format($patient->paymentSetting->price, 2, ',', '.');

            return "Olá, *{$patient->name}*! Aqui é a Aura.\n\n"
                . "Passando para avisar que você tem uma sessão com seu psi *{$user->name}* aguardando pagamento.\n\n"
                . "*Sessão de:*\n{$date} {$time}\n\n"
                . "*Valor:* R$ {$value}\n\n"
                . "Após o pagamento nos envie o comprovante para avisarmos seu psi que está tudo certo!\n\n"
                . "Atenciosamente,\nAura 💙";
        }

        return "Olá, *{$patient->name}*! Aqui é a Aura.\n\n"
            . "Você tem sessões com seu psi *{$user->name}* aguardando pagamento.\n\n"
            . "Entre em contato para mais detalhes.\n\n"
            . "Atenciosamente,\nAura 💙";
    }
}
