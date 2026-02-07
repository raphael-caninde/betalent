<?php

namespace App\Events;

use Illuminate\Broadcasting\{InteractsWithSockets, PrivateChannel};
use Illuminate\Contracts\Broadcasting\ShouldBroadcast;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PaymentGroupsRecalculatedEvent implements ShouldBroadcast
{
    use Dispatchable;
    use InteractsWithSockets;
    use SerializesModels;

    public $userId;

    public $patientName;

    public $message;

    public $clearedCount;

    public $processedCount;

    public $success;

    /**
     * Create a new event instance.
     */
    public function __construct(
        int $userId,
        string $patientName,
        string $message,
        int $clearedCount,
        int $processedCount,
        bool $success = true
    ) {
        $this->userId         = $userId;
        $this->patientName    = $patientName;
        $this->message        = $message;
        $this->clearedCount   = $clearedCount;
        $this->processedCount = $processedCount;
        $this->success        = $success;
    }

    /**
     * The event's broadcast name.
     */
    public function broadcastAs(): string
    {
        return 'payment.groups.recalculated';
    }

    /**
     * Get the channels the event should broadcast on.
     */
    public function broadcastOn(): PrivateChannel
    {
        return new PrivateChannel('user.' . $this->userId);
    }

    /**
     * Get the data to broadcast.
     */
    public function broadcastWith(): array
    {
        return [
            'user_id'            => $this->userId,
            'patient_name'       => $this->patientName,
            'message'            => $this->message,
            'cleared_sessions'   => $this->clearedCount,
            'processed_sessions' => $this->processedCount,
            'success'            => $this->success,
            'timestamp'          => now()->toISOString(),
        ];
    }
}
