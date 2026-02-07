<?php

namespace App\Events;

use Illuminate\Broadcasting\{InteractsWithSockets, PrivateChannel};
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AlertMakeRead
{
    use Dispatchable;
    use InteractsWithSockets;
    use SerializesModels;

    public $userId;

    public $alertId;

    /**
     * Create a new event instance.
     */
    public function __construct(int $userId, int $alertId)
    {
        $this->userId  = $userId;
        $this->alertId = $alertId;
    }

    /**
     * Get the channels the event should broadcast on.
     *
     * @return array<int, \Illuminate\Broadcasting\Channel>
     */
    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('user.' . $this->userId),
        ];
    }

    public function broadcastAs()
    {
        return 'alert.makeRead';
    }
}
