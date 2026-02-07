<?php

namespace App\Enums\Tools\Notifications;

enum ToolNotificationStatusEnum: string
{
    case PENDING    = 'pending';
    case PROCESSING = 'processing';
    case DONE       = 'done';
    case FAILED     = 'failed';
    case CANCELLED  = 'cancelled';
    case PAID       = 'paid';
    case NO_FINANCE = 'no_finance';
}
