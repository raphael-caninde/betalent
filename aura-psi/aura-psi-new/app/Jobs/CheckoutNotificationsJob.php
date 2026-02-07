<?php

namespace App\Jobs;

use App\Enums\UserRoleEnum;
use App\Models\User;
use App\Notifications\ErrorsCheckoutNotify;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class CheckoutNotificationsJob implements ShouldQueue
{
    use Queueable;

    public array $data;

    /**
     * Create a new job instance.
     */
    public function __construct(array $data)
    {
        $this->data = $data;
    }

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        User::where('role', UserRoleEnum::ADMIN->value)->each(fn ($user) => $user->notify(new ErrorsCheckoutNotify($this->data)));
    }
}
