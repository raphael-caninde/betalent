<?php

namespace App\Enums\Tools\Finance;

enum ToolFinancePaymentRecurrence: string
{
    case WEEKLY      = 'weekly';
    case MONTH       = 'month';
    case APPOINTMENT = 'appointment';

}
