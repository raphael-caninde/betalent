<?php

namespace App\Events;

use Illuminate\Broadcasting\{InteractsWithSockets, PrivateChannel};
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AppointmentGenerationFailed implements ShouldBroadcast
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
     * Os detalhes do erro.
     *
     * @var array
     */
    public $error;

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
     * @param array $error
     * @param int|null $patientId
     * @return void
     */
    public function __construct($userId, $error, $patientId = null)
    {
        $this->userId    = $userId;
        $this->error     = $error;
        $this->patientId = $patientId;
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
        return 'appointment.generation.failed';
    }
}
