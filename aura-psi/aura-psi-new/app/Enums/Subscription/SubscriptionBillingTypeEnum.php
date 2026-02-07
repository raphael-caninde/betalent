<?php

namespace App\Enums\Subscription;

enum SubscriptionBillingTypeEnum: string
{
    case CREDIT_CARD = 'CREDIT_CARD';
    case PIX         = 'PIX';
}
