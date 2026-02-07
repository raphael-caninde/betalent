<?php

namespace App\Http\Controllers\Tools\NewFinance;

use App\Enums\Patients\Settings\Payment\Recurrence;
use App\Enums\Tools\Notification\ToolNotificationTypeEnum;
use App\Http\Controllers\Controller;
use App\Jobs\SendUserNotificationJob;
use App\Models\Notification;
use App\Models\Tools\AuraCalendar\Events\AuraCalendarEvent;
use Illuminate\Http\Request;
use App\Services\Tools\Notification\NotificationService;
use Carbon\Carbon;

class SendManualPaymentReminder extends Controller
{
    /**
     * Handle the incoming request.
     */
    public function __invoke(AuraCalendarEvent $event, Request $request)
    {
        $user = $request->user();
        $patient = $event->patient()->first();
        $message_type = $patient->paymentSetting()->first()->recurrence;

        $notification = null;
        $notification_message = '';

        switch ($message_type) {
            case Recurrence::PER_APPOINTMENT->value:
                $notification = Notification::select(['whatsapp', 'email', 'message'])
                    ->where('user_id', $user->id)
                    ->where('type', 'finance')
                    ->where('message_type', ToolNotificationTypeEnum::INDIVIDUAL->value)
                    ->first();

                if (!$notification) {
                    return redirect()->back()->withErrors('Mensagem não encontrada.');
                }

                $notification_message = $this->generateReminderForIndividualPayment($user, $patient, $event, $notification);

                $number = $patient->phone;
                NotificationService::sendNotifyWhatsapp($number, $notification_message);

                $this->notifyPsychologistAboutCharge($user, $patient, $event);
                break;

            case Recurrence::PACKAGE_OF_APPOINTMENTS->value:
            case Recurrence::MONTHLY_FEE->value:
                $notification = Notification::select(['whatsapp', 'email', 'message'])
                    ->where('user_id', $user->id)
                    ->where('type', 'notification')
                    ->where('message_type', ToolNotificationTypeEnum::PACKAGE->value)
                    ->first();

                if (!$notification) {
                    return redirect()->back()->withErrors('Mensagem não encontrada.');
                }

                $eventsGroup = AuraCalendarEvent::where('payment_group_hash', $event->payment_group_hash)->get();
                $payment_data = [
                    'appointments' => $eventsGroup->map(function ($evt) {
                        return [
                            'datetime' => $evt->date . ' ' . $evt->start_time,
                            'value' => $evt->value ?? 0,
                        ];
                    })->toArray(),
                ];

                $notification_message = $this->generateReminderForPaymentGroup($user, $patient, $notification, $payment_data);

                $number = $patient->phone;
                NotificationService::sendNotifyWhatsapp($number, $notification_message);

                $this->notifyUserAboutChargeGroup($user, $patient, $eventsGroup);
                break;
        }

        return response()->json(['message' => 'Notificação enviada com sucesso']);
    }

    private function notifyPsychologistAboutCharge($user, $patient, $event)
    {
        $eventDate = $event->date instanceof Carbon ? $event->date : Carbon::parse($event->date);
        $date = $eventDate->format('d/m/Y');
        $time = $event->time;
        $value = number_format($patient->paymentSetting->price, 2, ',', '.');

        $message = "Olá, *{$user->name}*! Aqui é a Aura.\n\n"
            . "Foi enviada uma cobrança para o paciente *{$patient->name}*.\n\n"
            . "*Referente a sessão de:*\n"
            . $date . ' ' . $time . "\n\n"
            . "*Valor:* R$ {$value}\n\n"
            . "Atenciosamente,\nAura 💙";

        SendUserNotificationJob::dispatch($user->phone, $message);
    }

    private function notifyUserAboutChargeGroup($user, $patient, $eventsGroup)
    {
        $formattedDates = $eventsGroup->map(function ($event) {
            $eventDate = $event->date instanceof Carbon ? $event->date : Carbon::parse($event->date);
            return $eventDate->format('d/m/Y') . ' ' . $event->time;
        })->toArray();

        $totalValue = $patient->paymentSetting->price * $eventsGroup->count();

        $message = "Olá, *{$user->name}*! Aqui é a Aura.\n\n"
            . "Foi enviada uma cobrança para o paciente *{$patient->name}*.\n\n"
            . "*Referente às sessões:*\n"
            . implode("\n", $formattedDates) . "\n\n"
            . "*Valor total:* R$ " . number_format($totalValue, 2, ',', '.') . "\n\n"
            . "Atenciosamente,\nAura 💙";

        SendUserNotificationJob::dispatch($user->phone, $message);
    }

    private function generateReminderForIndividualPayment($user, $patient, $calendar_event, $notification)
    {
        return NotificationService::FinanceMessage(
            user_id: $user->id,
            patient_name: $patient->name,
            name: $user->name,
            date: $calendar_event->date,
            time: $calendar_event->time,
            value: $patient->paymentSetting->price,
            notification: $notification
        );
    }

    private function generateReminderForPaymentGroup($user, $patient, Notification $notification, array $payment)
    {
        $dates = array_map(function($appointment) {
            return Carbon::parse($appointment['datetime'])->format('d/m/Y');
        }, $payment['appointments']);

        $unitPrice = $patient->paymentSetting->price;

        $sessionCount = count($payment['appointments']);

        $appointment_package_value = $unitPrice * $sessionCount;

        return NotificationService::FinancePackageMessage(
            user_id: $user->id,
            patient_name: $patient->name,
            notification: $notification,
            name: $user->name,
            dates: $dates,
            appointment_package_value: $appointment_package_value
        );
    }
}
