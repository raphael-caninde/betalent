<?php

namespace Database\Factories;

use App\Models\User;
use App\Enums\Tools\Appointments\{AppointmentNotifyStatus, AppointmentRecurrenceEnum, AppointmentStatusEnum};
use App\Models\Patients\Patient;
use Carbon\Carbon;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Appointment>
 */
class AppointmentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        // Define o primeiro e o último dia da semana
        $startOfWeek = Carbon::now()->startOfWeek(); // Segunda-feira
        $endOfWeek   = Carbon::now()->endOfWeek(); // Domingo

        // Gera uma data aleatória dentro da semana atual
        $date = $this->faker->dateTimeBetween($startOfWeek, $endOfWeek)->format('Y-m-d');

        // Gera um horário de início aleatório entre 06:00 e 21:00
        $startHour   = $this->faker->numberBetween(6, 22);
        $startMinute = $this->faker->numberBetween(0, 59);
        $startTime   = Carbon::createFromTime($startHour, $startMinute);

        // Define um tempo de duração entre 30 minutos e 3 horas
        $duration = $this->faker->numberBetween(30, 180); // Duração em minutos
        $endTime  = $startTime->copy()->addMinutes($duration);

        // Garante que o horário de término não ultrapasse 23:00
        $maxEndTime = Carbon::createFromTime(23, 0);

        if ($endTime->greaterThan($maxEndTime)) {
            $endTime = $maxEndTime;
        }

        $automaticReminder = $this->faker->boolean();
        $notifyAt          = $automaticReminder
            ? Carbon::parse($date)->subDays(1)->setTime(8, 0) // Notifica 1 dia antes às 8h
            : $this->faker->optional()->dateTimeThisMonth();

        $randomUser = User::query()->inRandomOrder()->first();

        return [
            'user_id'            => $randomUser->id, // Cria um usuário associado
            'patient_id'         => Patient::factory(), // Cria um paciente associado
            'value'              => $this->faker->randomFloat(2, 50, 500), // Valor entre 50 e 500
            'date'               => $date, // Data dentro da semana atual
            'start_time'         => $startTime->format('H:i'), // Hora de início
            'end_time'           => $endTime->format('H:i'), // Hora de término
            'automatic_reminder' => $automaticReminder, // Lembrete automático (true/false)
            'recurrence'         => $this->faker->randomElement(AppointmentRecurrenceEnum::cases()), // Recurrence aleatório
            'notify_at'          => $notifyAt, // Data de notificação (opcional)
            'notify_status'      => $this->faker->randomElement(AppointmentNotifyStatus::cases()), // Status de notificação
            'status'             => $this->faker->randomElement(AppointmentStatusEnum::cases()), // Status do agendamento
            'confirmed'          => $this->faker->boolean(), // Confirmado (true/false)
            'confirmation_time'  => $this->faker->optional()->dateTimeThisYear(), // Data de confirmação (opcional)
            'confirmation_token' => $this->faker->optional()->uuid(), // Token de confirmação (opcional)
        ];
    }
}
