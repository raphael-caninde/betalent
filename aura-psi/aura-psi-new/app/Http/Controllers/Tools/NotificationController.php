<?php

namespace App\Http\Controllers\Tools;

use App\Enums\Tools\Appointments\AppointmentTypeEnum;
use App\Enums\Tools\Notifications\ToolNotificationEnum;
use App\Http\Controllers\Controller;
use App\Models\{Notification};
use App\Services\Tools\Notification\{NotificationService, NotificationServiceInterface};
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\{Auth, Log};
use Inertia\Inertia;

class NotificationController extends Controller
{
    public function __construct(
        protected NotificationServiceInterface $notificationService,
    ) {
    }

    public function index()
    {
        $notifications = $this->notificationService->all();

        return Inertia::render('Tools/Notification/Index', [
            'notifications' => $notifications,
        ]);
    }

    public function edit(Notification $notification)
    {

        //dd($notification);

        // $notification = Notification::query()
        //     ->where('user_id', '=', $user_id)
        //     ->where('id', '=', $notification->id)
        //     ->first();

        // if (!$notification) {
        //     abort(404);
        // }

        return Inertia::render('Tools/Notification/Edit', [
            'notification' => $notification,
        ]);
    }

    public function update(Notification $notification, Request $request)
    {

        $notification = $this->notificationService->updateMessage($notification, $request->all());

        return redirect()->back();

    }

    public function preview(Notification $notification)
    {
        try {
            $user = Auth::user();

            $currentDate   = Carbon::now();
            $dateInOneWeek = $currentDate->copy()->addDays(7);

            $dates = [
                '2025-03-01',
                '2025-03-08',
                '2025-03-15',
            ];

            $datesFormatted = collect($dates)->map(
                fn ($date) => Carbon::parse($date)->format('d/m/Y') . ' ' . '09:00'
            );

            $message = "Ops, houve um erro ao gerar a mensagem do preview, tente novamente por favor, se o problema persistir entre em contato com o suporte";

            if ($notification->message_type == AppointmentTypeEnum::PACKAGE->value && $notification->description == ToolNotificationEnum::SESSION_PACKAGE_CHARGE->value) {
                $message = NotificationService::FinancePackageMessage(
                    $user->id,
                    'Maria',
                    $notification,
                    $user->name,
                    $datesFormatted->toArray(),
                    350.00
                );
            }

            if ($notification->message_type == AppointmentTypeEnum::INDIVIDUAL->value && $notification->description == ToolNotificationEnum::SESSION_CHARGE->value) {
                $year = Carbon::now()->year;

                $message = NotificationService::FinanceMessage(
                    $user->id,
                    'Maria',
                    $user->name,
                    $year . '-02-15',
                    '14:30',
                    150.00,
                    $notification
                );
            }

            if ($notification->message_type == AppointmentTypeEnum::INDIVIDUAL->value && $notification->description == ToolNotificationEnum::SESSION_CONFIRMATION->value) {
                $message = NotificationService::AppointmentMessage(
                    $user->id,
                    'Maria',
                    $user->name,
                    $dateInOneWeek->format('Y-m-d'),
                    '09:00',
                    'https://meet.google.com/abc123'
                );
            }

            $notify = NotificationService::sendNotifyWhatsapp($user->phone, $message);

            if (!$notify) {
                return redirect()->back()->withErrors('Oops não foi possivel enviar o lembrete, tente novamente mais tarde.');
            }
        } catch (\Throwable $th) {

            Log::error([
                'message' => $th->getMessage(),
                'file'    => $th->getFile(),
                'line'    => $th->getLine(),
                'trace'   => $th->getTraceAsString(),
            ]);

            return redirect()->back()->withErrors('Oops não foi possivel enviar o lembrete, tente novamente mais tarde.');
        }
    }
}
