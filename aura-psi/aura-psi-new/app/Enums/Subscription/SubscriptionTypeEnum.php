<?php

namespace App\Enums\Subscription;

enum SubscriptionTypeEnum: string
{
    case TRIAL  = 'trial';
    case BILLED = 'billed';
}
