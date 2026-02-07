<?php

namespace App\Notifications;

use App\Models\Patients\Patient;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class ReminderAppointmentMailNotification extends Notification
{
    use Queueable;

    /**
     * Create a new notification instance.
     */
    public function __construct(
        public string $user_name,
        public Patient $patient,
        public string $appointment_date,
        public string $start_time,
        public string $link_confirmation
    ) {
        //
    }

    /**
     * Get the notification's delivery channels.
     *
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    /**
     * Get the mail representation of the notification.
     */
    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage())

            ->markdown('emails.reminderAppointmentMailNotification', [
                'user_name'         => $this->user_name,
                'patient'           => $this->patient,
                'date'              => $this->appointment_date,
                'start_time'        => $this->start_time,
                'link_confirmation' => $this->link_confirmation,
            ])->subject("Confimar Sessão com $this->user_name");
    }

    /**
     * Get the array representation of the notification.
     *
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            //
        ];
    }
}
