<?php

namespace App\Events;

use Illuminate\Broadcasting\{InteractsWithSockets, PrivateChannel};
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PatientImportProgressEvent implements ShouldBroadcast
{
    use Dispatchable;
    use InteractsWithSockets;
    use SerializesModels;

    public $userId;

    public $progress;

    public $totalLines;

    public $lineImported;

    /**
     * Create a new event instance.
     */
    public function __construct(int $userId, float $progress, int $totalLines, int $lineImported)
    {
        $this->userId       = $userId;
        $this->lineImported = $lineImported;
        $this->totalLines   = $totalLines;
        $this->progress     = $progress;

    }

    /**
     * The event's broadcast name.
     *
     * @return string
     */
    public function broadcastAs()
    {
        return 'patient.import.progress';
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return \Illuminate\Broadcasting\Channel|array
     */
    public function broadcastOn()
    {
        return new PrivateChannel('user.' . $this->userId);
    }

    /**
     * Get the data to broadcast.
     *
     * @return array<string, mixed>
     */
    public function broadcastWith(): array
    {
        return [
            'progress'     => $this->progress,
            'totalLines'   => $this->totalLines,
            'lineImported' => $this->lineImported,
        ];
    }
}
