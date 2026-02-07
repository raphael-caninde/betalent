<?php

namespace App\Enums\Subscription;

enum SubscriptionStatusEnum: string
{
    case ACTIVE  = 'ACTIVE';
    case EXPIRED = 'EXPIRED';
    case PENDING = 'PENDING';
}
