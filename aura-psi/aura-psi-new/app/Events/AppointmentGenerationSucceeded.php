<?php

namespace App\Events;

use Illuminate\Broadcasting\{InteractsWithSockets, PrivateChannel};
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AppointmentGenerationSucceeded implements ShouldBroadcast
{
    use Dispatchable;
    use InteractsWithSockets;
    use SerializesModels;

    /**
     * O ID do usuário.
     *
     * @var int
     */
    public $userId;

    /**
     * Os dados do agendamento.
     *
     * @var array
     */
    public $appointmentData;

    /**
     * O ID do paciente.
     *
     * @var int|null
     */
    public $patientId;

    /**
     * Cria uma nova instância de evento.
     *
     * @param int $userId
     * @param array $appointmentData
     * @param int|null $patientId
     * @return void
     */
    public function __construct($userId, $appointmentData, $patientId = null)
    {
        $this->userId          = $userId;
        $this->appointmentData = $appointmentData;
        $this->patientId       = $patientId;
    }

    /**
     * Os canais em que o evento deve ser transmitido.
     *
     * @return \Illuminate\Broadcasting\Channel|array
     */
    public function broadcastOn()
    {
        return new PrivateChannel('user.' . $this->userId);
    }

    /**
     * O nome do evento a ser transmitido.
     *
     * @return string
     */
    public function broadcastAs()
    {
        return 'appointment.generation.succeeded';
    }
}
