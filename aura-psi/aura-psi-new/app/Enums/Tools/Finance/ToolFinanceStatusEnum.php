<?php

namespace App\Enums\Tools\Finance;

enum ToolFinanceStatusEnum: string
{
    case PENDING   = 'pending';
    case PAID      = 'paid';
    case CANCELLED = 'cancelled';
}
